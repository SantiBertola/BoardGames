import "server-only";
import { canManageMatches, listFinishedMatches } from "@/modules/partidas";
import { getMyGroup, listGroupPlayers } from "@/modules/grupos";
import {
  type StandingsOrder,
  buildStandings,
  countsForStandings,
  winPercentage,
} from "../domain/standings";

/** Una fila de la tabla, con el nombre del jugador y si sos vos. */
export type StandingView = {
  playerId: string;
  name: string;
  isMe: boolean;
  position: number;
  points: number;
  wins: number;
  played: number;
  /** Porcentaje de victorias, redondeado (2 de 3 = 67). */
  winPercentage: number;
};

/** Lo que muestra la pestaña Tabla. */
export type GroupStandings = {
  rows: StandingView[];
  order: StandingsOrder;
  /** Los jugadores activos que todavía no jugaron ninguna partida que cuente. */
  notPlayed: string[];
  /** Cuántas partidas cuentan. */
  matchesCounted: number;
  /** Los juegos de esas partidas, el más jugado primero (para el filtro de la HU-25). */
  games: string[];
  canManage: boolean;
};

/**
 * La tabla de posiciones del grupo (HU-24). Las partidas se piden al módulo
 * `partidas` por su API pública: este módulo no toca sus tablas (ADR-0002).
 * Null si no sos del grupo.
 */
export async function getStandings(
  groupId: string,
  order: StandingsOrder = "points",
): Promise<GroupStandings | null> {
  const group = await getMyGroup(groupId);
  if (!group) return null;
  const [finished, players] = await Promise.all([
    listFinishedMatches(groupId),
    listGroupPlayers(groupId),
  ]);
  if (!finished) return null;

  const counted = finished.filter(countsForStandings);
  const names = new Map(players.map((player) => [player.id, player.name]));
  const me = group.players.find((player) => player.isMe)?.id;
  const rows = buildStandings(counted, order).map((row) => ({
    ...row,
    winPercentage: winPercentage(row),
    name: names.get(row.playerId) ?? "Jugador",
    isMe: row.playerId === me,
  }));

  const inTable = new Set(rows.map((row) => row.playerId));
  const timesPlayed = new Map<string, number>();
  for (const match of counted) {
    timesPlayed.set(match.game.name, (timesPlayed.get(match.game.name) ?? 0) + 1);
  }

  return {
    rows,
    order,
    // group.players son los activos: un desactivado sin partidas no aparece en ningún lado.
    notPlayed: group.players
      .filter((player) => !inTable.has(player.id))
      .map((player) => player.name)
      .sort((a, b) => a.localeCompare(b, "es")),
    matchesCounted: counted.length,
    games: [...timesPlayed.entries()].sort((a, b) => b[1] - a[1]).map(([name]) => name),
    canManage: canManageMatches(group.role),
  };
}
