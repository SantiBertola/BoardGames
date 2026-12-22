import "server-only";
import {
  type CatalogGame,
  getGamesByIds,
  listGroupGames,
  resolveUsesDice,
} from "@/modules/catalogo";
import { type GroupPlayer, getMyGroup, listGroupPlayers } from "@/modules/grupos";
import { getCurrentUser } from "@/modules/identidad";
import {
  type BusyPlayers,
  type MatchMode,
  type MatchSetupInput,
  type MatchStatus,
  type PieceColor,
  type ResultInput,
  type TableInput,
  arrangeTable,
  busyPlayerMessage,
  bySeat,
  canArrangeTable,
  canCancelMatch,
  canDeleteMatch,
  canFinishMatch,
  canManageMatches,
  canPassTurn,
  canPlayMatch,
  canStartMatch,
  findBusyPlayer,
  finishingPlayerId,
  nextTurn,
  parsePlayedDate,
  pickLiveMatch,
  type Role,
  turnAfterArranging,
  validateMatchSetup,
  validateResult,
} from "../domain/match";
import {
  type RollSummary,
  canRecordRoll,
  initialDiceCount,
  isValidRoll,
  summarizeRolls,
  turnAfterUndo,
} from "../domain/dice";
import { summarizeByPlayer } from "../domain/player-summary";
import { canOfferRematch, rematchPlayerIds, rematchSeats } from "../domain/rematch";
import { calculateStandingPoints } from "../domain/standing-points";
import {
  type MatchRecord,
  countDeletedMatches,
  countFinishedMatches,
  deleteLastRoll,
  findFinishedParticipations,
  findLastDiceCount,
  findRolls,
  insertRoll,
  findMatch,
  findOpenMatches,
  findPlayersInProgress,
  hasFinishedMatches,
  findFinishedMatches,
  findDeletedMatches,
  insertMatch,
  insertPlayedMatch,
  clearFinishing,
  markCancelled,
  markDeleted,
  markFinishing,
  markRestored,
  saveResult,
  saveTable,
  updateTurn,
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
  /** Al finalizar (HU-15): su posición, el puntaje del juego y los puntos de tabla. */
  position: number | null;
  gameScore: number | null;
  standingPoints: number | null;
};

/** Una partida, como la muestran sus pantallas. */
export type MatchView = {
  id: string;
  status: MatchStatus;
  mode: MatchMode;
  game: MatchGame;
  playedAt: Date;
  startedAt: Date | null;
  finishedAt: Date | null;
  /** Si la partida lleva los turnos (se elige en "¿Quién arranca?"). */
  tracksTurns: boolean;
  /** A quién le toca, en una partida en curso que lleva los turnos. */
  turnPlayerId: string | null;
  /** Si la partida anota los dados, y cuántos se tiran juntos (2026-12-19). */
  tracksDice: boolean;
  diceCount: number;
  /**
   * Lo que salió en los dados: cuánto salió cada número y la última tirada. Solo
   * en la pantalla de la partida (`getMatch`), y null si no hay nada que mostrar.
   */
  dice: MatchDice | null;
  /**
   * En el orden de la mesa (los que todavía no tienen lugar, por nombre). En una
   * partida finalizada, por posición.
   */
  participants: MatchParticipant[];
  /** Si quien mira es administrador del grupo. */
  canManage: boolean;
  /**
   * Si quien mira puede pasar el turno y anotar tiradas: juega en la partida o es
   * administrador (2026-12-22). Los demás solo la miran.
   */
  canPlay: boolean;
  /** El jugador de quien mira en el grupo (para "Te toca a vos"). */
  viewerPlayerId: string | null;
  /**
   * Quién está cargando los resultados en otro celu ("Santi está cargando los
   * resultados…", 2026-12-22), o null. `isMe`: lo estás cargando vos.
   */
  finishingBy: { playerId: string; name: string; isMe: boolean } | null;
};

