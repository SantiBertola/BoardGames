import { describe, expect, it } from "vitest";
import {
  FINISHING_MINUTES,
  finishingPlayerId,
  parsePlayedDate,
  type BusyPlayers,
  type GameLimits,
  arrangeTable,
  busyPlayerMessage,
  bySeat,
  canArrangeTable,
  canCancelMatch,
  canDeleteMatch,
  canFinishMatch,
  canManageMatches,
  canStartMatch,
  findBusyPlayer,
  fitsPlayerCount,
  nextTurn,
  turnAfterArranging,
  canPassTurn,
  canPlayMatch,
  pickLiveMatch,
  playerCountError,
  positionsFromOrder,
  validateMatchSetup,
  validateResult,
} from "./match";

const catan: GameLimits = { name: "Catan", minPlayers: 3, maxPlayers: 4 };

const groupPlayers = [
  { id: "santi", name: "Santi", active: true },
  { id: "tomi", name: "Tomi", active: true },
  { id: "juli", name: "Juli", active: true },
  { id: "fede", name: "Fede", active: true },
  { id: "lu", name: "Lu", active: true },
  { id: "caro", name: "Caro", active: false },
];

const nobodyBusy: BusyPlayers = new Map();

describe("canManageMatches", () => {
  it("solo los administradores arman y comienzan partidas", () => {
    expect(canManageMatches("ADMIN")).toBe(true);
    expect(canManageMatches("MEMBER")).toBe(false);
  });
});

describe("fitsPlayerCount", () => {
  it("acepta desde el mínimo hasta el máximo del juego", () => {
    expect(fitsPlayerCount(catan, 2)).toBe(false);
    expect(fitsPlayerCount(catan, 3)).toBe(true);
    expect(fitsPlayerCount(catan, 4)).toBe(true);
    expect(fitsPlayerCount(catan, 5)).toBe(false);
  });

  it("si BGG no dice el máximo, no hay tope; si no dice el mínimo, desde 1", () => {
    expect(fitsPlayerCount({ name: "X", minPlayers: 2, maxPlayers: null }, 12)).toBe(true);
    expect(fitsPlayerCount({ name: "X", minPlayers: null, maxPlayers: null }, 1)).toBe(true);
    expect(fitsPlayerCount({ name: "X", minPlayers: null, maxPlayers: null }, 0)).toBe(false);
  });
});

describe("playerCountError", () => {
  it("dice cuántos jugadores permite el juego y cuántos eligieron", () => {
    expect(playerCountError(catan, 5)).toBe("Catan se juega de 3 a 4 jugadores, y eligieron 5.");
  });

  it("cuando el mínimo y el máximo son iguales, o falta uno de los dos", () => {
    expect(playerCountError({ name: "Ajedrez", minPlayers: 2, maxPlayers: 2 }, 3)).toBe(
      "Ajedrez se juega con 2 jugadores, y eligieron 3.",
    );
    expect(playerCountError({ name: "X", minPlayers: 3, maxPlayers: null }, 2)).toBe(
      "X se juega con 3 jugadores o más, y eligieron 2.",
    );
    expect(playerCountError({ name: "X", minPlayers: null, maxPlayers: 4 }, 5)).toBe(
      "X se juega con hasta 4 jugadores, y eligieron 5.",
    );
  });
});

