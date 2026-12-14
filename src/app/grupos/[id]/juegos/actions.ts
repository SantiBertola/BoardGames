"use server";

import { refresh } from "next/cache";
import { addGameToCatalog } from "@/modules/catalogo";

/** El error de "Agregar", si hubo. */
export type AddGameState = { error?: string } | null;

/**
 * "Agregar" un juego de BGG al catálogo (HU-10). El grupo y el ID de BGG llegan
 * atados con `bind` desde la página. Si salió bien, `refresh()` vuelve a pedir la
 * página: el juego pasa de "En BoardGameGeek" a "En CasiGano".
 */
export async function addGameAction(groupId: string, bggId: number): Promise<AddGameState> {
  const result = await addGameToCatalog(groupId, bggId);
  if (!result.ok) return { error: result.error };
  refresh();
  return null;
}
