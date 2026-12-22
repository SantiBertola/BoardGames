/**
 * Reglas para armar y comenzar una partida (HU-13 y HU-14).
 *
 * TypeScript puro, como el dominio de grupos: sin base de datos, sin Next ni React.
 * Se testea en match.test.ts. Ver docs/02-modelo-de-dominio.md, "Partida" y
 * "Participación".
 */

import { type DiceSettings, parseDiceSettings } from "./dice";

/** Cómo se juega una partida esa vez (docs/03-acuerdos-de-trabajo.md, glosario). */
export type MatchMode = "COMPETITIVE" | "TEAMS" | "COOPERATIVE";
export const MATCH_MODES: readonly MatchMode[] = ["COMPETITIVE", "TEAMS", "COOPERATIVE"];

export type MatchStatus = "SETUP" | "IN_PROGRESS" | "FINISHED" | "CANCELLED";

/** El rol de un usuario en el grupo. Es el mismo de `@/modules/grupos`. */
export type Role = "ADMIN" | "MEMBER";

/**
 * Si un rol puede armar, comenzar, finalizar y cancelar partidas: solo los
 * administradores (docs/02-modelo-de-dominio.md).
 */
export function canManageMatches(role: Role): boolean {
  return role === "ADMIN";
}

// ─── Colores de las fichas (HU-14) ────────────────────────────────────────────

export type PieceColor =
  "RED" | "BLUE" | "WHITE" | "ORANGE" | "GREEN" | "YELLOW" | "BLACK" | "PURPLE";

/**
 * Los ocho colores de las fichas de casi todos los juegos (Catan, Carcassonne,
 * Ticket to Ride), en el orden de los bocetos. `hex` es para dibujarlos.
 */
export const PIECE_COLORS: readonly { value: PieceColor; label: string; hex: string }[] = [
  { value: "RED", label: "Rojo", hex: "#C8312B" },
  { value: "BLUE", label: "Azul", hex: "#2F6DB5" },
  { value: "WHITE", label: "Blanco", hex: "#F4F1EA" },
  { value: "ORANGE", label: "Naranja", hex: "#E8812F" },
  { value: "GREEN", label: "Verde", hex: "#3E8E4E" },
  { value: "YELLOW", label: "Amarillo", hex: "#F2C230" },
  { value: "BLACK", label: "Negro", hex: "#22252B" },
  { value: "PURPLE", label: "Violeta", hex: "#7A4DB0" },
];

function isPieceColor(value: string): value is PieceColor {
  return PIECE_COLORS.some((color) => color.value === value);
}

// ─── Cantidad de jugadores (HU-13) ────────────────────────────────────────────

/** Lo que importa de un juego para armar una partida. BGG puede no saber el mínimo o el máximo. */
export type GameLimits = {
  name: string;
  minPlayers: number | null;
  maxPlayers: number | null;
};

/** Si esa cantidad de jugadores entra en el juego. Sin datos de BGG, cualquier cantidad desde 1. */
export function fitsPlayerCount(game: GameLimits, count: number): boolean {
  const min = Math.max(game.minPlayers ?? 1, 1);
  if (count < min) return false;
  return game.maxPlayers === null || count <= game.maxPlayers;
}

/**
 * El error cuando la cantidad no entra, con cuántos jugadores permite el juego
 * (criterio 3 de la HU-13): "Catan se juega de 3 a 4 jugadores, y eligieron 5."
 */
export function playerCountError(game: GameLimits, count: number): string {
  const { name, minPlayers: min, maxPlayers: max } = game;
  const allowed =
    min !== null && max !== null
      ? min === max
        ? `con ${min} ${min === 1 ? "jugador" : "jugadores"}`
        : `de ${min} a ${max} jugadores`
      : min !== null
        ? `con ${min} jugadores o más`
        : `con hasta ${max} ${max === 1 ? "jugador" : "jugadores"}`;
  return `${name} se juega ${allowed}, y eligieron ${count}.`;
}

// ─── Nadie en dos partidas en curso ───────────────────────────────────────────

/**
 * El aviso de un jugador que ya está en otra partida en curso (HU-13, decidido
 * por Santi el 2026-12-14): se puede tener más de una en curso, pero sin
 * jugadores repetidos.
 */
