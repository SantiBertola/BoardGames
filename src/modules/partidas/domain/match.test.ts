import { describe, expect, it } from "vitest";
import {
  type BusyPlayers,
  type GameLimits,
  arrangeTable,
  busyPlayerMessage,
  bySeat,
  byTimesPlayed,
  canArrangeTable,
  canManageMatches,
  canStartMatch,
  findBusyPlayer,
  fitsPlayerCount,
  playerCountError,
  validateMatchSetup,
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
    });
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

describe("byTimesPlayed", () => {
  it("primero los que el grupo más juega y, empatados, por nombre", () => {
    const games = [
      { id: "a", name: "Azul" },
      { id: "c", name: "Catan" },
      { id: "h", name: "Harmonies" },
      { id: "b", name: "Brass" },
    ];
    const played = new Map([
      ["h", 3],
      ["c", 3],
      ["b", 1],
    ]);
    expect(byTimesPlayed(games, played).map((game) => game.name)).toEqual([
      "Catan",
      "Harmonies",
      "Brass",
      "Azul",
    ]);
  });
});
