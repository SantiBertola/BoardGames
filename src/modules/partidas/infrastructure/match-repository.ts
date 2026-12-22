import "server-only";
import { getDb } from "@/shared/db";
import type { DiceSettings } from "../domain/dice";
import type { MatchMode, MatchStatus, PieceColor, ResultRow, Seat } from "../domain/match";
import type { FinishedParticipation } from "../domain/player-summary";

/**
 * Acceso a las tablas del módulo partidas (matches y participations). Solo este
 * módulo las toca (ADR-0002): los juegos y los jugadores se piden a sus módulos.
 * Las partidas eliminadas (HU-22) no aparecen en ninguna consulta.
 */

export type MatchRecord = {
  id: string;
  groupId: string;
  gameId: string;
  mode: MatchMode;
  status: MatchStatus;
  playedAt: Date;
  startedAt: Date | null;
  finishedAt: Date | null;
  turnPlayerId: string | null;
  tracksTurns: boolean;
  tracksDice: boolean;
  diceCount: number;
  /** Quién está cargando los resultados y desde cuándo (2026-12-22). */
  finishingByPlayerId: string | null;
  finishingAt: Date | null;
  createdAt: Date;
  participations: {
    playerId: string;
    seat: number | null;
    color: PieceColor | null;
    position: number | null;
    gameScore: number | null;
    standingPoints: number | null;
  }[];
};

const matchFields = {
  id: true,
  groupId: true,
  gameId: true,
  mode: true,
  status: true,
  playedAt: true,
  startedAt: true,
  finishedAt: true,
  turnPlayerId: true,
  tracksTurns: true,
  tracksDice: true,
  diceCount: true,
  finishingByPlayerId: true,
  finishingAt: true,
  createdAt: true,
  participations: {
    select: {
      playerId: true,
      seat: true,
      color: true,
      position: true,
      gameScore: true,
      standingPoints: true,
    },
  },
} as const;

export type NewMatch = {
  groupId: string;
  gameId: string;
  mode: MatchMode;
  createdById: string;
  playerIds: string[];
};

/**
 * Una revancha (2026-12-21): la mesa y los turnos vienen de la partida anterior
 * (`rematchSeats`), en el orden de `playerIds`.
 */
export type RematchTable = {
  seats: { playerId: string; seat: number | null; color: PieceColor | null }[];
  tracksTurns: boolean;
};

/** Guarda la partida "en preparación" con sus participaciones, todo junto. */
export async function insertMatch(
  match: NewMatch,
  rematch: RematchTable | null = null,
): Promise<{ id: string }> {
  return getDb().match.create({
    data: {
      groupId: match.groupId,
      gameId: match.gameId,
      mode: match.mode,
      createdById: match.createdById,
      ...(rematch && { tracksTurns: rematch.tracksTurns }),
      participations: {
        create: rematch
          ? rematch.seats.map(({ playerId, seat, color }) => ({ playerId, seat, color }))
          : match.playerIds.map((playerId) => ({ playerId })),
      },
    },
    select: { id: true },
  });
}

/**
 * Guarda una partida ya jugada (HU-20) directamente finalizada, con su fecha, las
 * posiciones y los puntos: sin horas de inicio y fin. Todo en una sola escritura.
 */
export async function insertPlayedMatch(
  match: NewMatch & {
    playedAt: Date;
    rows: (ResultRow & { standingPoints: number | null })[];
  },
): Promise<{ id: string }> {
  return getDb().match.create({
    data: {
      groupId: match.groupId,
      gameId: match.gameId,
      mode: match.mode,
      status: "FINISHED",
      playedAt: match.playedAt,
      createdById: match.createdById,
      participations: {
        create: match.rows.map(({ playerId, position, gameScore, standingPoints }) => ({
          playerId,
          position,
          gameScore,
          standingPoints,
        })),
      },
    },
    select: { id: true },
  });
}

/** Una partida de un grupo, o null si no existe, es de otro grupo o fue eliminada. */
export async function findMatch(groupId: string, matchId: string): Promise<MatchRecord | null> {
  return getDb().match.findFirst({
    where: { id: matchId, groupId, deleted: false },
    select: matchFields,
  });
}

/**
 * Las partidas sin terminar de un grupo: primero las en curso (la más nueva
 * arriba) y después las en preparación.
 */