export function busyPlayerMessage(playerName: string, gameName: string): string {
  return `${playerName} ya está jugando ${gameName}. Finalizala o cancelala antes.`;
}

/** En qué juego está cada jugador que tiene una partida en curso (por el id del jugador). */
export type BusyPlayers = ReadonlyMap<string, { matchId: string; gameName: string }>;

/**
 * El aviso del primero de esos jugadores que ya está jugando otra partida, o null
 * si están todos libres. `ownMatchId` es la partida que se está comenzando: no
 * cuenta contra sí misma.
 */
export function findBusyPlayer(
  players: readonly { id: string; name: string }[],
  busy: BusyPlayers,
  ownMatchId?: string,
): string | null {
  for (const player of players) {
    const other = busy.get(player.id);
    if (other && other.matchId !== ownMatchId)
      return busyPlayerMessage(player.name, other.gameName);
  }
  return null;
}

// ─── Armar una partida (HU-13) ────────────────────────────────────────────────

/** Lo que llega del formulario de "Nueva partida", tal cual. */
export type MatchSetupInput = { gameId: string; mode: string; playerIds: readonly string[] };

export type MatchSetup = { gameId: string; mode: MatchMode; playerIds: string[] };

export type MatchSetupContext = {
  /** El juego elegido, o null si no existe. */
  game: GameLimits | null;
  /** Todos los jugadores del grupo, también los desactivados. */
  groupPlayers: readonly { id: string; name: string; active: boolean }[];
  busy: BusyPlayers;
};

export type MatchSetupValidation = { ok: true; value: MatchSetup } | { ok: false; error: string };

/**
 * Valida una partida antes de guardarla, en el orden en que se ve la pantalla:
 * primero quiénes juegan, después el juego, la cantidad y el modo.
 */
export function validateMatchSetup(
  input: MatchSetupInput,
  context: MatchSetupContext,
): MatchSetupValidation {
  const playerIds = [...new Set(input.playerIds)];
  if (playerIds.length === 0) return { ok: false, error: "Elegí quiénes juegan." };

  const byId = new Map(context.groupPlayers.map((player) => [player.id, player]));
  const players = playerIds.map((id) => byId.get(id));
  if (players.some((player) => !player?.active)) {
    return { ok: false, error: "Solo pueden jugar los jugadores activos del grupo." };
  }

  const busy = findBusyPlayer(players as { id: string; name: string }[], context.busy);
  if (busy) return { ok: false, error: busy };

  if (!input.gameId || !context.game) return { ok: false, error: "Elegí a qué juegan." };
  if (!fitsPlayerCount(context.game, playerIds.length)) {
    return { ok: false, error: playerCountError(context.game, playerIds.length) };
  }

  if (!MATCH_MODES.includes(input.mode as MatchMode)) {
    return { ok: false, error: "Elegí cómo la juegan." };
  }

  return { ok: true, value: { gameId: input.gameId, mode: input.mode as MatchMode, playerIds } };
}

// ─── Comenzar: la mesa (HU-14) ────────────────────────────────────────────────

/** Si una partida se puede comenzar: solo desde "en preparación". */
export function canStartMatch(status: MatchStatus): boolean {
  return status === "SETUP";
}

/**
 * Si se puede acomodar la mesa: al comenzar, y también ya en curso, para
 * cambiar el orden desde el menú (criterio 4 de la HU-14).
 */
export function canArrangeTable(status: MatchStatus): boolean {
  return status === "SETUP" || status === "IN_PROGRESS";
}

/**
 * Lo que llega de "¿Quién arranca?": los jugadores en el orden de la mesa, el
 * color de cada uno, si la partida lleva los turnos ("on" u "off") y si anota los
 * dados, con cuántos (pedido de Santi el 2026-12-19).
 */
export type TableInput = {
  order: readonly string[];
  colors: Readonly<Record<string, string | null | undefined>>;
  tracksTurns?: string | null;
  tracksDice?: string | null;
  diceCount?: string | null;
};

export type Seat = { playerId: string; seat: number; color: PieceColor | null };

export type TableValidation =
  | { ok: true; seats: Seat[]; tracksTurns: boolean; dice: DiceSettings }
  | { ok: false; error: string };

