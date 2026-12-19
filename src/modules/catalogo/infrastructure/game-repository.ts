import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { getDb } from "@/shared/db";
import type { BggGameDetails, CatalogGame, CatalogGameDetail } from "../domain/game";
import { positionForNewGame } from "../domain/group-games";

/**
 * Acceso a la tabla `games`. Solo este módulo la toca (ADR-0002): el resto de la
 * app usa `@/modules/catalogo`.
 */

const catalogFields = {
  id: true,
  bggId: true,
  name: true,
  thumbnailUrl: true,
  imageUrl: true,
  yearPublished: true,
  minPlayers: true,
  maxPlayers: true,
  playingTime: true,
  category: true,
  usesDice: true,
} as const;

/** Todo el catálogo, por nombre. Mientras sea chico, se muestra entero (decidido el 2026-12-14). */
export async function findAllGames(): Promise<CatalogGame[]> {
  return getDb().game.findMany({ orderBy: { name: "asc" }, select: catalogFields });
}

/** Un juego con su descripción, para la ficha (el catálogo no la necesita). */
export async function findGameById(id: string): Promise<CatalogGameDetail | null> {
  return getDb().game.findUnique({
    where: { id },
    select: { ...catalogFields, description: true },
  });
}

/** Varios juegos a la vez (los de las partidas de un grupo). */
export async function findGamesByIds(ids: readonly string[]): Promise<CatalogGame[]> {
  if (ids.length === 0) return [];
  return getDb().game.findMany({ where: { id: { in: [...ids] } }, select: catalogFields });
}

/** Guarda si un juego usa dados (lo que dijo BGG la primera vez que hizo falta). */
export async function saveUsesDice(id: string, usesDice: boolean): Promise<void> {
  await getDb().game.update({ where: { id }, data: { usesDice } });
}

// ─── Los juegos de cada grupo (HU-34) ─────────────────────────────────────────

/** Los juegos de la lista de un grupo, en su orden (los sacados no). */
export async function findGroupGames(groupId: string): Promise<CatalogGame[]> {
  const rows = await getDb().groupGame.findMany({
    where: { groupId, removedAt: null },
    orderBy: [{ position: "asc" }, { addedAt: "desc" }],
    select: { game: { select: catalogFields } },
  });
  return rows.map((row) => row.game);
}

/** Cuántos juegos tiene la lista de un grupo (el paso "Agregá los juegos" del inicio). */
export async function countGroupGames(groupId: string): Promise<number> {
  return getDb().groupGame.count({ where: { groupId, removedAt: null } });
}

/** Si un juego está en la lista del grupo. */
export async function isInGroup(groupId: string, gameId: string): Promise<boolean> {
  const row = await getDb().groupGame.findUnique({
    where: { groupId_gameId: { groupId, gameId } },
    select: { removedAt: true },
  });
  return row !== null && row.removedAt === null;
}

/**
 * Suma un juego a la lista del grupo, primero. Si ya estaba, queda donde estaba;
 * si lo habían sacado, vuelve primero.
 */
export async function addToGroup(groupId: string, gameId: string): Promise<void> {
  await getDb().$transaction(async (tx) => {
    const current = await tx.groupGame.findUnique({
      where: { groupId_gameId: { groupId, gameId } },
      select: { removedAt: true },
    });
    if (current && current.removedAt === null) return;
    const rows = await tx.groupGame.findMany({
      where: { groupId, removedAt: null },
      select: { position: true },
    });
    const position = positionForNewGame(rows.map((row) => row.position));
    await tx.groupGame.upsert({
      where: { groupId_gameId: { groupId, gameId } },
      create: { groupId, gameId, position },
      update: { position, removedAt: null, addedAt: new Date() },
    });
  });
}

/** Saca juegos de la lista del grupo (no los borra: les pone `removedAt`). Cuántos sacó. */
export async function markRemovedFromGroup(
  groupId: string,
  gameIds: readonly string[],
): Promise<number> {
  if (gameIds.length === 0) return 0;
  const { count } = await getDb().groupGame.updateMany({
    where: { groupId, gameId: { in: [...gameIds] }, removedAt: null },
    data: { removedAt: new Date() },
  });
  return count;
}

/** "Deshacer": los juegos vuelven a la lista, en el lugar que tenían. */
export async function markRestoredToGroup(
  groupId: string,
  gameIds: readonly string[],
): Promise<number> {
  if (gameIds.length === 0) return 0;
  const { count } = await getDb().groupGame.updateMany({
    where: { groupId, gameId: { in: [...gameIds] }, removedAt: { not: null } },
    data: { removedAt: null },
  });
  return count;
}

/**
 * "Listo" en "Ordenar": saca los del − y guarda el lugar de cada juego (también
 * de los sacados, para "Deshacer"), todo junto.
 */
export async function saveGroupOrder(
  groupId: string,
  positions: readonly string[],
  removed: readonly string[],
): Promise<void> {
  await getDb().$transaction(async (tx) => {
    if (removed.length > 0) {
      await tx.groupGame.updateMany({
        where: { groupId, gameId: { in: [...removed] }, removedAt: null },
        data: { removedAt: new Date() },
      });
    }
    for (const [position, gameId] of positions.entries()) {
      await tx.groupGame.update({
        where: { groupId_gameId: { groupId, gameId } },
        data: { position },
      });
    }
  });
}

export async function findGameByBggId(bggId: number): Promise<CatalogGame | null> {
  return getDb().game.findUnique({ where: { bggId }, select: catalogFields });
}

/**
 * Guarda un juego de BGG. Es un `upsert` que no actualiza nada: si dos personas
 * agregan el mismo juego en el mismo instante, la base (por el `@unique` de
 * `bggId`) se queda con uno solo y los dos reciben ese.
 */
export async function saveGame(details: BggGameDetails, groupId: string): Promise<CatalogGame> {
  try {
    return await getDb().game.upsert({
      where: { bggId: details.bggId },
      create: { ...details, addedByGroupId: groupId },
      update: {},
      select: catalogFields,
    });
  } catch (error) {
    // Si Prisma no pudo hacerlo en un solo paso y el otro ganó, la base avisa
    // con P2002 (valor repetido): se usa el que quedó guardado.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      const existing = await findGameByBggId(details.bggId);
      if (existing) return existing;
    }
    throw error;
  }
}