export async function findOpenMatches(groupId: string): Promise<MatchRecord[]> {
  const matches = await getDb().match.findMany({
    where: { groupId, deleted: false, status: { in: ["IN_PROGRESS", "SETUP"] } },
    orderBy: [{ startedAt: "desc" }, { createdAt: "desc" }],
    select: matchFields,
  });
  const inProgress = matches.filter((match) => match.status === "IN_PROGRESS");
  return [...inProgress, ...matches.filter((match) => match.status === "SETUP")];
}

/**
 * Las partidas finalizadas del grupo (el historial, HU-23), la más nueva primero.
 * Se ordenan por cuándo terminaron o, las cargadas después (HU-20), que no tienen
 * hora de fin, por su fecha. Se ordena acá y no en la base: Postgres pone primero
 * las que no tienen hora de fin, y una de 2019 quedaba arriba de todo.
 */
export async function findFinishedMatches(groupId: string): Promise<MatchRecord[]> {
  const matches = await getDb().match.findMany({
    where: { groupId, deleted: false, status: "FINISHED" },
    select: matchFields,
  });
  const when = (match: MatchRecord) => (match.finishedAt ?? match.playedAt).getTime();
  return matches.sort((a, b) => when(b) - when(a) || b.createdAt.getTime() - a.createdAt.getTime());
}

/** Si el grupo ya terminó alguna partida (para "Todavía no jugaron ninguna partida"). */
export async function hasFinishedMatches(groupId: string): Promise<boolean> {
  const match = await getDb().match.findFirst({
    where: { groupId, deleted: false, status: "FINISHED" },
    select: { id: true },
  });
  return match !== null;
}

/**
 * Quiénes están en una partida en curso del grupo, y en cuál. Un jugador es de
 * un solo grupo, así que alcanza con mirar las del grupo.
 */
export async function findPlayersInProgress(
  groupId: string,
): Promise<{ playerId: string; matchId: string; gameId: string }[]> {
  const participations = await getDb().participation.findMany({
    where: { match: { groupId, deleted: false, status: "IN_PROGRESS" } },
    select: { playerId: true, match: { select: { id: true, gameId: true } } },
  });
  return participations.map(({ playerId, match }) => ({
    playerId,
    matchId: match.id,
    gameId: match.gameId,
  }));
}

/**
 * Guarda la mesa (lugar y color de cada uno) y, si `start`, pasa la partida a
 * "en curso" con la hora de inicio. También guarda si lleva los turnos y a quién
 * le toca (`turnPlayerId` sin definir: no se toca, para no pisar un "Pasar turno"
 * que llegó mientras tanto desde otro celular). Todo en una transacción.
 *
 * Primero se borran los lugares y colores de antes: la base no deja que dos
 * jugadores compartan lugar o color ni por un instante (al intercambiar dos).
 *
 * Devuelve false si la partida ya no estaba en el estado esperado (por ejemplo,
 * otro administrador la comenzó o la canceló mientras tanto).
 */
export async function saveTable(
  matchId: string,
  seats: Seat[],
  options: {
    start: boolean;
    tracksTurns: boolean;
    turnPlayerId?: string | null;
    /** Si anota los dados y cuántos; null, no se toca. */
    dice: DiceSettings;
  },
): Promise<boolean> {
  const db = getDb();
  const turns = {
    tracksTurns: options.tracksTurns,
    turnPlayerId: options.turnPlayerId,
    ...(options.dice && {
      tracksDice: options.dice.tracksDice,
      ...(options.dice.diceCount !== null && { diceCount: options.dice.diceCount }),
    }),
  };
  return db.$transaction(async (tx) => {
    const { count } = options.start
      ? await tx.match.updateMany({
          where: { id: matchId, status: "SETUP" },
          data: { status: "IN_PROGRESS", startedAt: new Date(), ...turns },
        })
      : await tx.match.updateMany({
          where: { id: matchId, status: { in: ["SETUP", "IN_PROGRESS"] } },
          data: turns,
        });
    if (count === 0) return false;
    await tx.participation.updateMany({ where: { matchId }, data: { seat: null, color: null } });
    for (const { playerId, seat, color } of seats) {
      await tx.participation.update({
        where: { matchId_playerId: { matchId, playerId } },
        data: { seat, color },
      });
    }
    return true;
  });
}