/** Los dados de una partida: las barras y la última tirada (para "Último: 8 · Santi"). */
export type MatchDice = {
  summary: RollSummary;
  last: { id: string; total: number; playerName: string | null } | null;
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

/** Quién mira las partidas: su rol en el grupo y su jugador. */
type Viewer = { role: Role; myPlayerId: string | null };

const viewerOf = (group: { role: Role; players: { id: string; isMe: boolean }[] }): Viewer => ({
  role: group.role,
  myPlayerId: group.players.find((player) => player.isMe)?.id ?? null,
});

function toView(
  match: MatchRecord,
  games: ReadonlyMap<string, MatchGame>,
  players: ReadonlyMap<string, GroupPlayer>,
  viewer: Viewer,
): MatchView {
  const participants = match.participations.map((participation) => {
    const player = players.get(participation.playerId);
    return {
      ...participation,
      name: player?.name ?? "Jugador",
      isGuest: player?.isGuest ?? true,
    };
  });
  const bySeatOrPosition =
    match.status === "FINISHED"
      ? bySeat(participants).sort((a, b) => (a.position ?? 99) - (b.position ?? 99))
      : bySeat(participants);
  return {
    id: match.id,
    status: match.status,
    mode: match.mode,
    game: games.get(match.gameId) ?? missingGame(match.gameId),
    playedAt: match.playedAt,
    startedAt: match.startedAt,
    finishedAt: match.finishedAt,
    tracksTurns: match.tracksTurns,
    tracksDice: match.tracksDice,
    diceCount: match.diceCount,
    dice: null,
    // Las partidas que empezaron antes de que existiera el turno: le toca al que arrancó.
    turnPlayerId: canPassTurn(match)
      ? (match.turnPlayerId ?? bySeatOrPosition[0]?.playerId ?? null)
      : null,
    participants: bySeatOrPosition,
    canManage: canManageMatches(viewer.role),
    canPlay: canPlayMatch(
      viewer.role,
      viewer.myPlayerId,
      participants.map((participant) => participant.playerId),
    ),
    viewerPlayerId: viewer.myPlayerId,
    finishingBy: finishingOf(match, players),
  };
}

/** Quién está cargando los resultados, con su nombre (`isMe` lo completa `getMatch`). */
function finishingOf(
  match: MatchRecord,
  players: ReadonlyMap<string, GroupPlayer>,
): MatchView["finishingBy"] {
  const playerId = finishingPlayerId(match, new Date());
  if (!playerId) return null;
  return { playerId, name: players.get(playerId)?.name ?? "Alguien", isMe: false };
}

/**
 * Por qué no se puede tocar la partida en curso (anotar una tirada, pasar el
 * turno, deshacer): ya terminó, o alguien está cargando los resultados en otro
 * celu. Null si se puede.
 */
function blockedReason(
  match: MatchRecord,
  group: { players: { id: string; name: string; isMe: boolean }[] },
): string | null {
  if (match.status !== "IN_PROGRESS") return "La partida terminó.";
  const finishing = finishingPlayerId(match, new Date());
  const me = group.players.find((player) => player.isMe);
  if (finishing && finishing !== me?.id) {
    const name = group.players.find((player) => player.id === finishing)?.name ?? "Alguien";
    return `${name} está cargando los resultados.`;
  }
  return null;
}

/** Los juegos y los jugadores de unas partidas, para armar sus vistas. */
async function viewsOf(groupId: string, matches: MatchRecord[], viewer: Viewer) {
  const [games, players] = await Promise.all([
    getGamesByIds(matches.map((match) => match.gameId)),
    listGroupPlayers(groupId),
  ]);
  const gamesById = new Map(games.map((game) => [game.id, game]));
  const playersById = new Map(players.map((player) => [player.id, player]));
  return matches.map((match) => toView(match, gamesById, playersById, viewer));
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
  const [[view], rolls] = await Promise.all([
    viewsOf(groupId, [match], viewerOf(group)),
    findRolls(matchId),
  ]);
  const me = group.players.find((player) => player.isMe);
  const finishingBy = view.finishingBy && {
    ...view.finishingBy,
    isMe: view.finishingBy.playerId === me?.id,
  };
  return { ...view, finishingBy, dice: diceOf(view, rolls) };
}

/**
 * Los dados de la partida: en curso, si los anota (aunque todavía no haya
 * tiradas); terminada, si se anotó alguna.
 */
function diceOf(
  view: MatchView,
  rolls: { id: string; total: number; playerId: string | null }[],
): MatchDice | null {
  const show = view.status === "IN_PROGRESS" ? view.tracksDice : rolls.length > 0;
  if (!show) return null;
  const last = rolls.at(-1);
  const names = new Map(view.participants.map((p) => [p.playerId, p.name]));
  return {
    summary: summarizeRolls(rolls, view.diceCount),
    last: last
      ? {
          id: last.id,
          total: last.total,
          playerName: last.playerId ? (names.get(last.playerId) ?? null) : null,
        }
      : null,
  };
}

/** Cómo vienen "Anotar los dados" y "Cuántos dados" en "¿Quién arranca?". */
export type DiceDefaults = { tracksDice: boolean; diceCount: number; gameUsesDice: boolean };

/**
 * Al comenzar, "Anotar los dados" viene prendido si el juego usa dados (BGG), y
 * con los dados de la última partida de ese juego en el grupo (la primera vez, 2).
 * Ya en curso ("Cambiar el orden"), como está la partida.
 */
export async function getDiceDefaults(groupId: string, match: MatchView): Promise<DiceDefaults> {
  const [[game], last] = await Promise.all([
    getGamesByIds([match.game.id]),
    findLastDiceCount(groupId, match.game.id),
  ]);
  const gameUsesDice = game ? await resolveUsesDice(game) : false;
  if (match.status === "IN_PROGRESS" && match.tracksDice) {
    return { tracksDice: true, diceCount: match.diceCount, gameUsesDice };
  }
  return {
    tracksDice: match.status === "IN_PROGRESS" ? false : gameUsesDice,
    diceCount: initialDiceCount(last),
    gameUsesDice,
  };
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
  return { matches: await viewsOf(groupId, open, viewerOf(group)), hasFinished, canManage };
}

/** El aviso de la partida en curso, como lo dibuja la tarjeta flotante. */
export type LiveMatchCard =
  | {
      kind: "match";
      matchId: string;
      gameName: string;
      imageUrl: string | null;
      startedAt: string | null;
      /** A quién le toca (null si la partida no lleva los turnos). */
      turnName: string | null;
      myTurn: boolean;
      players: number;
    }
  | { kind: "many"; count: number };

/**
 * El aviso de la partida en curso en las otras pestañas (boceto 1 · C de
 * `sprint-03-prueba-22`, elegido por Santi el 2026-12-22): la partida en curso
 * (con varias, la tuya) o cuántas hay. Null si no hay ninguna o no sos del grupo.
 */
export async function getLiveMatchCard(groupId: string): Promise<LiveMatchCard | null> {
  const open = await listOpenMatches(groupId);
  if (!open) return null;
  const myPlayerId = open.matches[0]?.viewerPlayerId ?? null;
  const notice = pickLiveMatch(
    open.matches.map((match) => ({
      ...match,
      participantIds: match.participants.map((participant) => participant.playerId),
    })),
    myPlayerId,
  );
  if (!notice) return null;
  if (notice.kind === "many") return notice;
  const { match } = notice;
  const turn = match.participants.find(
    (participant) => participant.playerId === match.turnPlayerId,
  );
  return {
    kind: "match",
    matchId: match.id,
    gameName: match.game.name,
    imageUrl: match.game.thumbnailUrl ?? match.game.imageUrl,
    startedAt: match.startedAt?.toISOString() ?? null,
    turnName: turn?.name ?? null,
    myTurn: turn !== undefined && turn.playerId === myPlayerId,
    players: match.participants.length,
  };
}

/**
 * El historial del grupo (HU-23): las partidas finalizadas, la más nueva primero.
 * Null si no sos del grupo.
 */
export async function listFinishedMatches(groupId: string): Promise<MatchView[] | null> {
  const group = await getMyGroup(groupId);
  if (!group) return null;
  const finished = await findFinishedMatches(groupId);
  return viewsOf(groupId, finished, viewerOf(group));
}

/** Lo que jugó un jugador: partidas, victorias y el nombre del juego de la última. */
export type PlayerRecord = { matches: number; wins: number; lastGame: string | null };

/**
 * Las partidas finalizadas de un grupo, en total y por jugador, para la
 * invitación (HU-06: "Tomi · 6 partidas · ganó 2 · última: Catan") y el aviso
 * de bienvenida. No chequea que seas miembro: quien abre el link todavía no lo
 * es. Por eso son solo números y nombres de juegos, y la pantalla la llama
 * después de validar el link.
 */
export async function countMatchesForInvitation(
  groupId: string,
): Promise<{ total: number; byPlayer: Record<string, PlayerRecord> }> {
  const [total, rows] = await Promise.all([
    countFinishedMatches(groupId),
    findFinishedParticipations(groupId),
  ]);
  const summary = summarizeByPlayer(rows);
  const games = await getGamesByIds(
    Object.values(summary).flatMap((player) => (player.lastGameId ? [player.lastGameId] : [])),
  );
  const names = new Map(games.map((game) => [game.id, game.name]));
  const byPlayer = Object.fromEntries(
    Object.entries(summary).map(([id, { matches, wins, lastGameId }]) => [
      id,
      { matches, wins, lastGame: (lastGameId && names.get(lastGameId)) || null },
    ]),
  );
  return { total, byPlayer };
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
  /** Los juegos del grupo, en su orden (HU-34). */
  games: SetupGame[];
};

/** Las opciones para armar una partida. Null si no sos del grupo. */
export async function getMatchSetupOptions(groupId: string): Promise<MatchSetupOptions | null> {
  const group = await getMyGroup(groupId);
  if (!group) return null;
  const canManage = canManageMatches(group.role);
  if (!canManage) return { canManage, players: [], games: [] };

  const [busy, games] = await Promise.all([busyPlayers(groupId), listGroupGames(groupId)]);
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
    games,
  };
}

