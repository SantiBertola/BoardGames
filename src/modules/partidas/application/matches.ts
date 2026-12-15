import "server-only";
import { type CatalogGame, getGamesByIds, listGames } from "@/modules/catalogo";
import { type GroupPlayer, getMyGroup, listGroupPlayers } from "@/modules/grupos";
import { getCurrentUser } from "@/modules/identidad";
import {
  type BusyPlayers,
  type MatchMode,
  type MatchSetupInput,
  type MatchStatus,
  type PieceColor,
  type TableInput,
  arrangeTable,
  busyPlayerMessage,
  bySeat,
  byTimesPlayed,
  canArrangeTable,
  canManageMatches,
  canStartMatch,
  findBusyPlayer,
  validateMatchSetup,
} from "../domain/match";
import {
  type MatchRecord,
  countFinishedByGame,
  findMatch,
  findOpenMatches,
  findPlayersInProgress,
  hasFinishedMatches,
  insertMatch,
  saveTable,
} from "../infrastructure/match-repository";

const SESSION_CLOSED = "Tu sesión se cerró. Volvé a ingresar.";
const SOMETHING_WENT_WRONG = "Algo salió mal. Probá de nuevo en un rato.";
const ONLY_ADMINS = "Solo los administradores pueden armar y comenzar partidas.";

/** El juego de una partida, con lo que muestran las pantallas. */
export type MatchGame = Pick<
  CatalogGame,
  "id" | "name" | "imageUrl" | "thumbnailUrl" | "minPlayers" | "maxPlayers" | "category"
>;

/** Quién juega una partida: su lugar en la mesa y su color, si ya se eligieron. */
export type MatchParticipant = {
  playerId: string;
  name: string;
  isGuest: boolean;
  seat: number | null;
  color: PieceColor | null;
};

/** Una partida, como la muestran sus pantallas. */
export type MatchView = {
  id: string;
  status: MatchStatus;
  mode: MatchMode;
  game: MatchGame;
  playedAt: Date;
  startedAt: Date | null;
  /** En el orden de la mesa (los que todavía no tienen lugar, por nombre). */
  participants: MatchParticipant[];
  /** Si quien mira es administrador del grupo. */
  canManage: boolean;
};

/** Un juego del catálogo cuando falta (no debería pasar: los juegos no se borran). */
const missingGame = (id: string): MatchGame => ({
  id,
  name: "Juego",
  imageUrl: null,
  thumbnailUrl: null,
  minPlayers: null,
  maxPlayers: null,
  category: "COMPETITIVE",
});

function toView(
  match: MatchRecord,
  games: ReadonlyMap<string, MatchGame>,
  players: ReadonlyMap<string, GroupPlayer>,
  canManage: boolean,
): MatchView {
  const participants = match.participations.map(({ playerId, seat, color }) => {
    const player = players.get(playerId);
    return {
      playerId,
      name: player?.name ?? "Jugador",
      isGuest: player?.isGuest ?? true,
      seat,
      color,
    };
  });
  return {
    id: match.id,
    status: match.status,
    mode: match.mode,
    game: games.get(match.gameId) ?? missingGame(match.gameId),
    playedAt: match.playedAt,
    startedAt: match.startedAt,
    participants: bySeat(participants),
    canManage,
  };
}

/** Los juegos y los jugadores de unas partidas, para armar sus vistas. */
async function viewsOf(groupId: string, matches: MatchRecord[], canManage: boolean) {
  const [games, players] = await Promise.all([
    getGamesByIds(matches.map((match) => match.gameId)),
    listGroupPlayers(groupId),
  ]);
  const gamesById = new Map(games.map((game) => [game.id, game]));
  const playersById = new Map(players.map((player) => [player.id, player]));
  return matches.map((match) => toView(match, gamesById, playersById, canManage));
}

/**
 * Una partida del grupo (HU-14). Null si no existe, si fue eliminada o si no
 * sos de ese grupo: desde afuera no se puede saber nada.
 */
export async function getMatch(groupId: string, matchId: string): Promise<MatchView | null> {
  const group = await getMyGroup(groupId);
  if (!group) return null;
  const match = await findMatch(groupId, matchId);
  if (!match) return null;
  const [view] = await viewsOf(groupId, [match], canManageMatches(group.role));
  return view;
}

/** Las partidas sin terminar del grupo, y si ya terminó alguna. */
export type OpenMatches = { matches: MatchView[]; hasFinished: boolean; canManage: boolean };

/**
 * Lo que muestran el inicio del grupo y la pestaña Partidas: las partidas en
 * curso (la tarjeta azul) y las armadas sin comenzar. Null si no sos del grupo.
 */
export async function listOpenMatches(groupId: string): Promise<OpenMatches | null> {
  const group = await getMyGroup(groupId);
  if (!group) return null;
  const canManage = canManageMatches(group.role);
  const [open, hasFinished] = await Promise.all([
    findOpenMatches(groupId),
    hasFinishedMatches(groupId),
  ]);
  return { matches: await viewsOf(groupId, open, canManage), hasFinished, canManage };
}

