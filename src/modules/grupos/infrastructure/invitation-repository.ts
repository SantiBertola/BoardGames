import "server-only";
import { randomBytes } from "node:crypto";
import { Prisma } from "@/generated/prisma/client";
import { getDb } from "@/shared/db";
import { type JoinPlan, invitationCodeFrom } from "../domain/invitation";

/**
 * Acceso a la tabla de invitaciones, y lo que se guarda al unirse a un grupo
 * (la membresía y el jugador). Solo este módulo las toca (ADR-0002).
 */

export type InvitationRecord = { code: string; expiresAt: Date };

/** El link vigente de un grupo (el más nuevo que todavía no venció), o null. */
export async function findActiveInvitation(
  groupId: string,
  now: Date,
): Promise<InvitationRecord | null> {
  return getDb().invitation.findFirst({
    where: { groupId, expiresAt: { gt: now } },
    orderBy: { expiresAt: "desc" },
    select: { code: true, expiresAt: true },
  });
}

/** Si la base rechazó un dato por repetido (índice único). */
function isUniqueViolation(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

/** Un código nuevo al azar. 32 bytes sobran para sacar 10 letras. */
function newCode(): string {
  for (;;) {
    const code = invitationCodeFrom(randomBytes(32));
    if (code) return code;
  }
}

/**
 * Guarda un link nuevo. Si el código ya existiera (casi imposible), prueba con
 * otro.
 */
export async function insertInvitation(data: {
  groupId: string;
  createdById: string;
  expiresAt: Date;
}): Promise<InvitationRecord> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await getDb().invitation.create({
        data: { ...data, code: newCode() },
        select: { code: true, expiresAt: true },
      });
    } catch (error) {
      if (attempt < 3 && isUniqueViolation(error)) continue;
      throw error;
    }
  }
}

/** Una invitación con lo que hace falta para mostrarla a quien abre el link. */
export type InvitationDetail = {
  groupId: string;
  groupName: string;
  invitedBy: string;
  expiresAt: Date;
  /** Los jugadores activos del grupo, por nombre. */
  players: { id: string; name: string; userId: string | null }[];
  /** Todos los nombres del grupo, también los desactivados (para no repetir). */
  playerNames: string[];
};

export async function findInvitationByCode(code: string): Promise<InvitationDetail | null> {
  const invitation = await getDb().invitation.findUnique({
    where: { code },
    select: {
      expiresAt: true,
      createdBy: { select: { name: true } },
      group: {
        select: {
          id: true,
          name: true,
          players: {
            orderBy: { name: "asc" },
            select: { id: true, name: true, userId: true, active: true },
          },
        },
      },
    },
  });
  if (!invitation) return null;
  const { group } = invitation;
  return {
    groupId: group.id,
    groupName: group.name,
    invitedBy: invitation.createdBy.name,
    expiresAt: invitation.expiresAt,
    players: group.players
      .filter((player) => player.active)
      .map(({ id, name, userId }) => ({ id, name, userId })),
    playerNames: group.players.map((player) => player.name),
  };
}

export type JoinOutcome = "ok" | "player-taken" | "name-taken";

/**
 * Suma al usuario al grupo como miembro, y vincula al invitado que eligió o le
 * crea su jugador, todo en una transacción: o queda adentro con su jugador, o
 * no cambia nada.
 *
 * Si el usuario ya tenía un jugador en el grupo (por ejemplo, si alguna vez lo
 * sacaron), se reactiva ese y no se usa el plan: un usuario tiene un solo
 * jugador por grupo.
 */
export async function joinGroup(
  groupId: string,
  userId: string,
  plan: JoinPlan,
): Promise<JoinOutcome> {
  try {
    return await getDb().$transaction(async (tx): Promise<JoinOutcome> => {
      await tx.membership.create({ data: { groupId, userId, role: "MEMBER" } });

      const own = await tx.player.findFirst({ where: { groupId, userId }, select: { id: true } });
      if (own) {
        await tx.player.update({ where: { id: own.id }, data: { active: true } });
        return "ok";
      }

      if ("link" in plan) {
        // Solo si sigue siendo un invitado activo: si otro lo eligió un segundo
        // antes, no se toca y se deshace la membresía.
        const { count } = await tx.player.updateMany({
          where: { id: plan.link, groupId, userId: null, active: true },
          // Con el nombre que corrigió en la bienvenida, si lo cambió.
          data: plan.rename === undefined ? { userId } : { userId, name: plan.rename },
        });
        if (count !== 1) throw new JoinRejected("player-taken");
        return "ok";
      }

      await tx.player.create({ data: { groupId, userId, name: plan.create } });
      return "ok";
    });
  } catch (error) {
    if (error instanceof JoinRejected) return error.outcome;
    // El nombre lo tomó otro entre nuestro chequeo y el guardado (`@@unique([groupId, name])`).
    if (isUniqueViolation(error) && ("create" in plan || plan.rename !== undefined)) {
      return "name-taken";
    }
    throw error;
  }
}

/** Para cortar la transacción (y deshacerla) con un motivo. */
class JoinRejected extends Error {
  constructor(readonly outcome: Exclude<JoinOutcome, "ok">) {
    super(outcome);
  }
}
