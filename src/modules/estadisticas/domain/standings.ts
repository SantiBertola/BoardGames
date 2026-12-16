/**
 * La tabla de posiciones del grupo (HU-24, docs/02-modelo-de-dominio.md).
 *
 * Es TypeScript puro: recibe los resultados de las partidas finalizadas y arma
 * las filas. No toca la base ni la pantalla.
 */

/** Los modos que cuentan: los cooperativos no suman puntos de tabla. */
export const COUNTED_MODES = ["COMPETITIVE", "TEAMS"] as const;

/** Lo que importa de una partida finalizada para la tabla. */
export type MatchResult = {
  mode: string;
  participants: readonly {
    playerId: string;
    position: number | null;
    standingPoints: number | null;
  }[];
};

/** Una fila de la tabla, ya ordenada y con su puesto. */
export type StandingRow = {
  playerId: string;
  /** El puesto: los que empatan en todo (puntos, victorias y partidas) lo comparten. */
  position: number;
  points: number;
  wins: number;
  played: number;
};

/** Si una partida cuenta para la tabla. */
export function countsForStandings(match: Pick<MatchResult, "mode">): boolean {
  return (COUNTED_MODES as readonly string[]).includes(match.mode);
}

/**
 * Orden de la tabla: más puntos primero; con los mismos puntos, más victorias; y
 * si también empatan, el que jugó menos partidas (decidido en la HU-24).
 */
function compare(a: Omit<StandingRow, "position">, b: Omit<StandingRow, "position">) {
  return b.points - a.points || b.wins - a.wins || a.played - b.played;
}

/**
 * Suma, por jugador, los puntos de tabla, las victorias y las partidas jugadas de
 * las partidas que cuentan, y las ordena.
 * - Victoria es terminar 1.º, también empatado (decidido por Santi el 2026-12-16).
 * - Una partida finalizada antes de que existieran los puntos de tabla (null)
 *   cuenta como jugada, con 0 puntos.
 * - Solo aparecen los que jugaron alguna partida que cuenta.
 */
export function buildStandings(matches: readonly MatchResult[]): StandingRow[] {
  const totals = new Map<string, Omit<StandingRow, "position">>();
  for (const match of matches) {
    if (!countsForStandings(match)) continue;
    for (const participant of match.participants) {
      const row = totals.get(participant.playerId) ?? {
        playerId: participant.playerId,
        points: 0,
        wins: 0,
        played: 0,
      };
      row.points += participant.standingPoints ?? 0;
      row.wins += participant.position === 1 ? 1 : 0;
      row.played += 1;
      totals.set(participant.playerId, row);
    }
  }

  const sorted = [...totals.values()].sort(compare);
  const rows: StandingRow[] = [];
  sorted.forEach((row, index) => {
    const previous = rows[index - 1];
    const tied = previous !== undefined && compare(previous, row) === 0;
    rows.push({ ...row, position: tied ? previous.position : index + 1 });
  });
  return rows;
}