/** En qué juego está cada jugador con una partida en curso, con el nombre del juego. */
async function busyPlayers(groupId: string): Promise<BusyPlayers> {
  const inProgress = await findPlayersInProgress(groupId);
  const games = await getGamesByIds(inProgress.map((row) => row.gameId));
  const names = new Map(games.map((game) => [game.id, game.name]));
  return new Map(
    inProgress.map((row) => [
      row.playerId,
      { matchId: row.matchId, gameName: names.get(row.gameId) ?? "otra partida" },
    ]),
  );
}

/** Un jugador para elegir al armar: si está en otra partida en curso, el aviso. */
export type SetupPlayer = { id: string; name: string; isGuest: boolean; busy: string | null };

/** Un juego para elegir al armar, con su categoría (para marcar el modo). */
export type SetupGame = MatchGame;

/** Todo lo que necesita la pantalla "Nueva partida" (HU-13). */
export type MatchSetupOptions = {
  canManage: boolean;
  /** Los jugadores activos, vos primero. */
  players: SetupPlayer[];
  /** Los juegos, primero los que el grupo más juega. */
  games: SetupGame[];
};

/** Las opciones para armar una partida. Null si no sos del grupo. */
export async function getMatchSetupOptions(groupId: string): Promise<MatchSetupOptions | null> {
  const group = await getMyGroup(groupId);
  if (!group) return null;
  const canManage = canManageMatches(group.role);
  if (!canManage) return { canManage, players: [], games: [] };

  const [busy, games, timesPlayed] = await Promise.all([
    busyPlayers(groupId),
    listGames(),
    countFinishedByGame(groupId),
  ]);
  return {
    canManage,
    players: group.players.map((player) => {
      const other = busy.get(player.id);
      return {
        id: player.id,
        name: player.name,
        isGuest: player.isGuest,
        busy: other ? busyPlayerMessage(player.name, other.gameName) : null,
      };
    }),
    games: byTimesPlayed(games, timesPlayed),
  };
}

export type CreateMatchResult = { ok: true; matchId: string } | { ok: false; error: string };

/**
 * Arma una partida (HU-13): queda "en preparación". Para comenzarla, después se
 * acomoda la mesa (HU-14). Solo los administradores.
 */
export async function createMatch(
  groupId: string,
  input: MatchSetupInput,
): Promise<CreateMatchResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: SESSION_CLOSED };
  // Se chequea acá aunque la pantalla no se la muestre a un miembro: cualquiera
  // puede llamar a una Server Action a mano.
  const group = await getMyGroup(groupId);
  if (!group || !canManageMatches(group.role)) return { ok: false, error: ONLY_ADMINS };

  try {
    const [busy, [game]] = await Promise.all([
      busyPlayers(groupId),
      input.gameId ? getGamesByIds([input.gameId]) : Promise.resolve([]),
    ]);
    const validation = validateMatchSetup(input, {
      game: game ?? null,
      groupPlayers: group.players.map((player) => ({ ...player, active: true })),
      busy,
    });
    if (!validation.ok) return validation;

    const { id } = await insertMatch({ groupId, createdById: user.id, ...validation.value });
    return { ok: true, matchId: id };
  } catch (error) {
    console.error("[partidas] Error al armar una partida", error);
    return { ok: false, error: SOMETHING_WENT_WRONG };
  }
}

export type TableResult = { ok: true } | { ok: false; error: string };

/**
 * "Empezar a jugar" (HU-14): guarda quién arranca, el orden de la mesa y los
 * colores, y pasa la partida a "en curso" con la hora de inicio. Si la partida
 * ya está en curso, solo cambia el orden (desde su menú). Solo los administradores.
 */
export async function arrangeMatchTable(
  groupId: string,
  matchId: string,
  input: TableInput,
): Promise<TableResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: SESSION_CLOSED };
  const group = await getMyGroup(groupId);
  if (!group || !canManageMatches(group.role)) return { ok: false, error: ONLY_ADMINS };

  try {
    const match = await findMatch(groupId, matchId);
    if (!match || !canArrangeTable(match.status)) {
      return { ok: false, error: "Esta partida ya terminó." };
    }
    const table = arrangeTable(
      match.participations.map((participation) => participation.playerId),
      input,
    );
    if (!table.ok) return table;

    const start = canStartMatch(match.status);
    if (start) {
      // Puede que alguien haya comenzado otra partida con uno de estos jugadores
      // mientras esta estaba armada (decidido por Santi el 2026-12-14).
      const players = await listGroupPlayers(groupId);
      const names = new Map(players.map((player) => [player.id, player.name]));
      const busy = findBusyPlayer(
        table.seats.map(({ playerId }) => ({ id: playerId, name: names.get(playerId) ?? "" })),
        await busyPlayers(groupId),
        matchId,
      );
      if (busy) return { ok: false, error: busy };
    }

    if (!(await saveTable(matchId, table.seats, { start }))) {
      return { ok: false, error: "La partida cambió mientras tanto. Volvé a abrirla." };
    }
    return { ok: true };
  } catch (error) {
    console.error("[partidas] Error al acomodar la mesa", error);
    return { ok: false, error: SOMETHING_WENT_WRONG };
  }
}
