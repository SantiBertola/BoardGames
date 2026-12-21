"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import {
  arrangeMatchTable,
  cancelMatch,
  createMatch,
  deleteMatch,
  finishMatch,
  passTurn,
  previewStandingPoints,
  recordPlayedMatch,
  recordRoll,
  restoreMatch,
  undoLastRoll,
} from "@/modules/partidas";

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
  const result = await createMatch(
    groupId,
    {
      gameId: String(formData.get("gameId") ?? ""),
      mode: String(formData.get("mode") ?? ""),
      playerIds: formData.getAll("playerIds").map(String),
    },
    String(formData.get("rematchOf") ?? "") || null,
  );
  if (!result.ok) return { error: result.error };
  const match = `/grupos/${groupId}/partidas/${result.matchId}`;
  redirect(formData.get("intent") === "start" ? `${match}/orden` : match);
}

/**
 * "Empezar a jugar" o "Guardar el orden" (HU-14): la mesa llega como la lista de
 * jugadores en orden (`order`, repetido), un `color-<jugador>` para cada uno,
 * `tracksTurns` ("on" u "off"), y `tracksDice` ("on" u "off") con `diceCount`.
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
  const text = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" ? value : null;
  };
  const result = await arrangeMatchTable(groupId, matchId, {
    order,
    colors,
    tracksTurns: text("tracksTurns"),
    tracksDice: text("tracksDice"),
    diceCount: text("diceCount"),
  });
  if (!result.ok) return { error: result.error };
  redirect(`/grupos/${groupId}/partidas/${matchId}`);
}

/**
 * "Pasar turno": le toca al siguiente de la mesa. `from` es a quién le tocaba en
 * la pantalla (llega atado con `bind`). `refresh()` vuelve a pedir la página.
 */
export async function passTurnAction(
  groupId: string,
  matchId: string,
  from: string,
): Promise<MatchFormState> {
  const result = await passTurn(groupId, matchId, from);
  if (!result.ok) return { error: result.error };
  refresh();
  return null;
}

/**
 * "Anotar tirada" (2026-12-19): el número tocado llega en `total`. `from` es a
 * quién le tocaba en la pantalla (null si la partida no lleva los turnos).
 */
export async function recordRollAction(
  groupId: string,
  matchId: string,
  from: string | null,
  _previous: MatchFormState,
  formData: FormData,
): Promise<MatchFormState> {
  const result = await recordRoll(groupId, matchId, Number(formData.get("total")), from);
  if (!result.ok) return { error: result.error };
  refresh();
  return null;
}

/** "Deshacer" la última tirada, en "Ver cuánto salió". */
export async function undoRollAction(
  groupId: string,
  matchId: string,
  rollId: string,
): Promise<MatchFormState> {
  const result = await undoLastRoll(groupId, matchId, rollId);
  if (!result.ok) return { error: result.error };
  refresh();
  return null;
}

/**
 * "Confirmar resultado" (HU-15): los jugadores llegan en el orden en que
 * terminaron (`order`, repetido), los que empataron con el de arriba (`tied`) y el
 * puntaje del juego de cada uno (`score-<jugador>`).
 */
export async function finishMatchAction(
  groupId: string,
  matchId: string,
  _previous: MatchFormState,
  formData: FormData,
): Promise<MatchFormState> {
  const order = formData.getAll("order").map(String);
  const result = await finishMatch(groupId, matchId, {
    order,
    tiedWithPrevious: formData.getAll("tied").map(String),
    scores: Object.fromEntries(
      order.map((playerId) => [playerId, String(formData.get(`score-${playerId}`) ?? "")]),
    ),
  });
  if (!result.ok) return { error: result.error };
  redirect(`/grupos/${groupId}/partidas/${matchId}`);
}

/**
 * "Guardar partida" de una partida ya jugada (HU-20): lo de armar (`playerIds`,
 * `gameId`, `mode`), la fecha (`day` y `timezoneOffset`, del celular) y el
 * resultado, como al finalizar. Lleva al detalle de la partida.
 */
export async function recordPlayedMatchAction(
  groupId: string,
  _previous: MatchFormState,
  formData: FormData,
): Promise<MatchFormState> {
  const order = formData.getAll("order").map(String);
  const result = await recordPlayedMatch(groupId, {
    gameId: String(formData.get("gameId") ?? ""),
    mode: String(formData.get("mode") ?? ""),
    playerIds: formData.getAll("playerIds").map(String),
    day: String(formData.get("day") ?? ""),
    timezoneOffset: Number(formData.get("timezoneOffset") ?? 0),
    order,
    tiedWithPrevious: formData.getAll("tied").map(String),
    scores: Object.fromEntries(
      order.map((playerId) => [playerId, String(formData.get(`score-${playerId}`) ?? "")]),
    ),
  });
  if (!result.ok) return { error: result.error };
  redirect(`/grupos/${groupId}/partidas/${result.matchId}`);
}

/** Los puntos de tabla de unas posiciones, para verlos antes de confirmar (null si todavía no hay). */
export async function previewPointsAction(positions: number[]): Promise<number[] | null> {
  return previewStandingPoints(positions);
}

/** "Sí, cancelar" (HU-18): la partida deja de aparecer y se vuelve a Partidas. */
export async function cancelMatchAction(groupId: string, matchId: string): Promise<MatchFormState> {
  const result = await cancelMatch(groupId, matchId);
  if (!result.ok) return { error: result.error };
  redirect(`/grupos/${groupId}/partidas`);
}

/**
 * "Sí, borrar" (HU-22): se vuelve a Partidas con `?borrada=<partida>`, para el
 * aviso con "Deshacer".
 */
export async function deleteMatchAction(groupId: string, matchId: string): Promise<MatchFormState> {
  const result = await deleteMatch(groupId, matchId);
  if (!result.ok) return { error: result.error };
  redirect(`/grupos/${groupId}/partidas?borrada=${matchId}`);
}

/**
 * "Deshacer" o "Recuperar" (HU-22): la partida vuelve al historial. `refresh()`
 * vuelve a pedir la pantalla en la que estás (Partidas o "Partidas borradas").
 */
export async function restoreMatchAction(
  groupId: string,
  matchId: string,
): Promise<MatchFormState> {
  const result = await restoreMatch(groupId, matchId);
  if (!result.ok) return { error: result.error };
  refresh();
  return null;
}