/**
 * Valida la mesa y le da a cada jugador su lugar: 1 es el que arranca, y así en
 * el orden en que juegan. El color es opcional, pero no se repite.
 */
export function arrangeTable(
  participantIds: readonly string[],
  input: TableInput,
): TableValidation {
  const order = input.order;
  const samePlayers =
    order.length === participantIds.length &&
    new Set(order).size === order.length &&
    order.every((id) => participantIds.includes(id));
  if (!samePlayers) {
    return {
      ok: false,
      error: "La mesa no coincide con los jugadores de la partida. Volvé a abrirla.",
    };
  }

  const tracksTurns = parseTracksTurns(input.tracksTurns);
  if (tracksTurns === null) return { ok: false, error: "No entendimos si llevan los turnos." };
  const dice = parseDiceSettings(input.tracksDice, input.diceCount);
  if (!dice.ok) return dice;

  const seats: Seat[] = [];
  const taken = new Set<PieceColor>();
  for (const [index, playerId] of order.entries()) {
    const raw = input.colors[playerId];
    let color: PieceColor | null = null;
    if (raw) {
      if (!isPieceColor(raw)) return { ok: false, error: "Ese color no existe." };
      if (taken.has(raw)) return { ok: false, error: "Cada color puede tenerlo un solo jugador." };
      taken.add(raw);
      color = raw;
    }
    seats.push({ playerId, seat: index + 1, color });
  }
  return { ok: true, seats, tracksTurns, dice: dice.value };
}

/**
 * "Llevar los turnos" (pedido de Santi el 2026-12-18): "on" u "off". Si no llega
 * (una pantalla abierta desde antes de que existiera el interruptor), los lleva,
 * como siempre. Cualquier otra cosa es un error (null).
 */
export function parseTracksTurns(raw: string | null | undefined): boolean | null {
  if (raw === undefined || raw === null || raw === "" || raw === "on") return true;
  if (raw === "off") return false;
  return null;
}

/**
 * Los jugadores en el orden de la mesa: primero los que tienen lugar (1, 2, 3…)
 * y después, por nombre, los que todavía no (una partida en preparación).
 */
export function bySeat<T extends { seat: number | null; name: string }>(
  players: readonly T[],
): T[] {
  return [...players].sort((a, b) => {
    if (a.seat !== null && b.seat !== null) return a.seat - b.seat;
    if (a.seat !== null) return -1;
    if (b.seat !== null) return 1;
    return a.name.localeCompare(b.name, "es");
  });
}

// ─── El turno (pedido de Santi el 2026-12-15) ─────────────────────────────────

/**
 * A quién le toca después: el siguiente en el orden de la mesa, y después del
 * último, de nuevo el primero. Si no hay turno todavía (o el jugador ya no está
 * en la mesa), le toca al que arranca.
 */
export function nextTurn(seatOrder: readonly string[], current: string | null): string | null {
  if (seatOrder.length === 0) return null;
  const index = current === null ? -1 : seatOrder.indexOf(current);
  if (index === -1) return seatOrder[0];
  return seatOrder[(index + 1) % seatOrder.length];
}

/**
 * A quién le toca después de guardar la mesa en "¿Quién arranca?":
 * - sin turnos, a nadie;
 * - al comenzar, o si antes no se llevaban (o es una partida de antes del turno),
 *   al que arranca;
 * - si ya se llevaban, al mismo de antes (cambiar el orden no cambia el turno).
 */
export function turnAfterArranging(
  seats: readonly Seat[],
  options: { start: boolean; tracksTurns: boolean; current: string | null },
): string | null {
  if (!options.tracksTurns) return null;
  const first = seats.find((seat) => seat.seat === 1)?.playerId ?? null;
  if (options.start || options.current === null) return first;
  return seats.some((seat) => seat.playerId === options.current) ? options.current : first;
}

/**
 * Quién puede llevar una partida en curso: pasar el turno, anotar tiradas y
 * deshacerlas (decidido por Santi el 2026-12-22, `docs/bocetos/sprint-03-prueba-22.md`).
 * Los que juegan en ella y los administradores, aunque no jueguen (así una mesa en
 * la que nadie tiene cuenta igual se puede llevar, como con "Finalizar"). Los demás
 * miembros solo la miran.
 */
