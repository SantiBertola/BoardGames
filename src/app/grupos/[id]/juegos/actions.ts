"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import {
  addCatalogGameToGroup,
  addGameToCatalog,
  removeGameFromGroup,
  reorderGroupGames,
  restoreGamesToGroup,
} from "@/modules/catalogo";

/** El error de "Agregar", si hubo. */
export type AddGameState = { error?: string } | null;

/**
 * "Agregar" un juego de BGG al catálogo y a la lista del grupo (HU-10 y HU-34).
 * El grupo y el ID de BGG llegan atados con `bind` desde la página. Si salió bien,
 * `refresh()` vuelve a pedir la página: el juego pasa a "Del grupo", primero.
 */
export async function addGameAction(groupId: string, bggId: number): Promise<AddGameState> {
  const result = await addGameToCatalog(groupId, bggId);
  if (!result.ok) return { error: result.error };
  refresh();
  return null;
}

/** "Agregar" un juego que ya está en CasiGano (HU-34): pasa a "Del grupo", primero. */
export async function addCatalogGameAction(groupId: string, gameId: string): Promise<AddGameState> {
  const result = await addCatalogGameToGroup(groupId, gameId);
  if (!result.ok) return { error: result.error };
  refresh();
  return null;
}

/** "Sacar del grupo", desde la ficha (HU-34): se vuelve a Juegos. */
export async function removeGameAction(groupId: string, gameId: string): Promise<AddGameState> {
  const result = await removeGameFromGroup(groupId, gameId);
  if (!result.ok) return { error: result.error };
  redirect(`/grupos/${groupId}/juegos`);
}

/**
 * "Listo" en "Ordenar los juegos" (HU-34): llegan los juegos en el orden nuevo
 * (`order`, repetido) y los que se sacaron con el − (`removed`). Se vuelve a
 * Juegos; si se sacó alguno, con `?sacados=<juegos>`, para el aviso con "Deshacer".
 */
export async function reorderGamesAction(
  groupId: string,
  _previous: AddGameState,
  formData: FormData,
): Promise<AddGameState> {
  const removed = formData.getAll("removed").map(String);
  const result = await reorderGroupGames(groupId, formData.getAll("order").map(String), removed);
  if (!result.ok) return { error: result.error };
  const games = `/grupos/${groupId}/juegos`;
  redirect(removed.length > 0 ? `${games}?sacados=${removed.join(",")}` : games);
}

/** "Deshacer" en "Sacaste Codenames": los juegos vuelven a su lugar. */
export async function restoreGamesAction(
  groupId: string,
  gameIds: string[],
): Promise<AddGameState> {
  const result = await restoreGamesToGroup(groupId, gameIds);
  if (!result.ok) return { error: result.error };
  refresh();
  return null;
}