/**
 * Lo que viene elegido en "Nueva partida" para la revancha de una partida
 * (2026-12-21): los mismos jugadores (los que se pueden elegir), juego y modo.
 */
export type RematchChoice = {
  matchId: string;
  playerIds: string[];
  gameId: string;
  mode: MatchMode;
};

/**
 * La revancha de una partida finalizada, para "Nueva partida". Null si no sos
 * administrador del grupo o si la partida no existe o no terminó.
 */
export async function getRematchChoice(
  groupId: string,
  matchId: string,
): Promise<RematchChoice | null> {
  const group = await getMyGroup(groupId);
  if (!group || !canManageMatches(group.role)) return null;
  const [match, busy] = await Promise.all([findMatch(groupId, matchId), busyPlayers(groupId)]);
  if (!match || match.status !== "FINISHED") return null;
  const choosable = new Set(group.players.map((player) => player.id).filter((id) => !busy.has(id)));
  return {
    matchId,
    playerIds: rematchPlayerIds({ ...match, participants: match.participations }, choosable),
    gameId: match.gameId,
    mode: match.mode,
  };
}

/**
 * Si el detalle de una partida muestra "Jugar la revancha": a un administrador,
 * en la última finalizada del grupo, si ninguno de sus jugadores está en otra
 * partida armada o en curso (`canOfferRematch`).
 */