describe("validateMatchSetup", () => {
  const input = { gameId: "catan", mode: "COMPETITIVE", playerIds: ["santi", "tomi", "juli"] };
  const context = { game: catan, groupPlayers, busy: nobodyBusy };

  it("una partida bien armada pasa, sin jugadores repetidos", () => {
    const result = validateMatchSetup(
      { ...input, playerIds: ["santi", "tomi", "juli", "tomi"] },
      context,
    );
    expect(result).toEqual({
      ok: true,
      value: { gameId: "catan", mode: "COMPETITIVE", playerIds: ["santi", "tomi", "juli"] },
    });
  });

  it("sin jugadores, sin juego o sin modo, pide elegirlos", () => {
    expect(validateMatchSetup({ ...input, playerIds: [] }, context)).toEqual({
      ok: false,
      error: "Elegí quiénes juegan.",
    });
    expect(validateMatchSetup({ ...input, gameId: "" }, { ...context, game: null })).toEqual({
      ok: false,
      error: "Elegí a qué juegan.",
    });
    expect(validateMatchSetup({ ...input, mode: "TODOS" }, context)).toEqual({
      ok: false,
      error: "Elegí cómo la juegan.",
    });
  });

  it("solo pueden jugar los jugadores activos del grupo", () => {
    const error = { ok: false, error: "Solo pueden jugar los jugadores activos del grupo." };
    expect(validateMatchSetup({ ...input, playerIds: ["santi", "tomi", "caro"] }, context)).toEqual(
      error,
    );
    expect(
      validateMatchSetup({ ...input, playerIds: ["santi", "tomi", "de-otro-grupo"] }, context),
    ).toEqual(error);
  });

  it("la cantidad tiene que entrar en el juego", () => {
    expect(validateMatchSetup({ ...input, playerIds: ["santi", "tomi"] }, context)).toEqual({
      ok: false,
      error: "Catan se juega de 3 a 4 jugadores, y eligieron 2.",
    });
  });

  it("nadie puede estar en dos partidas en curso", () => {
    const busy: BusyPlayers = new Map([["tomi", { matchId: "otra", gameName: "Harmonies" }]]);
    expect(validateMatchSetup(input, { ...context, busy })).toEqual({
      ok: false,
      error: "Tomi ya está jugando Harmonies. Finalizala o cancelala antes.",
    });
  });

  it("el modo puede no ser la categoría del juego (por ejemplo, Catan cooperativo)", () => {
    expect(validateMatchSetup({ ...input, mode: "COOPERATIVE" }, context).ok).toBe(true);
  });
});

describe("busyPlayerMessage", () => {
  it("es el aviso de los bocetos", () => {
    expect(busyPlayerMessage("Lu", "Harmonies")).toBe(
      "Lu ya está jugando Harmonies. Finalizala o cancelala antes.",
    );
  });
});

describe("findBusyPlayer", () => {
  const busy: BusyPlayers = new Map([["tomi", { matchId: "catan", gameName: "Catan" }]]);
  const players = [
    { id: "juli", name: "Juli" },
    { id: "tomi", name: "Tomi" },
  ];

  it("avisa del primero que ya está en otra partida en curso", () => {
    expect(findBusyPlayer(players, busy)).toBe(
      "Tomi ya está jugando Catan. Finalizala o cancelala antes.",
    );
  });

  it("al comenzar, la propia partida no cuenta", () => {
    expect(findBusyPlayer(players, busy, "catan")).toBeNull();
  });
});

describe("canStartMatch y canArrangeTable", () => {
  it("se comienza solo una partida en preparación", () => {
    expect(canStartMatch("SETUP")).toBe(true);
    expect(canStartMatch("IN_PROGRESS")).toBe(false);
    expect(canStartMatch("FINISHED")).toBe(false);
  });

  it("la mesa se acomoda al comenzar y también en curso, pero no después", () => {
    expect(canArrangeTable("SETUP")).toBe(true);
    expect(canArrangeTable("IN_PROGRESS")).toBe(true);
    expect(canArrangeTable("FINISHED")).toBe(false);
    expect(canArrangeTable("CANCELLED")).toBe(false);
  });
});