/**
 * "Pasar turno": solo si el turno sigue siendo de `from`. Si dos celulares lo
 * tocan a la vez, el segundo no hace nada (si no, se saltearía a alguien).
 * Devuelve false si no se cambió.
 */
export async function updateTurn(
  matchId: string,
  from: string | null,
  to: string,
): Promise<boolean> {
  const { count } = await getDb().match.updateMany({
    where: { id: matchId, status: "IN_PROGRESS", tracksTurns: true, turnPlayerId: from },
    data: { turnPlayerId: to },
  });
  return count > 0;
}

/**
 * Marca que `playerId` está cargando los resultados (abrió "Finalizar"), solo en
 * una partida en curso. Si otro administrador la tenía, pasa a ser de este.
 */
export async function markFinishing(matchId: string, playerId: string): Promise<void> {
  await getDb().match.updateMany({
    where: { id: matchId, status: "IN_PROGRESS" },
    data: { finishingByPlayerId: playerId, finishingAt: new Date() },
  });
}

/** Saca la marca, si todavía es de `playerId` (salió de "Finalizar" sin finalizar). */
export async function clearFinishing(matchId: string, playerId: string): Promise<void> {
  await getDb().match.updateMany({
    where: { id: matchId, finishingByPlayerId: playerId },
    data: { finishingByPlayerId: null, finishingAt: null },
  });
}

// ─── Los dados (pedido de Santi el 2026-12-19) ────────────────────────────────

export type DiceRollRecord = {
  id: string;
  total: number;
  playerId: string | null;
  createdAt: Date;
};

/** Las tiradas anotadas de una partida, de la primera a la última. */
export async function findRolls(matchId: string): Promise<DiceRollRecord[]> {
  return getDb().diceRoll.findMany({
    where: { matchId },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    select: { id: true, total: true, playerId: true, createdAt: true },
  });
}

/**
 * Anota una tirada. Con `turn`, también pasa el turno ("Anotar tirada" con
 * turnos), todo junto: solo si el turno sigue siendo de `turn.from`. Si dos
 * celulares la anotan a la vez, el segundo no hace nada (si no, quedaría dos
 * veces y se saltearía a alguien). Devuelve false si no se anotó.
 */
export async function insertRoll(
  matchId: string,
  roll: { total: number; playerId: string | null },
  turn: { from: string | null; to: string } | null,
): Promise<boolean> {
  return getDb().$transaction(async (tx) => {
    const where = { id: matchId, status: "IN_PROGRESS" as const, tracksDice: true };
    const ok = turn
      ? (
          await tx.match.updateMany({
            where: { ...where, tracksTurns: true, turnPlayerId: turn.from },
            data: { turnPlayerId: turn.to },
          })
        ).count > 0
      : (await tx.match.count({ where })) > 0;
    if (!ok) return false;
    await tx.diceRoll.create({ data: { matchId, ...roll } });
    return true;
  });
}

/**
 * "Deshacer" la última tirada: solo si `rollId` sigue siendo la última (si otro
 * celular anotó otra mientras tanto, no se borra la que no se veía). Con `turn`,
 * además devuelve el turno, si sigue en `turn.from`. Devuelve false si no se borró.
 */
export async function deleteLastRoll(
  matchId: string,
  rollId: string,
  turn: { from: string | null; to: string } | null,
): Promise<boolean> {
  return getDb().$transaction(async (tx) => {
    const last = await tx.diceRoll.findFirst({
      where: { matchId },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: { id: true },
    });
    if (last?.id !== rollId) return false;
    const { count } = await tx.diceRoll.deleteMany({
      where: { id: rollId, match: { status: "IN_PROGRESS" } },
    });
    if (count === 0) return false;
    if (turn) {
      await tx.match.updateMany({
        where: { id: matchId, status: "IN_PROGRESS", tracksTurns: true, turnPlayerId: turn.from },
        data: { turnPlayerId: turn.to },
      });
    }
    return true;
  });
}

/**
 * Cuántos dados se tiraron en la última partida de ese juego en el grupo que
 * anotó los dados (para "Cuántos dados"). Null si no hay ninguna.
 */