export async function offersRematch(groupId: string, match: MatchView): Promise<boolean> {
  if (!match.canManage || match.status !== "FINISHED") return false;
  const [finished, open] = await Promise.all([
    findFinishedMatches(groupId),
    findOpenMatches(groupId),
  ]);
  return canOfferRematch(match, {
    canManage: match.canManage,
    latestFinishedId: finished[0]?.id ?? null,
    playersInOpenMatches: new Set(
      open.flatMap((other) => other.participations.map(({ playerId }) => playerId)),
    ),
  });
}

export type CreateMatchResult = { ok: true; matchId: string } | { ok: false; error: string };

/**
 * Arma una partida (HU-13): queda "en preparación". Para comenzarla, después se
 * acomoda la mesa (HU-14). Solo los administradores.
 */
export async function createMatch(
  groupId: string,
  input: MatchSetupInput,
  rematchOf: string | null = null,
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

    // La revancha (2026-12-21): la mesa, los colores y los turnos, como en la anterior.
    const previous = rematchOf ? await findMatch(groupId, rematchOf) : null;
    const rematch =
      previous?.status === "FINISHED"
        ? {
            seats: rematchSeats(
              { ...previous, participants: previous.participations },
              validation.value.playerIds,
            ),
            tracksTurns: previous.tracksTurns,
          }
        : null;
    const { id } = await insertMatch(
      { groupId, createdById: user.id, ...validation.value },
      rematch,
    );
    return { ok: true, matchId: id };
  } catch (error) {
    console.error("[partidas] Error al armar una partida", error);
    return { ok: false, error: SOMETHING_WENT_WRONG };
  }
}

export type TableResult = { ok: true } | { ok: false; error: string };

