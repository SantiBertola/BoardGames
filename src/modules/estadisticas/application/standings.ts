import "server-only";
import { canManageMatches, listFinishedMatches } from "@/modules/partidas";
import { getMyGroup, listGroupPlayers } from "@/modules/grupos";
import {
  type StandingsOrder,
  buildStandings,
  countMatchesByGame,
  countsForStandings,
  hasVictoryPoints,
  pickGame,
  winPercentage,
} from "../domain/standings";

/** Una fila de la tabla, con el nombre del jugador y si sos vos. */
export type StandingView = {
  playerId: string;
  name: string;
  isMe: boolean;
  /** Un invitado (sin cuenta): su inicial va en gris clarito (docs/bocetos/sprint-03-fotos.md). */
  isGuest: boolean;
  position: number;
  points: number;
  wins: number;
  played: number;
  /** Porcentaje de victorias, redondeado (2 de 3 = 67). */
  winPercentage: number;
  /** El total de PV (solo con un juego elegido); null si no tiene partidas con PV. */
  victoryPoints: number | null;
};

/** Un juego para elegir la tabla (HU-25): su caja y cuántas partidas que cuentan tiene. */
export type StandingsGame = {
  id: string;
  name: string;
  thumbnailUrl: string | null;
  matches: number;
};

/** Lo que muestra la pestaña Tabla. */
export type GroupStandings = {
  rows: StandingView[];
  /** El orden con el que quedó: por PV solo si se ve la columna PV. */
  order: StandingsOrder;
  /**
   * Si va la columna "PV" (boceto 3 · B de sprint-03-prueba-22): solo con un juego
   * elegido y si alguien cargó PV en sus partidas.
   */
  showVictoryPoints: boolean;
  /**
   * Los jugadores activos que todavía no jugaron ninguna partida que cuente (con
   * un juego elegido, ninguna de ese juego).
   */
  notPlayed: string[];
  /** Cuántas partidas cuentan (con un juego elegido, las de ese juego). */
  matchesCounted: number;
  /** Cuántas partidas cuentan entre todos los juegos. */
  allMatchesCounted: number;
  /** Los juegos con alguna partida que cuenta, el más jugado primero (HU-25). */
  games: StandingsGame[];
  /** El juego elegido, o null para "Todos los juegos". */
  game: StandingsGame | null;
  canManage: boolean;
};

/**
 * La tabla de posiciones del grupo (HU-24), de todos los juegos o de uno solo
 * (HU-25: `gameId`, el de `?juego=`; uno que no está en la tabla es "Todos los
 * juegos"). Las partidas se piden al módulo `partidas` por su API pública: este
 * módulo no toca sus tablas (ADR-0002). Null si no sos del grupo.
 */
export async function getStandings(
  groupId: string,
  order: StandingsOrder = "points",
  gameId?: string | null,
): Promise<GroupStandings | null> {
  const group = await getMyGroup(groupId);
  if (!group) return null;
  const [finished, players] = await Promise.all([
    listFinishedMatches(groupId),
    listGroupPlayers(groupId),
  ]);
  if (!finished) return null;

  const allCounted = finished.filter(countsForStandings);
  const gameInfo = new Map(allCounted.map((match) => [match.game.id, match.game]));
  const games = countMatchesByGame(
    allCounted.map((match) => ({ mode: match.mode, gameId: match.game.id })),
  ).map(({ gameId: id, matches }) => {
    const game = gameInfo.get(id);
    return {
      id,
      name: game?.name ?? "Juego",
      thumbnailUrl: game?.thumbnailUrl ?? null,
      matches,
    };
  });
  const chosen = pickGame(
    games.map((game) => ({ gameId: game.id, matches: game.matches })),
    gameId,
  );
  const counted = chosen ? allCounted.filter((match) => match.game.id === chosen) : allCounted;
  const names = new Map(players.map((player) => [player.id, player.name]));
  const guests = new Set(players.filter((player) => player.isGuest).map((player) => player.id));
  const me = group.players.find((player) => player.isMe)?.id;
  // Los PV solo se comparan dentro de un mismo juego: con todos, no hay columna.
  const showVictoryPoints = chosen !== null && hasVictoryPoints(buildStandings(counted));
  const effectiveOrder = order === "victoryPoints" && !showVictoryPoints ? "points" : order;
  const rows = buildStandings(counted, effectiveOrder).map((row) => ({
    ...row,
    winPercentage: winPercentage(row),
    name: names.get(row.playerId) ?? "Jugador",
    isMe: row.playerId === me,
    isGuest: guests.has(row.playerId),
  }));

  const inTable = new Set(rows.map((row) => row.playerId));

  return {
    rows,
    order: effectiveOrder,
    showVictoryPoints,
    // group.players son los activos: un desactivado sin partidas no aparece en ningún lado.
    notPlayed: group.players
      .filter((player) => !inTable.has(player.id))
      .map((player) => player.name)
      .sort((a, b) => a.localeCompare(b, "es")),
    matchesCounted: counted.length,
    allMatchesCounted: allCounted.length,
    games,
    game: games.find((game) => game.id === chosen) ?? null,
    canManage: canManageMatches(group.role),
  };
}