describe("arrangeTable", () => {
  const participants = ["santi", "tomi", "juli"];

  it("le da a cada uno su lugar, empezando por el que arranca, con su color (opcional)", () => {
    const result = arrangeTable(participants, {
      order: ["tomi", "juli", "santi"],
      colors: { tomi: "RED", juli: "", santi: "ORANGE" },
    });
    expect(result).toEqual({
      ok: true,
      seats: [
        { playerId: "tomi", seat: 1, color: "RED" },
        { playerId: "juli", seat: 2, color: null },
        { playerId: "santi", seat: 3, color: "ORANGE" },
      ],
      tracksTurns: true,
      dice: null,
    });
  });

  it("guarda si anota los dados y cuántos (2026-12-19)", () => {
    const table = (tracksDice?: string, diceCount?: string) =>
      arrangeTable(participants, {
        order: ["tomi", "juli", "santi"],
        colors: {},
        tracksDice,
        diceCount,
      });
    expect(table("on", "3")).toMatchObject({ ok: true, dice: { tracksDice: true, diceCount: 3 } });
    expect(table("off", "3")).toMatchObject({
      ok: true,
      dice: { tracksDice: false, diceCount: null },
    });
    expect(table(undefined)).toMatchObject({ ok: true, dice: null });
    expect(table("on", "5")).toEqual({ ok: false, error: "Se pueden tirar de 1 a 3 dados." });
  });

  it("guarda si la partida lleva los turnos: prendido por defecto", () => {
    const table = (tracksTurns?: string) =>
      arrangeTable(participants, { order: ["tomi", "juli", "santi"], colors: {}, tracksTurns });
    expect(table("on")).toMatchObject({ ok: true, tracksTurns: true });
    expect(table("off")).toMatchObject({ ok: true, tracksTurns: false });
    expect(table(undefined)).toMatchObject({ ok: true, tracksTurns: true });
    expect(table("quizás")).toEqual({ ok: false, error: "No entendimos si llevan los turnos." });
  });

  it("un color no se repite", () => {
    const result = arrangeTable(participants, {
      order: ["tomi", "juli", "santi"],
      colors: { tomi: "RED", juli: "RED" },
    });
    expect(result).toEqual({ ok: false, error: "Cada color puede tenerlo un solo jugador." });
  });

  it("solo los ocho colores de la paleta", () => {
    const result = arrangeTable(participants, {
      order: ["tomi", "juli", "santi"],
      colors: { tomi: "FUCSIA" },
    });
    expect(result).toEqual({ ok: false, error: "Ese color no existe." });
  });

  it("la mesa tiene que tener a los mismos jugadores de la partida, una vez cada uno", () => {
    const error = {
      ok: false,
      error: "La mesa no coincide con los jugadores de la partida. Volvé a abrirla.",
    };
    expect(arrangeTable(participants, { order: ["tomi", "juli"], colors: {} })).toEqual(error);
    expect(arrangeTable(participants, { order: ["tomi", "juli", "juli"], colors: {} })).toEqual(
      error,
    );
    expect(arrangeTable(participants, { order: ["tomi", "juli", "lu"], colors: {} })).toEqual(
      error,
    );
  });
});

describe("bySeat", () => {
  it("primero por lugar en la mesa y, los que no tienen, por nombre", () => {
    const players = [
      { name: "Santi", seat: null },
      { name: "Tomi", seat: 2 },
      { name: "Ana", seat: null },
      { name: "Juli", seat: 1 },
    ];
    expect(bySeat(players).map((player) => player.name)).toEqual(["Juli", "Tomi", "Ana", "Santi"]);
  });
});

describe("nextTurn", () => {
  const seats = ["tomi", "juli", "santi"];

  it("le toca al siguiente en la mesa, y después del último, al primero", () => {
    expect(nextTurn(seats, "tomi")).toBe("juli");
    expect(nextTurn(seats, "santi")).toBe("tomi");
  });

  it("sin turno, o si el jugador ya no está, le toca al que arranca", () => {
    expect(nextTurn(seats, null)).toBe("tomi");
    expect(nextTurn(seats, "lu")).toBe("tomi");
    expect(nextTurn([], null)).toBeNull();
  });
});

describe("turnAfterArranging", () => {
  const seats = [
    { playerId: "tomi", seat: 1, color: null },
    { playerId: "juli", seat: 2, color: null },
    { playerId: "santi", seat: 3, color: null },
  ];

  it("al comenzar con turnos, le toca al que arranca", () => {
    expect(turnAfterArranging(seats, { start: true, tracksTurns: true, current: null })).toBe(
      "tomi",
    );
  });

  it("sin turnos, no le toca a nadie", () => {
    expect(turnAfterArranging(seats, { start: true, tracksTurns: false, current: null })).toBe(
      null,
    );
    expect(turnAfterArranging(seats, { start: false, tracksTurns: false, current: "juli" })).toBe(
      null,
    );
  });

  it("al cambiar el orden con turnos, el turno sigue siendo del mismo", () => {
    expect(turnAfterArranging(seats, { start: false, tracksTurns: true, current: "juli" })).toBe(
      "juli",
    );
  });

  it("si recién se prenden los turnos con la partida en curso, le toca al que arranca", () => {
    expect(turnAfterArranging(seats, { start: false, tracksTurns: true, current: null })).toBe(
      "tomi",
    );
  });
});

describe("canPassTurn", () => {
  it("solo en una partida en curso que lleva los turnos", () => {
    expect(canPassTurn({ status: "IN_PROGRESS", tracksTurns: true })).toBe(true);
    expect(canPassTurn({ status: "IN_PROGRESS", tracksTurns: false })).toBe(false);
    expect(canPassTurn({ status: "SETUP", tracksTurns: true })).toBe(false);
    expect(canPassTurn({ status: "FINISHED", tracksTurns: true })).toBe(false);
  });
});