/**
 * "Empezar a jugar" (HU-14): guarda quién arranca, el orden de la mesa, los
 * colores y si lleva los turnos (pedido de Santi el 2026-12-18), y pasa la partida a "en curso" con la hora de inicio. Si la partida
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

    const turn = turnAfterArranging(table.seats, {
      start,
      tracksTurns: table.tracksTurns,
      current: match.tracksTurns ? match.turnPlayerId : null,
    });
    const saved = await saveTable(matchId, table.seats, {
      start,
      tracksTurns: table.tracksTurns,
      dice: table.dice,
      // Si el turno sigue siendo del mismo, no se toca (otro celular puede estar pasándolo).
      turnPlayerId: !start && turn === match.turnPlayerId ? undefined : turn,
    });
    if (!saved) {
      return { ok: false, error: "La partida cambió mientras tanto. Volvé a abrirla." };
    }
    return { ok: true };
  } catch (error) {
    console.error("[partidas] Error al acomodar la mesa", error);
    return { ok: false, error: SOMETHING_WENT_WRONG };
  }
}

export type TurnResult = { ok: true } | { ok: false; error: string };

/**
 * "Pasar turno" (pedido de Santi el 2026-12-15): le toca al siguiente de la mesa.
 * Lo tocan los que juegan y los administradores (2026-12-22). `from` es a
 * quién le tocaba según la pantalla: si otro celular ya lo pasó, no se pasa dos veces.
 */
export async function passTurn(
  groupId: string,
  matchId: string,
  from: string,
): Promise<TurnResult> {
  const [match, group] = await Promise.all([findMatch(groupId, matchId), getMyGroup(groupId)]);
  // findMatch no alcanza para saber si sos del grupo: getMyGroup sí.
  if (!match || !group) return { ok: false, error: SESSION_CLOSED };
  if (!playsIn(group, match)) return { ok: false, error: ONLY_PLAYERS };
  const blocked = blockedReason(match, group);
  if (blocked) return { ok: false, error: blocked };
  if (!canPassTurn(match)) return { ok: false, error: "Esta partida no lleva los turnos." };

  const seatOrder = seatOrderOf(match);
  const current = match.turnPlayerId ?? seatOrder[0];
  // Si el turno ya cambió en otro celular, la pantalla se actualiza y listo.
  if (current !== from) return { ok: true };
  const next = nextTurn(seatOrder, current);
  if (next) await updateTurn(matchId, match.turnPlayerId, next);
  return { ok: true };
}

const ONLY_PLAYERS = "Solo los que juegan esta partida pueden pasar el turno y anotar.";

/** Si quien toca juega en la partida o es administrador (2026-12-22). */
function playsIn(
  group: { role: Role; players: { id: string; isMe: boolean }[] },
  match: { participations: { playerId: string }[] },
): boolean {
  const { role, myPlayerId } = viewerOf(group);
  return canPlayMatch(
    role,
    myPlayerId,
    match.participations.map((participation) => participation.playerId),
  );
}

/** El orden de la mesa de una partida (los ids de los jugadores). */
function seatOrderOf(match: { participations: { playerId: string; seat: number | null }[] }) {
  return bySeat(match.participations.map((participation) => ({ ...participation, name: "" }))).map(
    (participation) => participation.playerId,
  );
}

/**
 * "Anotar tirada" (pedido de Santi el 2026-12-19): anota lo que salió en los
 * dados. Lo pueden tocar los que juegan y los administradores, como "Pasar turno".
 * - Con turnos, `from` es a quién le tocaba según la pantalla: la tirada queda a
 *   su nombre y le toca al siguiente. Si otro celular ya pasó el turno, no se
 *   anota de nuevo.
 * - Sin turnos (`from` null), no queda a nombre de nadie.
 */
export async function recordRoll(
  groupId: string,
  matchId: string,
  total: number,
  from: string | null,
): Promise<TurnResult> {
  const [match, group] = await Promise.all([findMatch(groupId, matchId), getMyGroup(groupId)]);
  if (!match || !group) return { ok: false, error: SESSION_CLOSED };
  if (!playsIn(group, match)) return { ok: false, error: ONLY_PLAYERS };
  const blocked = blockedReason(match, group);
  if (blocked) return { ok: false, error: blocked };
  if (!canRecordRoll(match)) return { ok: false, error: "Esta partida no anota los dados." };
  if (!isValidRoll(match.diceCount, total)) {
    return { ok: false, error: "Ese número no puede salir con estos dados." };
  }
  try {
    if (!canPassTurn(match)) {
      await insertRoll(matchId, { total, playerId: null }, null);
      return { ok: true };
    }
    const seatOrder = seatOrderOf(match);
    const current = match.turnPlayerId ?? seatOrder[0];
    // Si el turno ya cambió en otro celular, la pantalla se actualiza y listo.
    if (current !== from) return { ok: true };
    const next = nextTurn(seatOrder, current);
    if (next) {
      await insertRoll(
        matchId,
        { total, playerId: current },
        { from: match.turnPlayerId, to: next },
      );
    }
    return { ok: true };
  } catch (error) {
    console.error("[partidas] Error al anotar una tirada", error);
    return { ok: false, error: SOMETHING_WENT_WRONG };
  }
}

