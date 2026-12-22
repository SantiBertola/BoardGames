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
    /** Los puntos de victoria (PV) del juego, si se cargaron al finalizar (opcionales). */
    gameScore?: number | null;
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
  /**
   * El total de puntos de victoria (PV) de sus partidas, para la Tabla de un juego
   * (boceto 3 · B de sprint-03-prueba-22). Las partidas sin PV no suman; null si no
   * tiene ninguna con PV ("–").
   */
  victoryPoints: number | null;
};

/** Si una partida cuenta para la tabla. */
export function countsForStandings(match: Pick<MatchResult, "mode">): boolean {
  return (COUNTED_MODES as readonly string[]).includes(match.mode);
}

/**
 * Cómo se ordena la tabla: por puntos (el de siempre) o por porcentaje de
 * victorias (pedido por Santi el 2026-12-17: se elige tocando la columna).
 */
export type StandingsOrder = "points" | "winRate" | "victoryPoints";

type Totals = Omit<StandingRow, "position">;

/**
 * Por puntos: más puntos primero; con los mismos puntos, más victorias; y si
 * también empatan, el que jugó menos partidas (decidido en la HU-24).
 */
function byPoints(a: Totals, b: Totals) {
  return b.points - a.points || b.wins - a.wins || a.played - b.played;
}

/**
 * Por porcentaje de victorias: el más alto primero. Con el mismo porcentaje, el
 * que ganó más (2 de 2 va antes que 1 de 1); si también empatan, por puntos.
 * Se compara con productos cruzados (a.wins / a.played contra b.wins / b.played)
 * para no redondear: 2 de 3 y 67 de 100 no son lo mismo.
 */
function byWinRate(a: Totals, b: Totals) {
  return b.wins * a.played - a.wins * b.played || b.wins - a.wins || byPoints(a, b);
}

/**
 * Por total de PV (pedido por Santi el 2026-12-22, `?orden=pv`): más PV primero;
 * los que no tienen ninguna partida con PV, al final; con los mismos, por puntos.
 */
function byVictoryPoints(a: Totals, b: Totals) {
  if (a.victoryPoints === null || b.victoryPoints === null) {
    if (a.victoryPoints !== b.victoryPoints) return a.victoryPoints === null ? 1 : -1;
    return byPoints(a, b);
  }
  return b.victoryPoints - a.victoryPoints || byPoints(a, b);
}

const COMPARE: Record<StandingsOrder, (a: Totals, b: Totals) => number> = {
  points: byPoints,
  winRate: byWinRate,
  victoryPoints: byVictoryPoints,
};

/** El porcentaje de victorias, redondeado: 2 de 3 = 67. */
export function winPercentage(row: Pick<StandingRow, "wins" | "played">): number {
  return row.played === 0 ? 0 : Math.round((100 * row.wins) / row.played);
}

/**
 * Suma, por jugador, los puntos de tabla, las victorias y las partidas jugadas de
 * las partidas que cuentan, y las ordena.
 * - Victoria es terminar 1.º, también empatado (decidido por Santi el 2026-12-16).
 * - Una partida finalizada antes de que existieran los puntos de tabla (null)
 *   cuenta como jugada, con 0 puntos.
 * - Solo aparecen los que jugaron alguna partida que cuenta.
 */
export function buildStandings(
  matches: readonly MatchResult[],
  order: StandingsOrder = "points",
): StandingRow[] {
  const compare = COMPARE[order];
  const totals = new Map<string, Totals>();
  for (const match of matches) {
    if (!countsForStandings(match)) continue;
    for (const participant of match.participants) {
      const row = totals.get(participant.playerId) ?? {
        playerId: participant.playerId,
        points: 0,
        wins: 0,
        played: 0,
        victoryPoints: null,
      };
      row.points += participant.standingPoints ?? 0;
      if (typeof participant.gameScore === "number") {
        row.victoryPoints = (row.victoryPoints ?? 0) + participant.gameScore;
      }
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

/** Un juego de la tabla y cuántas partidas que cuentan tiene (HU-25). */
export type GameCount = { gameId: string; matches: number };

/**
 * Los juegos que tienen alguna partida que cuenta, el más jugado primero, para
 * elegir la tabla de un juego (HU-25, boceto B de
 * docs/bocetos/sprint-03-tabla-por-juego.md). Con las mismas partidas, quedan en
 * el orden en que llegaron (las partidas vienen de la más nueva a la más vieja:
 * primero el que se jugó más recién).
 */
export function countMatchesByGame(
  matches: readonly (Pick<MatchResult, "mode"> & { gameId: string })[],
): GameCount[] {
  const counts = new Map<string, number>();
  for (const match of matches) {
    if (!countsForStandings(match)) continue;
    counts.set(match.gameId, (counts.get(match.gameId) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([gameId, count]) => ({ gameId, matches: count }))
    .sort((a, b) => b.matches - a.matches);
}

/**
 * El juego elegido en la dirección (`?juego=<id>`), si es uno de la tabla. Uno
 * que no está (un link viejo, un juego sin partidas que cuenten) es "Todos los
 * juegos", no un error.
 */
export function pickGame(games: readonly GameCount[], raw: unknown): string | null {
  return typeof raw === "string" && games.some((game) => game.gameId === raw) ? raw : null;
}

/** Si alguien cargó PV en las partidas de la tabla: si nadie, la columna PV no aparece. */
export function hasVictoryPoints(rows: readonly Pick<StandingRow, "victoryPoints">[]): boolean {
  return rows.some((row) => row.victoryPoints !== null);
}
