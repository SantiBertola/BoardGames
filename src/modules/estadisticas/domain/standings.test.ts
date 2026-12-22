import { describe, expect, it } from "vitest";
import {
  type MatchResult,
  buildStandings,
  countMatchesByGame,
  countsForStandings,
  hasVictoryPoints,
  pickGame,
  winPercentage,
} from "./standings";

/** Una partida competitiva: [jugador, posición, puntos de tabla]. */
const match = (rows: [string, number, number | null][], mode = "COMPETITIVE"): MatchResult => ({
  mode,
  participants: rows.map(([playerId, position, standingPoints]) => ({
    playerId,
    position,
    standingPoints,
  })),
});

describe("countsForStandings", () => {
  it("cuentan las competitivas y las por equipos, no las cooperativas", () => {
    expect(countsForStandings({ mode: "COMPETITIVE" })).toBe(true);
    expect(countsForStandings({ mode: "TEAMS" })).toBe(true);
    expect(countsForStandings({ mode: "COOPERATIVE" })).toBe(false);
  });
});

describe("buildStandings", () => {
  it("suma puntos, victorias y partidas jugadas, y ordena por puntos", () => {
    const rows = buildStandings([
      match([
        ["santi", 1, 3],
        ["tomi", 2, 2],
        ["juli", 3, 1],
      ]),
      match([
        ["tomi", 1, 2],
        ["juli", 2, 1],
      ]),
    ]);
    expect(rows).toEqual([
      { playerId: "tomi", position: 1, points: 4, wins: 1, played: 2, victoryPoints: null },
      { playerId: "santi", position: 2, points: 3, wins: 1, played: 1, victoryPoints: null },
      { playerId: "juli", position: 3, points: 2, wins: 0, played: 2, victoryPoints: null },
    ]);
  });

  it("con los mismos puntos, va primero el que tiene más victorias", () => {
    const rows = buildStandings([
      match([
        ["tomi", 1, 2],
        ["juli", 2, 1],
      ]),
      match([
        ["juli", 1, 2],
        ["fede", 2, 1],
      ]),
      match([
        ["juli", 2, 1],
        ["tomi", 1, 2],
      ]),
      match([
        ["fede", 1, 3],
        ["juli", 2, 2],
        ["lu", 3, 1],
      ]),
    ]);
    // Tomi: 4 puntos, 2 victorias. Fede: 4 puntos, 1 victoria. Juli: 6 puntos.
    expect(rows.map((row) => [row.playerId, row.points, row.wins])).toEqual([
      ["juli", 6, 1],
      ["tomi", 4, 2],
      ["fede", 4, 1],
      ["lu", 1, 0],
    ]);
  });

  it("con los mismos puntos y victorias, va primero el que jugó menos partidas", () => {
    const rows = buildStandings([
      match([
        ["juli", 1, 3],
        ["tomi", 2, 2],
        ["fede", 3, 1],
      ]),
      match([
        ["tomi", 1, 2],
        ["juli", 2, 1],
      ]),
      match([
        ["tomi", 2, 1],
        ["juli", 3, 0],
        ["lu", 1, 3],
      ]),
    ]);
    // Juli: 4 puntos, 1 victoria, 3 partidas. Tomi: 5. Lu: 3 en 1 partida.
    expect(rows.map((row) => row.playerId)).toEqual(["tomi", "juli", "lu", "fede"]);
  });

  it("los que empatan en todo comparten el puesto", () => {
    const rows = buildStandings([
      match([
        ["santi", 1, 2],
        ["tomi", 1, 2],
        ["juli", 3, 1],
      ]),
    ]);
    expect(rows.map((row) => [row.playerId, row.position, row.wins])).toEqual([
      ["santi", 1, 1],
      ["tomi", 1, 1],
      ["juli", 3, 0],
    ]);
  });

  it("las cooperativas no cuentan", () => {
    const rows = buildStandings([
      match([["santi", 1, 2]]),
      match(
        [
          ["santi", 1, null],
          ["lu", 1, null],
        ],
        "COOPERATIVE",
      ),
    ]);
    expect(rows.map((row) => row.playerId)).toEqual(["santi"]);
  });

  it("una partida sin puntos de tabla cuenta como jugada, con 0 puntos", () => {
    expect(buildStandings([match([["santi", 1, null]])])).toEqual([
      { playerId: "santi", position: 1, points: 0, wins: 1, played: 1, victoryPoints: null },
    ]);
  });

  it("sin partidas, la tabla está vacía", () => {
    expect(buildStandings([])).toEqual([]);
  });
});