/**
 * "Deshacer" la última tirada (en "Ver cuánto salió"). Si la tirada pasó el
 * turno y después no pasó nada, el turno vuelve al que la sacó, para que la
 * anote de nuevo (domain/dice.ts, `turnAfterUndo`). `rollId` es la última según
 * la pantalla: si otro celular anotó otra mientras tanto, no se borra.
 */
export async function undoLastRoll(
  groupId: string,
  matchId: string,
  rollId: string,
): Promise<TurnResult> {
  const [match, group] = await Promise.all([findMatch(groupId, matchId), getMyGroup(groupId)]);
  if (!match || !group) return { ok: false, error: SESSION_CLOSED };
  if (!playsIn(group, match)) return { ok: false, error: ONLY_PLAYERS };
  const blocked = blockedReason(match, group);
  if (blocked) return { ok: false, error: blocked };
  try {
    const rolls = await findRolls(matchId);
    const roll = rolls.at(-1);
    if (!roll || roll.id !== rollId) {
      return { ok: false, error: "Mientras tanto anotaron otra tirada. Mirá de nuevo." };
    }
    let turn: { from: string | null; to: string } | null = null;
    if (canPassTurn(match)) {
      const seatOrder = seatOrderOf(match);
      const current = match.turnPlayerId ?? seatOrder[0] ?? null;
      const back = turnAfterUndo(seatOrder, current, roll.playerId);
      if (back && back !== current) turn = { from: match.turnPlayerId, to: back };
    }
    if (!(await deleteLastRoll(matchId, rollId, turn))) {
      return { ok: false, error: "Mientras tanto anotaron otra tirada. Mirá de nuevo." };
    }
    return { ok: true };
  } catch (error) {
    console.error("[partidas] Error al deshacer una tirada", error);
    return { ok: false, error: SOMETHING_WENT_WRONG };
  }
}

/**
 * Los puntos de tabla (domain/standing-points.ts). Si el cálculo fallara, la
 * partida se guarda igual, con las posiciones, y los puntos quedan en null: un
 * error en la tabla no puede hacer perder el resultado de una partida.
 */
function standingPointsFor(positions: number[]): number[] | null {
  try {
    const points = calculateStandingPoints(positions);
    return points.length === positions.length ? points : null;
  } catch (error) {
    console.warn("[partidas] Sin puntos de tabla:", (error as Error).message);
    return null;
  }
}

/**
 * Los puntos de tabla para mostrar antes de confirmar (bocetos: "para que nadie se
 * sorprenda con el empate"). Null si todavía no se pueden calcular.
 */
/**
 * Abrir "Finalizar": marca que estás cargando los resultados, así los otros celus
 * lo ven y no anotan nada mientras tanto (pedido de Santi el 2026-12-22). Solo
 * los administradores, en una partida en curso.
 */
export async function startFinishing(groupId: string, matchId: string): Promise<void> {
  const group = await getMyGroup(groupId);
  const me = group?.players.find((player) => player.isMe);
  if (!group || !me || !canManageMatches(group.role)) return;
  const match = await findMatch(groupId, matchId);
  if (!match || !canFinishMatch(match.status)) return;
  await markFinishing(matchId, me.id);
}

/** Salir de "Finalizar" sin finalizar: saca la marca, si sigue siendo tuya. */
export async function stopFinishing(groupId: string, matchId: string): Promise<void> {
  const group = await getMyGroup(groupId);
  const me = group?.players.find((player) => player.isMe);
  if (!group || !me) return;
  const match = await findMatch(groupId, matchId);
  if (!match) return;
  await clearFinishing(matchId, me.id);
}

export async function previewStandingPoints(positions: number[]): Promise<number[] | null> {
  if (!(await getCurrentUser())) return null;
  const valid =
    Array.isArray(positions) &&
    positions.length > 0 &&
    positions.length <= 100 &&
    positions.every((position) => Number.isInteger(position) && position >= 1);
  return valid ? standingPointsFor(positions) : null;
}