describe("canFinishMatch", () => {
  it("solo se finaliza una partida en curso", () => {
    expect(canFinishMatch("IN_PROGRESS")).toBe(true);
    expect(canFinishMatch("SETUP")).toBe(false);
    expect(canFinishMatch("FINISHED")).toBe(false);
  });
});

describe("positionsFromOrder", () => {
  it("sin empates, 1, 2, 3, 4", () => {
    expect(positionsFromOrder(["a", "b", "c", "d"], new Set())).toEqual([1, 2, 3, 4]);
  });

  it("los empatados comparten la posición y se saltean las siguientes", () => {
    expect(positionsFromOrder(["a", "b", "c", "d"], new Set(["b"]))).toEqual([1, 1, 3, 4]);
    expect(positionsFromOrder(["a", "b", "c", "d"], new Set(["c"]))).toEqual([1, 2, 2, 4]);
    expect(positionsFromOrder(["a", "b", "c", "d"], new Set(["c", "d"]))).toEqual([1, 2, 2, 2]);
  });

  it("el primero no puede empatar con nadie de arriba", () => {
    expect(positionsFromOrder(["a", "b"], new Set(["a"]))).toEqual([1, 2]);
  });
});

describe("validateResult", () => {
  const participants = [
    { id: "santi", name: "Santi" },
    { id: "tomi", name: "Tomi" },
    { id: "juli", name: "Juli" },
  ];

  it("arma la posición y el puntaje (opcional) de cada uno", () => {
    const result = validateResult(participants, {
      order: ["santi", "tomi", "juli"],
      tiedWithPrevious: ["juli"],
      scores: { santi: "10", tomi: " 8 ", juli: "" },
    });
    expect(result).toEqual({
      ok: true,
      rows: [
        { playerId: "santi", position: 1, gameScore: 10 },
        { playerId: "tomi", position: 2, gameScore: 8 },
        { playerId: "juli", position: 2, gameScore: null },
      ],
    });
  });

  it("tienen que estar todos, una vez cada uno", () => {
    const error = { ok: false, error: "Falta cargar en qué posición terminó cada uno." };
    expect(
      validateResult(participants, { order: ["santi", "tomi"], tiedWithPrevious: [], scores: {} }),
    ).toEqual(error);
    expect(
      validateResult(participants, {
        order: ["santi", "tomi", "tomi"],
        tiedWithPrevious: [],
        scores: {},
      }),
    ).toEqual(error);
  });

  it("el puntaje del juego tiene que ser un número entero", () => {
    expect(
      validateResult(participants, {
        order: ["santi", "tomi", "juli"],
        tiedWithPrevious: [],
        scores: { tomi: "8,5" },
      }),
    ).toEqual({ ok: false, error: "El puntaje de Tomi tiene que ser un número entero." });
  });
});

describe("canCancelMatch", () => {
  it("se cancela una partida sin comenzar o en curso, no una terminada", () => {
    expect(canCancelMatch("SETUP")).toBe(true);
    expect(canCancelMatch("IN_PROGRESS")).toBe(true);
    expect(canCancelMatch("FINISHED")).toBe(false);
    expect(canCancelMatch("CANCELLED")).toBe(false);
  });
});

describe("canDeleteMatch", () => {
  it("se borra solo una partida finalizada: las otras se cancelan", () => {
    expect(canDeleteMatch("FINISHED")).toBe(true);
    expect(canDeleteMatch("SETUP")).toBe(false);
    expect(canDeleteMatch("IN_PROGRESS")).toBe(false);
    expect(canDeleteMatch("CANCELLED")).toBe(false);
  });
});

