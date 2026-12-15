"use server";

import { redirect } from "next/navigation";
import { arrangeMatchTable, createMatch } from "@/modules/partidas";

/** El error del formulario, si hubo. Lo que eligió la persona queda en la pantalla. */
export type MatchFormState = { error: string } | null;

/**
 * "Comenzar" o "Guardar sin comenzar" (HU-13). Las dos guardan la partida en
 * preparación; "Comenzar" lleva después a "¿Quién arranca?" (HU-14). El grupo
 * llega atado con `bind` desde la página.
 */
export async function createMatchAction(
  groupId: string,
  _previous: MatchFormState,
  formData: FormData,
): Promise<MatchFormState> {
  const result = await createMatch(groupId, {
    gameId: String(formData.get("gameId") ?? ""),
    mode: String(formData.get("mode") ?? ""),
    playerIds: formData.getAll("playerIds").map(String),
  });
  if (!result.ok) return { error: result.error };
  const match = `/grupos/${groupId}/partidas/${result.matchId}`;
  redirect(formData.get("intent") === "start" ? `${match}/orden` : match);
}

/**
 * "Empezar a jugar" o "Guardar el orden" (HU-14): la mesa llega como la lista de
 * jugadores en orden (`order`, repetido) y un `color-<jugador>` para cada uno.
 */
export async function arrangeTableAction(
  groupId: string,
  matchId: string,
  _previous: MatchFormState,
  formData: FormData,
): Promise<MatchFormState> {
  const order = formData.getAll("order").map(String);
  const colors = Object.fromEntries(
    order.map((playerId) => [playerId, String(formData.get(`color-${playerId}`) ?? "")]),
  );
  const result = await arrangeMatchTable(groupId, matchId, { order, colors });
  if (!result.ok) return { error: result.error };
  redirect(`/grupos/${groupId}/partidas/${matchId}`);
}
