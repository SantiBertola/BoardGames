import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { getDb } from "@/shared/db";
import type { BggGameDetails, CatalogGame, CatalogGameDetail } from "../domain/game";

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

/** Cuántos juegos trajo de BGG un grupo (el paso "Agregá los juegos" del inicio). */
export async function countGamesAddedBy(groupId: string): Promise<number> {
  return getDb().game.count({ where: { addedByGroupId: groupId } });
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