export async function findLastDiceCount(groupId: string, gameId: string): Promise<number | null> {
  const last = await getDb().match.findFirst({
    where: {
      groupId,
      gameId,
      deleted: false,
      tracksDice: true,
      status: { in: ["IN_PROGRESS", "FINISHED"] },
    },
    orderBy: [{ startedAt: "desc" }, { createdAt: "desc" }],
    select: { diceCount: true },
  });
  return last?.diceCount ?? null;
}

/**
 * Guarda el resultado y pasa la partida a "finalizada" con la hora de fin, todo
 * en una transacción. Devuelve false si la partida ya no estaba en curso (por
 * ejemplo, otro administrador la finalizó un segundo antes).
 */
export async function saveResult(
  matchId: string,
  rows: (ResultRow & { standingPoints: number | null })[],
): Promise<boolean> {
  return getDb().$transaction(async (tx) => {
    const { count } = await tx.match.updateMany({
      where: { id: matchId, status: "IN_PROGRESS" },
      data: {
        status: "FINISHED",
        finishedAt: new Date(),
        turnPlayerId: null,
        finishingByPlayerId: null,
        finishingAt: null,
      },
    });
    if (count === 0) return false;
    for (const { playerId, position, gameScore, standingPoints } of rows) {
      await tx.participation.update({
        where: { matchId_playerId: { matchId, playerId } },
        data: { position, gameScore, standingPoints },
      });
    }
    return true;
  });
}

/**
 * Cancela una partida (HU-18): solo si sigue sin comenzar o en curso. Devuelve
 * false si ya no estaba (por ejemplo, otro administrador la finalizó antes).
 */
export async function markCancelled(matchId: string): Promise<boolean> {
  const { count } = await getDb().match.updateMany({
    where: { id: matchId, status: { in: ["SETUP", "IN_PROGRESS"] } },
    data: { status: "CANCELLED", turnPlayerId: null },
  });
  return count > 0;
}

/** Cuántas partidas finalizadas tiene el grupo ("5 jugadores · 12 partidas", HU-06). */
export async function countFinishedMatches(groupId: string): Promise<number> {
  return getDb().match.count({ where: { groupId, deleted: false, status: "FINISHED" } });
}

/** Todas las participaciones en partidas finalizadas del grupo, con el juego y la fecha. */
export async function findFinishedParticipations(
  groupId: string,
): Promise<FinishedParticipation[]> {
  const rows = await getDb().participation.findMany({
    where: { match: { groupId, deleted: false, status: "FINISHED" } },
    select: { playerId: true, position: true, match: { select: { gameId: true, playedAt: true } } },
  });
  return rows.map(({ playerId, position, match }) => ({ playerId, position, ...match }));
}

/**
 * Borra una partida (HU-22): la marca como eliminada, con quién y cuándo. Solo
 * si sigue finalizada y sin borrar; devuelve false si no (por ejemplo, otro
 * administrador la borró un segundo antes).
 */
export async function markDeleted(
  groupId: string,
  matchId: string,
  byPlayerId: string | null,
): Promise<boolean> {
  const { count } = await getDb().match.updateMany({
    where: { id: matchId, groupId, status: "FINISHED", deleted: false },
    data: { deleted: true, deletedAt: new Date(), deletedByPlayerId: byPlayerId },
  });
  return count > 0;
}

/** Recupera una partida borrada (HU-22): vuelve a contar como antes. */
export async function markRestored(groupId: string, matchId: string): Promise<boolean> {
  const { count } = await getDb().match.updateMany({
    where: { id: matchId, groupId, deleted: true },
    data: { deleted: false, deletedAt: null, deletedByPlayerId: null },
  });
  return count > 0;
}

export type DeletedMatchRecord = MatchRecord & {
  deletedAt: Date | null;
  deletedByPlayerId: string | null;
};

/** Las partidas borradas del grupo ("Partidas borradas", HU-22), la última borrada primero. */
export async function findDeletedMatches(groupId: string): Promise<DeletedMatchRecord[]> {
  return getDb().match.findMany({
    where: { groupId, deleted: true, status: "FINISHED" },
    orderBy: [{ deletedAt: "desc" }, { createdAt: "desc" }],
    select: { ...matchFields, deletedAt: true, deletedByPlayerId: true },
  });
}

/** Cuántas partidas borradas tiene el grupo (el link "Partidas borradas · 1"). */
export async function countDeletedMatches(groupId: string): Promise<number> {
  return getDb().match.count({ where: { groupId, deleted: true, status: "FINISHED" } });
}