export type FinishResult = { ok: true } | { ok: false; error: string };

/**
 * "Confirmar resultado" (HU-15): guarda la posición de cada uno, el puntaje del
 * juego y los puntos de tabla, y pasa la partida a "finalizada" con la hora de fin.
 * Solo los administradores, y por ahora solo partidas competitivas (las por
 * equipos y cooperativas llegan con la HU-16 y la HU-17).
 */
export async function finishMatch(
  groupId: string,
  matchId: string,
  input: ResultInput,
): Promise<FinishResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: SESSION_CLOSED };
  const group = await getMyGroup(groupId);
  if (!group || !canManageMatches(group.role)) {
    return { ok: false, error: "Solo los administradores pueden finalizar partidas." };
  }

  try {
    const match = await findMatch(groupId, matchId);
    if (!match || !canFinishMatch(match.status)) {
      return { ok: false, error: "Esta partida no está en curso." };
    }
    if (match.mode !== "COMPETITIVE") {
      return {
        ok: false,
        error: "Finalizar partidas por equipos o cooperativas llega más adelante.",
      };
    }
    const players = await listGroupPlayers(groupId);
    const names = new Map(players.map((player) => [player.id, player.name]));
    const result = validateResult(
      match.participations.map(({ playerId }) => ({
        id: playerId,
        name: names.get(playerId) ?? "un jugador",
      })),
      input,
    );
    if (!result.ok) return result;

    const points = standingPointsFor(result.rows.map((row) => row.position));
    const rows = result.rows.map((row, index) => ({
      ...row,
      standingPoints: points?.[index] ?? null,
    }));
    if (!(await saveResult(matchId, rows))) {
      return { ok: false, error: "La partida cambió mientras tanto. Volvé a abrirla." };
    }
    return { ok: true };
  } catch (error) {
    console.error("[partidas] Error al finalizar una partida", error);
    return { ok: false, error: SOMETHING_WENT_WRONG };
  }
}

/** Lo que llega de "Partida ya jugada" (HU-20): armar, la fecha y el resultado. */
export type PlayedMatchInput = MatchSetupInput &
  ResultInput & {
    /** El día en el calendario del celular: "2026-12-19". */
    day: string;
    /** La diferencia del celular con UTC, en minutos (`getTimezoneOffset`). */
    timezoneOffset: number;
  };

/**
 * Carga una partida ya jugada (HU-20): se crea directamente finalizada, con la
 * fecha elegida y sin horas de inicio y fin. Los puntos de tabla se calculan igual
 * que al finalizar. Solo los administradores, y por ahora solo competitivas.
 *
 * Los jugadores que están en una partida en curso se pueden elegir: la regla de
 * "nadie en dos partidas a la vez" es para las que se están jugando.
 */
export async function recordPlayedMatch(
  groupId: string,
  input: PlayedMatchInput,
): Promise<CreateMatchResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: SESSION_CLOSED };
  const group = await getMyGroup(groupId);
  if (!group || !canManageMatches(group.role)) {
    return { ok: false, error: "Solo los administradores pueden cargar partidas." };
  }

  try {
    const date = parsePlayedDate(input.day, input.timezoneOffset);
    if (!date.ok) return date;

    const [game] = input.gameId ? await getGamesByIds([input.gameId]) : [];
    const setup = validateMatchSetup(input, {
      game: game ?? null,
      groupPlayers: group.players.map((player) => ({ ...player, active: true })),
      busy: new Map(),
    });
    if (!setup.ok) return setup;
    if (setup.value.mode !== "COMPETITIVE") {
      return { ok: false, error: "Cargar partidas por equipos o cooperativas llega más adelante." };
    }

    const result = validateResult(
      group.players.filter((player) => setup.value.playerIds.includes(player.id)),
      input,
    );
    if (!result.ok) return result;
    const points = standingPointsFor(result.rows.map((row) => row.position));

    const { id } = await insertPlayedMatch({
      groupId,
      createdById: user.id,
      ...setup.value,
      playedAt: date.playedAt,
      rows: result.rows.map((row, index) => ({ ...row, standingPoints: points?.[index] ?? null })),
    });
    return { ok: true, matchId: id };
  } catch (error) {
    console.error("[partidas] Error al cargar una partida ya jugada", error);
    return { ok: false, error: SOMETHING_WENT_WRONG };
  }
}