describe("parsePlayedDate", () => {
  // Miércoles 23 de diciembre, 10:00 en Argentina (UTC-3, offset 180).
  const now = new Date("2026-12-23T13:00:00Z");

  it("guarda el mediodía del día elegido, en la zona del celular", () => {
    const result = parsePlayedDate("2026-12-19", 180, now);
    expect(result).toEqual({ ok: true, playedAt: new Date("2026-12-19T15:00:00Z") });
  });

  it("deja cargar una de hoy, aunque el mediodía todavía no llegó", () => {
    expect(parsePlayedDate("2026-12-23", 180, now).ok).toBe(true);
  });

  it("no deja una fecha futura (criterio 2 de la HU-20)", () => {
    expect(parsePlayedDate("2026-12-24", 180, now)).toEqual({
      ok: false,
      error: "La fecha no puede ser después de hoy.",
    });
  });

  it("usa el hoy del celular: a las 22:00 en Argentina, en UTC ya es mañana", () => {
    const late = new Date("2026-12-24T01:00:00Z"); // 22:00 del 23 en Argentina.
    expect(parsePlayedDate("2026-12-24", 180, late).ok).toBe(false);
    expect(parsePlayedDate("2026-12-23", 180, late).ok).toBe(true);
  });

  it("no tiene límite hacia atrás", () => {
    expect(parsePlayedDate("2019-03-02", 180, now).ok).toBe(true);
  });

  it("rechaza lo que no es una fecha", () => {
    expect(parsePlayedDate("", 180, now)).toEqual({ ok: false, error: "Elegí cuándo la jugaron." });
    expect(parsePlayedDate("19/12/2026", 180, now).ok).toBe(false);
    expect(parsePlayedDate("2026-02-30", 180, now)).toEqual({
      ok: false,
      error: "Esa fecha no existe.",
    });
    expect(parsePlayedDate("1850-01-01", 180, now).ok).toBe(false);
  });

  it("con una zona horaria imposible, usa UTC", () => {
    const result = parsePlayedDate("2026-12-19", 99_999, now);
    expect(result).toEqual({ ok: true, playedAt: new Date("2026-12-19T12:00:00Z") });
  });
});

describe("canPlayMatch (quién lleva la partida en curso, 2026-12-22)", () => {
  const players = ["lu", "santi"];

  it("el que juega puede pasar el turno y anotar, aunque sea miembro", () => {
    expect(canPlayMatch("MEMBER", "lu", players)).toBe(true);
  });

  it("un miembro que no juega solo la mira", () => {
    expect(canPlayMatch("MEMBER", "tomi", players)).toBe(false);
    expect(canPlayMatch("MEMBER", null, players)).toBe(false);
  });

  it("un administrador que no juega también puede", () => {
    expect(canPlayMatch("ADMIN", "tomi", players)).toBe(true);
    expect(canPlayMatch("ADMIN", null, players)).toBe(true);
  });
});

describe("pickLiveMatch (el aviso de la partida en curso)", () => {
  const catan = { id: "catan", status: "IN_PROGRESS" as const, participantIds: ["lu", "santi"] };
  const splendor = { id: "splendor", status: "IN_PROGRESS" as const, participantIds: ["tomi"] };
  const armada = { id: "armada", status: "SETUP" as const, participantIds: ["juli"] };

  it("sin partidas en curso, nada (las armadas no cuentan)", () => {
    expect(pickLiveMatch([], "lu")).toBeNull();
    expect(pickLiveMatch([armada], "juli")).toBeNull();
  });

  it("con una en curso, esa, aunque no juegues", () => {
    expect(pickLiveMatch([armada, catan], "tomi")).toEqual({ kind: "match", match: catan });
  });

  it("con dos en curso, la tuya", () => {
    expect(pickLiveMatch([catan, splendor], "tomi")).toEqual({ kind: "match", match: splendor });
  });

  it("con dos en curso y no jugás en ninguna, cuántas hay", () => {
    expect(pickLiveMatch([catan, splendor], "juli")).toEqual({ kind: "many", count: 2 });
    expect(pickLiveMatch([catan, splendor], null)).toEqual({ kind: "many", count: 2 });
  });
});

describe("finishingPlayerId", () => {
  const now = new Date("2026-12-22T22:00:00Z");
  const minutesAgo = (minutes: number) => new Date(now.getTime() - minutes * 60_000);
  const match = {
    status: "IN_PROGRESS" as const,
    finishingByPlayerId: "santi",
    finishingAt: minutesAgo(2),
  };

  it("dice quién está cargando los resultados", () => {
    expect(finishingPlayerId(match, now)).toBe("santi");
  });

  it("sin marca, nadie", () => {
    expect(finishingPlayerId({ ...match, finishingByPlayerId: null, finishingAt: null }, now)).toBe(
      null,
    );
  });

  it("pasados los minutos, la marca ya no cuenta", () => {
    expect(
      finishingPlayerId({ ...match, finishingAt: minutesAgo(FINISHING_MINUTES) }, now),
    ).toBeNull();
  });

  it("una partida que ya no está en curso no tiene a nadie cargando", () => {
    expect(finishingPlayerId({ ...match, status: "FINISHED" }, now)).toBeNull();
  });
});