export function canPlayMatch(
  role: Role,
  myPlayerId: string | null,
  participantIds: readonly string[],
): boolean {
  if (canManageMatches(role)) return true;
  return myPlayerId !== null && participantIds.includes(myPlayerId);
}

/** Lo que muestra el aviso de la partida en curso en las otras pestañas. */
export type LiveMatchNotice<M> = { kind: "match"; match: M } | { kind: "many"; count: number };

/**
 * El aviso de la partida en curso (boceto 1 · C de `sprint-03-prueba-22`): con
 * una en curso, esa; con varias, la tuya (en la que jugás); si no jugás en
 * ninguna, "N partidas en curso". Sin partidas en curso, nada.
 */
export function pickLiveMatch<M extends { status: MatchStatus; participantIds: readonly string[] }>(
  matches: readonly M[],
  myPlayerId: string | null,
): LiveMatchNotice<M> | null {
  const live = matches.filter((match) => match.status === "IN_PROGRESS");
  if (live.length === 0) return null;
  if (live.length === 1) return { kind: "match", match: live[0] };
  const mine = myPlayerId ? live.find((match) => match.participantIds.includes(myPlayerId)) : null;
  return mine ? { kind: "match", match: mine } : { kind: "many", count: live.length };
}

/** "Pasar turno": solo en una partida en curso que lleva los turnos. */
export function canPassTurn(match: { status: MatchStatus; tracksTurns: boolean }): boolean {
  return match.status === "IN_PROGRESS" && match.tracksTurns;
}

// ─── Finalizar una partida competitiva (HU-15) ────────────────────────────────

/** Si una partida se puede finalizar: solo una en curso. */
export function canFinishMatch(status: MatchStatus): boolean {
  return status === "IN_PROGRESS";
}

/**
 * Cuánto dura la marca de "cargando los resultados" si quien la puso no vuelve
 * (por ejemplo, se le cerró el celu en "Finalizar"): después ya no cuenta.
 */
export const FINISHING_MINUTES = 10;

/**
 * Quién está cargando los resultados de una partida en curso, o null (pedido de
 * Santi el 2026-12-22). Abrir "Finalizar" pone la marca; salir de ahí o finalizar
 * la saca. Mientras cuenta, los otros celus ven "Santi está cargando los
 * resultados…" y no pueden anotar tiradas ni pasar el turno.
 */
export function finishingPlayerId(
  match: { status: MatchStatus; finishingByPlayerId: string | null; finishingAt: Date | null },
  now: Date,
): string | null {
  if (match.status !== "IN_PROGRESS" || !match.finishingByPlayerId || !match.finishingAt) {
    return null;
  }
  const minutes = (now.getTime() - match.finishingAt.getTime()) / 60_000;
  return minutes < FINISHING_MINUTES ? match.finishingByPlayerId : null;
}

/**
 * Las posiciones a partir del orden en que terminaron: el primero es 1.º, y cada
 * uno es el siguiente puesto, salvo que esté empatado con el de arriba (comparten
 * la posición y se saltean las siguientes). Con Tomi empatado con Santi:
 * [Santi, Tomi, Juli, Fede] → [1, 1, 3, 4].
 */
export function positionsFromOrder(
  order: readonly string[],
  tiedWithPrevious: ReadonlySet<string>,
): number[] {
  const positions: number[] = [];
  order.forEach((playerId, index) => {
    const tied = index > 0 && tiedWithPrevious.has(playerId);
    positions.push(tied ? positions[index - 1] : index + 1);
  });
  return positions;
}

/** Lo que llega de la pantalla de finalizar, tal cual. */
export type ResultInput = {
  /** Los jugadores en el orden en que terminaron. */
  order: readonly string[];
  /** Los que empataron con el de arriba. */
  tiedWithPrevious: readonly string[];
  /** El puntaje del juego de cada uno, como lo escribieron (vacío si no lo cargaron). */
  scores: Readonly<Record<string, string | undefined>>;
};

export type ResultRow = { playerId: string; position: number; gameScore: number | null };

export type ResultValidation = { ok: true; rows: ResultRow[] } | { ok: false; error: string };

/** El puntaje del juego: un número entero, como los puntos de victoria. */
const MAX_GAME_SCORE = 100_000;

