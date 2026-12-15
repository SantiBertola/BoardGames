import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { getDb } from "@/shared/db";
import type { NewGroup, Role } from "../domain/group";
import { mePlayerFirst } from "../domain/player";

/**
 * Acceso a las tablas del módulo grupos (groups, memberships, players).
 * Solo este módulo las toca (ADR-0002): el resto de la app usa `@/modules/grupos`.
 */

export type GroupSummary = { id: string; name: string; role: Role };

export type GroupDetail = {
  id: string;
  name: string;
  role: Role;
  players: { id: string; name: string; isGuest: boolean; isMe: boolean }[];
};

/**
 * Guarda el grupo, la membresía y el jugador en una sola transacción: o se crea
 * todo, o no se crea nada (nunca queda un grupo sin administrador).
 */
export async function insertGroup(group: NewGroup): Promise<{ id: string }> {
  return getDb().group.create({
    data: {
      name: group.name,
      createdById: group.createdById,
      memberships: { create: group.membership },
      players: { create: group.player },
    },
    select: { id: true },
  });
}

/** Los grupos de un usuario, del más viejo al más nuevo. */
export async function findGroupsOfUser(userId: string): Promise<GroupSummary[]> {
  const memberships = await getDb().membership.findMany({
    where: { userId },
    orderBy: { joinedAt: "asc" },
    select: { role: true, group: { select: { id: true, name: true } } },
  });
  return memberships.map(({ role, group }) => ({ ...group, role }));
}

/** Un grupo visto por uno de sus miembros, o null si no existe o no es miembro. */
export async function findGroupForMember(
  groupId: string,
  userId: string,
): Promise<GroupDetail | null> {
  const membership = await getDb().membership.findUnique({
    where: { userId_groupId: { userId, groupId } },
    select: {
      role: true,
      group: {
        select: {
          id: true,
          name: true,
          players: {
            where: { active: true },
            orderBy: { name: "asc" },
            select: { id: true, name: true, userId: true },
          },
        },
      },
    },
  });
  if (!membership) return null;
  const { group, role } = membership;
  return {
    id: group.id,
    name: group.name,
    role,
    players: mePlayerFirst(
      group.players.map((player) => ({
        id: player.id,
        name: player.name,
        isGuest: player.userId === null,
        isMe: player.userId === userId,
      })),
    ),
  };
}

/** El rol de un usuario en un grupo, o null si no es miembro (o el grupo no existe). */
export async function findRole(groupId: string, userId: string): Promise<Role | null> {
  const membership = await getDb().membership.findUnique({
    where: { userId_groupId: { userId, groupId } },
    select: { role: true },
  });
  return membership?.role ?? null;
}

export async function updateGroupName(groupId: string, name: string): Promise<void> {
  await getDb().group.update({ where: { id: groupId }, data: { name } });
}

/**
 * Los nombres de todos los jugadores del grupo, también los desactivados.
 * `exceptPlayerId` deja afuera a uno: al renombrarlo, su propio nombre no cuenta.
 */
export async function findPlayerNames(groupId: string, exceptPlayerId?: string): Promise<string[]> {
  const players = await getDb().player.findMany({
    where: { groupId, ...(exceptPlayerId && { id: { not: exceptPlayerId } }) },
    select: { name: true },
  });
  return players.map((player) => player.name);
}

/** Un jugador del grupo, activo o no (para mostrar partidas viejas). */
export type GroupPlayer = { id: string; name: string; active: boolean; isGuest: boolean };

/** Todos los jugadores de un grupo, también los desactivados, por nombre. */
export async function findAllPlayers(groupId: string): Promise<GroupPlayer[]> {
  const players = await getDb().player.findMany({
    where: { groupId },
    orderBy: { name: "asc" },
    select: { id: true, name: true, active: true, userId: true },
  });
  return players.map(({ userId, ...player }) => ({ ...player, isGuest: userId === null }));
}

export type PlayerRecord = { id: string; name: string; isGuest: boolean };

/** Un jugador de un grupo, o null si no existe o es de otro grupo. */
export async function findPlayer(groupId: string, playerId: string): Promise<PlayerRecord | null> {
  const player = await getDb().player.findFirst({
    where: { id: playerId, groupId },
    select: { id: true, name: true, userId: true },
  });
  return player && { id: player.id, name: player.name, isGuest: player.userId === null };
}

/** Si la base rechazó un dato por repetido (índice único). */
function isUniqueViolation(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

/** Cambia el nombre de un jugador. Devuelve "taken" si la base lo rechaza por repetido. */
export async function updatePlayerName(playerId: string, name: string): Promise<"ok" | "taken"> {
  try {
    await getDb().player.update({ where: { id: playerId }, data: { name } });
    return "ok";
  } catch (error) {
    if (isUniqueViolation(error)) return "taken";
    throw error;
  }
}

/**
 * Guarda un jugador invitado (sin usuario vinculado). Devuelve "taken" si la base
 * rechaza el nombre por repetido: pasa si dos personas lo agregan a la vez, entre
 * nuestro chequeo y el insert (error P2002 de Prisma, por `@@unique([groupId, name])`).
 */
export async function insertGuestPlayer(groupId: string, name: string): Promise<"ok" | "taken"> {
  try {
    await getDb().player.create({ data: { groupId, name } });
    return "ok";
  } catch (error) {
    if (isUniqueViolation(error)) return "taken";
    throw error;
  }
}
