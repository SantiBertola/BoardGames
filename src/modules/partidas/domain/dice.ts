/**
 * Reglas para anotar los dados de una partida (pedido de Santi el 2026-12-19,
 * bocetos `docs/bocetos/sprint-03-dados.*`, sección 4).
 *
 * La app no tira los dados: se tiran en la mesa y la app anota la suma que salió,
 * para ver después cuánto salió cada número. TypeScript puro, sin base de datos;
 * se testea en dice.test.ts.
 */
import type { MatchStatus } from "./match";

/** Cuántos dados se pueden tirar juntos: de 1 a 3. */
export const MIN_DICE = 1;
export const MAX_DICE = 3;
/** La primera vez que un grupo anota los dados de un juego, con 2 (como en el Catan). */
export const DEFAULT_DICE_COUNT = 2;

/** Los números que pueden salir: con 1 dado, del 1 al 6; con 2, del 2 al 12; con 3, del 3 al 18. */
export function diceTotals(diceCount: number): number[] {
  return Array.from({ length: diceCount * 5 + 1 }, (_, index) => diceCount + index);
}

/** Si esa suma puede salir con esos dados. */
export function isValidRoll(diceCount: number, total: number): boolean {
  return Number.isInteger(total) && total >= diceCount && total <= diceCount * 6;
}

/**
 * Cuántos dados vienen elegidos en "¿Quién arranca?": los de la última partida de
 * ese juego en el grupo que anotó los dados; si no hay ninguna, 2.
 */
export function initialDiceCount(lastDiceCount: number | null): number {
  return lastDiceCount !== null && isValidDiceCount(lastDiceCount)
    ? lastDiceCount
    : DEFAULT_DICE_COUNT;
}

function isValidDiceCount(count: number): boolean {
  return Number.isInteger(count) && count >= MIN_DICE && count <= MAX_DICE;
}

/**
 * Lo que llega de "Anotar los dados" y "Cuántos dados": "on" u "off", y un número
 * de 1 a 3. Si no llega (una pantalla abierta desde antes de que existiera el
 * interruptor), no se cambia nada (`null`). Apagado, la cantidad no importa y
 * queda la que estaba.
 */
export type DiceSettings = { tracksDice: boolean; diceCount: number | null } | null;

export function parseDiceSettings(
  tracksDice: string | null | undefined,
  diceCount: string | null | undefined,
): { ok: true; value: DiceSettings } | { ok: false; error: string } {
  if (tracksDice === undefined || tracksDice === null || tracksDice === "") {
    return { ok: true, value: null };
  }
  if (tracksDice === "off") return { ok: true, value: { tracksDice: false, diceCount: null } };
  if (tracksDice !== "on") return { ok: false, error: "No entendimos si anotan los dados." };
  const count = Number(diceCount);
  if (!isValidDiceCount(count)) {
    return { ok: false, error: `Se pueden tirar de ${MIN_DICE} a ${MAX_DICE} dados.` };
  }
  return { ok: true, value: { tracksDice: true, diceCount: count } };
}

/** "Anotar tirada": solo en una partida en curso que anota los dados. */
export function canRecordRoll(match: { status: MatchStatus; tracksDice: boolean }): boolean {
  return match.status === "IN_PROGRESS" && match.tracksDice;
}

// ─── Cuánto salió cada número ─────────────────────────────────────────────────

export type DiceBar = { total: number; times: number; top: boolean };

export type RollSummary = {
  /** Una barra por número, del más chico al más grande. */
  bars: DiceBar[];
  /** Cuántas tiradas se anotaron. */
  rolls: number;
  /** Los que más salieron (varios si empatan) y cuántas veces. Vacío sin tiradas. */
  top: number[];
  topTimes: number;
};

/**
 * Cuánto salió cada número, para las barras. Van todos los números que pueden
 * salir con esos dados y, si se cambió la cantidad a mitad de partida, también
 * los que se anotaron antes y ya no entran. En dorado, el que más salió; si
 * empatan, todos los que empatan (decidido por Santi el 2026-12-19).
 */
export function summarizeRolls(
  rolls: readonly { total: number }[],
  diceCount: number,
): RollSummary {
  const times = new Map<number, number>(diceTotals(diceCount).map((total) => [total, 0]));
  for (const { total } of rolls) times.set(total, (times.get(total) ?? 0) + 1);
  const topTimes = Math.max(0, ...times.values());
  const bars = [...times.entries()]
    .sort(([a], [b]) => a - b)
    .map(([total, count]) => ({ total, times: count, top: topTimes > 0 && count === topTimes }));
  return {
    bars,
    rolls: rolls.length,
    top: bars.filter((bar) => bar.top).map((bar) => bar.total),
    topTimes,
  };
}

/** "el 7", "el 6 y el 8", "el 5, el 6 y el 8". */
function listTotals(totals: readonly number[]): string {
  const named = totals.map((total) => `el ${total}`);
  return named.length > 1 ? `${named.slice(0, -1).join(", ")} y ${named.at(-1)}` : named[0];
}

const timesText = (times: number) => (times === 1 ? "1 vez" : `${times} veces`);

/**
 * La línea debajo de las barras: "El que más salió: el 7, 7 veces." o, si
 * empatan, "Los que más salieron: el 6 y el 8, 5 veces cada uno." Null sin tiradas.
 */
export function describeTop(summary: RollSummary): string | null {
  if (summary.top.length === 0) return null;
  if (summary.top.length === 1) {
    return `El que más salió: ${listTotals(summary.top)}, ${timesText(summary.topTimes)}.`;
  }
  return `Los que más salieron: ${listTotals(summary.top)}, ${timesText(summary.topTimes)} cada uno.`;
}

/** "33 tiradas", "1 tirada". */
export function describeRollCount(rolls: number): string {
  return rolls === 1 ? "1 tirada" : `${rolls} tiradas`;
}

/**
 * La línea de arriba de "Cuánto salió cada número", como en el boceto:
 * "33 tiradas · el que más salió: 7 (7 veces)" o, si empatan, "… · los que más
 * salieron: 6 y 8 (5 veces)".
 */
export function describeRollsShort(summary: RollSummary): string {
  if (summary.top.length === 0) return "Todavía no anotaron ninguna tirada.";
  const totals = summary.top.join(", ").replace(/, (\d+)$/, " y $1");
  const who = summary.top.length === 1 ? "el que más salió" : "los que más salieron";
  return `${describeRollCount(summary.rolls)} · ${who}: ${totals} (${timesText(summary.topTimes)})`;
}

// ─── Deshacer la última ───────────────────────────────────────────────────────

/**
 * A quién le toca después de deshacer la última tirada. "Anotar tirada" anota y
 * pasa el turno en un solo toque: si se deshace (porque se tocó el número
 * equivocado), el turno vuelve al que la sacó, para que la vuelva a anotar a su
 * nombre. Solo si después no pasó nada (el turno sigue en el siguiente); si no,
 * o si la tirada no era de nadie, el turno queda como está (`current`).
 */
export function turnAfterUndo(
  seatOrder: readonly string[],
  current: string | null,
  rolledBy: string | null,
): string | null {
  if (rolledBy === null || current === null) return current;
  const index = seatOrder.indexOf(rolledBy);
  if (index === -1) return current;
  const next = seatOrder[(index + 1) % seatOrder.length];
  return next === current ? rolledBy : current;
}