/**
 * Valida el resultado: tienen que estar todos los que jugaron, una vez cada uno,
 * y el puntaje del juego (opcional) tiene que ser un número entero.
 */
export function validateResult(
  participants: readonly { id: string; name: string }[],
  input: ResultInput,
): ResultValidation {
  const ids = participants.map((participant) => participant.id);
  const { order } = input;
  const complete =
    order.length === ids.length &&
    new Set(order).size === order.length &&
    order.every((id) => ids.includes(id));
  if (!complete) {
    return { ok: false, error: "Falta cargar en qué posición terminó cada uno." };
  }

  const positions = positionsFromOrder(order, new Set(input.tiedWithPrevious));
  const rows: ResultRow[] = [];
  for (const [index, playerId] of order.entries()) {
    const raw = (input.scores[playerId] ?? "").trim();
    let gameScore: number | null = null;
    if (raw !== "") {
      const value = Number(raw);
      if (!Number.isInteger(value) || Math.abs(value) > MAX_GAME_SCORE) {
        const name = participants.find((participant) => participant.id === playerId)?.name;
        return { ok: false, error: `El puntaje de ${name} tiene que ser un número entero.` };
      }
      gameScore = value;
    }
    rows.push({ playerId, position: positions[index], gameScore });
  }
  return { ok: true, rows };
}

// ─── Cancelar una partida (HU-18) ─────────────────────────────────────────────

/**
 * Si una partida se puede cancelar: una armada sin comenzar o una en curso. Una
 * cancelada no cuenta para nada y no aparece en ningún lado (ni en el historial).
 */
export function canCancelMatch(status: MatchStatus): boolean {
  return status === "SETUP" || status === "IN_PROGRESS";
}

// ─── Borrar y recuperar (HU-22) ───────────────────────────────────────────────

/**
 * Se borran las partidas finalizadas: las que se están armando o jugando se
 * cancelan (HU-18). Borrar no la elimina: deja de contar y se puede recuperar.
 */
export function canDeleteMatch(status: MatchStatus): boolean {
  return status === "FINISHED";
}

// ─── Cargar una partida ya jugada (HU-20) ─────────────────────────────────────

/**
 * La fecha de una partida ya jugada: llega del celular como "2026-12-19" (el día
 * en su calendario) y con su diferencia con UTC en minutos (`getTimezoneOffset`:
 * 180 en Argentina). La hora no importa (decidido por Santi el 2026-12-16): se
 * guarda el mediodía de ese día en la zona del celular, así se ve en el mismo día
 * aunque quien mira esté unas horas corrido.
 *
 * No puede ser después de hoy (hoy, en el celular de quien la carga). Hacia atrás
 * no hay límite, para poder cargar las de antes de la app; solo se descartan las
 * fechas absurdas, antes de 1900.
 */
export type PlayedDateValidation = { ok: true; playedAt: Date } | { ok: false; error: string };

const DAY_TEXT = /^(\d{4})-(\d{2})-(\d{2})$/;
/** Las zonas horarias van de UTC-12 a UTC+14. */
const MAX_OFFSET_MINUTES = 14 * 60;

export function parsePlayedDate(
  day: string,
  timezoneOffset: number,
  now: Date = new Date(),
): PlayedDateValidation {
  const match = DAY_TEXT.exec(day.trim());
  if (!match) return { ok: false, error: "Elegí cuándo la jugaron." };
  const [year, month, date] = match.slice(1).map(Number);
  const utcMidnight = Date.UTC(year, month - 1, date);
  const real = new Date(utcMidnight);
  const exists =
    real.getUTCFullYear() === year &&
    real.getUTCMonth() === month - 1 &&
    real.getUTCDate() === date;
  if (!exists || year < 1900) return { ok: false, error: "Esa fecha no existe." };

  const offset =
    Number.isInteger(timezoneOffset) && Math.abs(timezoneOffset) <= MAX_OFFSET_MINUTES
      ? timezoneOffset
      : 0;
  // Hoy, en el calendario del celular.
  const today = new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10);
  if (day.trim() > today) return { ok: false, error: "La fecha no puede ser después de hoy." };

  return { ok: true, playedAt: new Date(utcMidnight + 12 * 3_600_000 + offset * 60_000) };
}