describe("buildStandings por porcentaje de victorias", () => {
  // Santi jugó 3 y ganó 1 (33 %), pero suma más puntos; Fede jugó 1 y la ganó (100 %).
  const matches = [
    match([
      ["santi", 1, 3],
      ["tomi", 2, 2],
      ["lu", 3, 1],
    ]),
    match([
      ["tomi", 1, 3],
      ["santi", 2, 2],
      ["lu", 3, 1],
    ]),
    match([
      ["fede", 1, 2],
      ["santi", 2, 1],
    ]),
  ];

  it("por puntos, como siempre", () => {
    expect(buildStandings(matches).map((row) => row.playerId)).toEqual([
      "santi",
      "tomi",
      "fede",
      "lu",
    ]);
  });

  it("por porcentaje, el que gana más seguido va primero", () => {
    expect(buildStandings(matches, "winRate").map((row) => [row.playerId, row.position])).toEqual([
      ["fede", 1],
      ["tomi", 2],
      ["santi", 3],
      ["lu", 4],
    ]);
  });

  it("con el mismo porcentaje va primero el que ganó más (2 de 2 antes que 1 de 1)", () => {
    const rows = buildStandings(
      [match([["lu", 1, 2]]), match([["juli", 1, 2]]), match([["juli", 1, 2]])],
      "winRate",
    );
    expect(rows.map((row) => [row.playerId, row.position])).toEqual([
      ["juli", 1],
      ["lu", 2],
    ]);
  });

  it("no redondea al comparar: 2 de 3 va antes que 66 de 100", () => {
    const wins = (id: string, won: number, lost: number) => [
      ...Array.from({ length: won }, () => match([[id, 1, 1]])),
      ...Array.from({ length: lost }, () => match([[id, 2, 0]])),
    ];
    const rows = buildStandings([...wins("a", 66, 34), ...wins("b", 2, 1)], "winRate");
    expect(rows.map((row) => row.playerId)).toEqual(["b", "a"]);
  });
});

describe("winPercentage", () => {
  it("redondea al entero", () => {
    expect(winPercentage({ wins: 2, played: 3 })).toBe(67);
    expect(winPercentage({ wins: 1, played: 3 })).toBe(33);
    expect(winPercentage({ wins: 0, played: 2 })).toBe(0);
    expect(winPercentage({ wins: 0, played: 0 })).toBe(0);
  });
});

describe("countMatchesByGame (HU-25)", () => {
  const played = (gameId: string, mode = "COMPETITIVE") => ({ gameId, mode });

  it("cuenta las partidas de cada juego, el más jugado primero", () => {
    expect(
      countMatchesByGame([
        played("splendor"),
        played("catan"),
        played("catan"),
        played("harmonies"),
        played("catan"),
        played("splendor"),
      ]),
    ).toEqual([
      { gameId: "catan", matches: 3 },
      { gameId: "splendor", matches: 2 },
      { gameId: "harmonies", matches: 1 },
    ]);
  });

  it("con las mismas partidas, primero el que llegó antes (el jugado más recién)", () => {
    expect(countMatchesByGame([played("splendor"), played("catan")])).toEqual([
      { gameId: "splendor", matches: 1 },
      { gameId: "catan", matches: 1 },
    ]);
  });

  it("las cooperativas no cuentan: un juego solo cooperativo no aparece", () => {
    expect(
      countMatchesByGame([played("catan"), played("pandemic", "COOPERATIVE"), played("catan")]),
    ).toEqual([{ gameId: "catan", matches: 2 }]);
  });
});

describe("pickGame (HU-25)", () => {
  const games = [
    { gameId: "catan", matches: 3 },
    { gameId: "splendor", matches: 1 },
  ];

  it("devuelve el juego elegido si está en la tabla", () => {
    expect(pickGame(games, "splendor")).toBe("splendor");
  });

  it("sin juego, o con uno que no está en la tabla, es Todos los juegos", () => {
    expect(pickGame(games, undefined)).toBeNull();
    expect(pickGame(games, "pandemic")).toBeNull();
    expect(pickGame(games, ["catan", "splendor"])).toBeNull();
  });
});

describe("los puntos de victoria (PV) en la Tabla de un juego (2026-12-22)", () => {
  /** Una partida con PV: [jugador, posición, PV o null si no se cargaron]. */
  const withPV = (rows: [string, number, number | null][]): MatchResult => ({
    mode: "COMPETITIVE",
    participants: rows.map(([playerId, position, gameScore]) => ({
      playerId,
      position,
      standingPoints: position === 1 ? 2 : 1,
      gameScore,
    })),
  });

  it("suma el total de PV de cada uno; las partidas sin PV no suman", () => {
    const rows = buildStandings([
      withPV([
        ["lu", 1, 10],
        ["juli", 2, 9],
      ]),
      withPV([
        ["lu", 1, null],
        ["juli", 2, null],
      ]),
      withPV([
        ["juli", 1, 10],
        ["lu", 2, 8],
      ]),
    ]);
    const pv = Object.fromEntries(rows.map((row) => [row.playerId, row.victoryPoints]));
    expect(pv).toEqual({ lu: 18, juli: 19 });
  });

  it("el que no tiene ninguna partida con PV queda sin número (null, '–')", () => {
    const rows = buildStandings([
      withPV([
        ["lu", 1, 10],
        ["fede", 2, null],
      ]),
    ]);
    expect(rows.find((row) => row.playerId === "fede")?.victoryPoints).toBeNull();
    expect(hasVictoryPoints(rows)).toBe(true);
  });

  it("si nadie cargó PV, la columna no aparece", () => {
    const rows = buildStandings([
      withPV([
        ["lu", 1, null],
        ["fede", 2, null],
      ]),
    ]);
    expect(hasVictoryPoints(rows)).toBe(false);
  });

  it("ordenada por PV: más PV primero, los sin PV al final y, con los mismos, por puntos", () => {
    const rows = buildStandings(
      [
        withPV([
          ["lu", 1, 10],
          ["juli", 2, 12],
          ["tomi", 3, 12],
          ["fede", 4, null],
        ]),
      ],
      "victoryPoints",
    );
    expect(rows.map((row) => [row.playerId, row.position])).toEqual([
      ["juli", 1],
      ["tomi", 1],
      ["lu", 3],
      ["fede", 4],
    ]);
  });
});
