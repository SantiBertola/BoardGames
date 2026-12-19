/**
 * La juntada y su campeón (bocetos `docs/bocetos/sprint-03-inicio.*`, aprobados
 * por Santi el 2026-12-18).
 *
 * - Una juntada es un día con alguna partida terminada que cuenta para la tabla
 *   (desde la primera: decidido por Santi el 2026-12-18, para no esperar a la
 *   segunda). El día corta a las 6 de la mañana: un Catan que termina a la 1:30
 *   cuenta para el día anterior.
 * - El campeón es el que más partidas ganó (terminar 1.º, también empatado). Si
 *   empatan en victorias, el que sumó más puntos de tabla ese día; si también
 *   empatan, comparten el título.
 *
 * Es TypeScript puro. El día sale de la hora local de quien lo corre: la pantalla
 * lo calcula en el navegador, con la zona horaria del celular.
 */
import { type MatchResult, countsForStandings } from "./standings";

/** A qué hora empieza un día de juego: antes de las 6, sigue siendo el día anterior. */
export const GAME_DAY_STARTS_AT_HOUR = 6;

/** Una partida terminada, con el momento en que terminó (o su fecha, si se cargó después). */
export type GatheringMatch = MatchResult & { at: Date };

/** Cómo le fue a un jugador en la juntada. */
export type GatheringStanding = {
  playerId: string;
  wins: number;
  played: number;
  points: number;
};

export type Gathering = {
  /** El día de juego, "2026-12-22". */
  day: string;
  /** Cuántas partidas que cuentan se jugaron (una o más). */
  matches: number;
  /** Los campeones: uno, o varios si empatan en victorias y en puntos. */
  champions: GatheringStanding[];
  /** Los demás, del mejor al peor. */
  others: GatheringStanding[];
};

const pad = (n: number) => String(n).padStart(2, "0");

/** El día de juego de un momento, en la hora local: "2026-12-22". */
export function gameDay(at: Date): string {
  const shifted = new Date(at);
  shifted.setHours(shifted.getHours() - GAME_DAY_STARTS_AT_HOUR);
  return `${shifted.getFullYear()}-${pad(shifted.getMonth() + 1)}-${pad(shifted.getDate())}`;
}

/** El mediodía de un día de juego, en la hora local (para escribir "Martes 22"). */
export function middayOf(day: string): Date {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date, 12);
}

const byWinsThenPoints = (a: GatheringStanding, b: GatheringStanding) =>
  b.wins - a.wins || b.points - a.points;

/** La juntada de un día, o null si ese día no terminó ninguna partida que cuente. */
export function gatheringOn(matches: readonly GatheringMatch[], day: string): Gathering | null {
  const counted = matches.filter((match) => countsForStandings(match) && gameDay(match.at) === day);
  if (counted.length === 0) return null;

  const totals = new Map<string, GatheringStanding>();
  for (const match of counted) {
    for (const participant of match.participants) {
      const row = totals.get(participant.playerId) ?? {
        playerId: participant.playerId,
        wins: 0,
        played: 0,
        points: 0,
      };
      row.played += 1;
      row.points += participant.standingPoints ?? 0;
      if (participant.position === 1) row.wins += 1;
      totals.set(participant.playerId, row);
    }
  }

  const rows = [...totals.values()].sort(byWinsThenPoints);
  const best = rows[0];
  const isChampion = (row: GatheringStanding) =>
    best !== undefined && byWinsThenPoints(row, best) === 0;
  return {
    day,
    matches: counted.length,
    champions: rows.filter(isChampion),
    others: rows.filter((row) => !isChampion(row)),
  };
}

/** La última juntada antes de un día (el último día con partidas que cuentan), o null. */
export function lastGatheringBefore(
  matches: readonly GatheringMatch[],
  day: string,
): Gathering | null {
  const days = [...new Set(matches.map((match) => gameDay(match.at)))]
    .filter((other) => other < day)
    .sort()
    .reverse();
  for (const other of days) {
    const gathering = gatheringOn(matches, other);
    if (gathering) return gathering;
  }
  return null;
}