export type CancelResult = { ok: true } | { ok: false; error: string };

/**
 * Cancelar una partida (HU-18), armada sin comenzar o en curso: deja de aparecer
 * y no cuenta para la tabla ni el historial. Solo los administradores.
 */
export async function cancelMatch(groupId: string, matchId: string): Promise<CancelResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: SESSION_CLOSED };
  const group = await getMyGroup(groupId);
  if (!group || !canManageMatches(group.role)) {
    return { ok: false, error: "Solo los administradores pueden cancelar partidas." };
  }
  try {
    const match = await findMatch(groupId, matchId);
    if (!match || !canCancelMatch(match.status) || !(await markCancelled(matchId))) {
      return { ok: false, error: "Esta partida ya terminó o ya se canceló." };
    }
    return { ok: true };
  } catch (error) {
    console.error("[partidas] Error al cancelar una partida", error);
    return { ok: false, error: SOMETHING_WENT_WRONG };
  }
}

export type DeleteResult = { ok: true } | { ok: false; error: string };

/**
 * "Sí, borrar" (HU-22): la partida finalizada deja de contar para la tabla y el
 * historial, pero no se elimina: queda en "Partidas borradas", con quién la borró
 * y cuándo, y se puede recuperar. Solo los administradores.
 */
export async function deleteMatch(groupId: string, matchId: string): Promise<DeleteResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: SESSION_CLOSED };
  const group = await getMyGroup(groupId);
  if (!group || !canManageMatches(group.role)) {
    return { ok: false, error: "Solo los administradores pueden borrar partidas." };
  }
  try {
    const match = await findMatch(groupId, matchId);
    const me = group.players.find((player) => player.isMe);
    if (
      !match ||
      !canDeleteMatch(match.status) ||
      !(await markDeleted(groupId, matchId, me?.id ?? null))
    ) {
      return { ok: false, error: "Esta partida ya se borró." };
    }
    return { ok: true };
  } catch (error) {
    console.error("[partidas] Error al borrar una partida", error);
    return { ok: false, error: SOMETHING_WENT_WRONG };
  }
}

/**
 * "Recuperar" o "Deshacer" (HU-22): la partida vuelve a contar como antes, con
 * sus posiciones y sus puntos. Solo los administradores.
 */
export async function restoreMatch(groupId: string, matchId: string): Promise<DeleteResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: SESSION_CLOSED };
  const group = await getMyGroup(groupId);
  if (!group || !canManageMatches(group.role)) {
    return { ok: false, error: "Solo los administradores pueden recuperar partidas." };
  }
  try {
    if (!(await markRestored(groupId, matchId))) {
      return { ok: false, error: "Esta partida ya se recuperó." };
    }
    return { ok: true };
  } catch (error) {
    console.error("[partidas] Error al recuperar una partida", error);
    return { ok: false, error: SOMETHING_WENT_WRONG };
  }
}

/** Una partida borrada: cuándo y quién la borró (el nombre de su jugador). */
export type DeletedMatchView = MatchView & { deletedAt: Date | null; deletedBy: string | null };

/**
 * "Partidas borradas" (HU-22), la última borrada primero. Solo para los
 * administradores: null si no sos administrador del grupo.
 */
export async function listDeletedMatches(groupId: string): Promise<DeletedMatchView[] | null> {
  const group = await getMyGroup(groupId);
  if (!group || !canManageMatches(group.role)) return null;
  const deleted = await findDeletedMatches(groupId);
  const [views, players] = await Promise.all([
    viewsOf(groupId, deleted, viewerOf(group)),
    listGroupPlayers(groupId),
  ]);
  const names = new Map(players.map((player) => [player.id, player.name]));
  return views.map((view, index) => {
    const { deletedAt, deletedByPlayerId } = deleted[index];
    return {
      ...view,
      deletedAt,
      deletedBy: deletedByPlayerId ? (names.get(deletedByPlayerId) ?? null) : null,
    };
  });
}

/**
 * Cuántas partidas borradas tiene el grupo, para el link al pie de Partidas.
 * Cero si no sos administrador: los miembros no lo ven.
 */
export async function countMyDeletedMatches(groupId: string): Promise<number> {
  const group = await getMyGroup(groupId);
  if (!group || !canManageMatches(group.role)) return 0;
  return countDeletedMatches(groupId);
}
