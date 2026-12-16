import { describe, expect, it } from "vitest";
import { type MatchResult, buildStandings, countsForStandings } from "./standings";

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
      { playerId: "tomi", position: 1, points: 4, wins: 1, played: 2 },
      { playerId: "santi", position: 2, points: 3, wins: 1, played: 1 },
      { playerId: "juli", position: 3, points: 2, wins: 0, played: 2 },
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
      { playerId: "santi", position: 1, points: 0, wins: 1, played: 1 },
    ]);
  });

  it("sin partidas, la tabla está vacía", () => {
    expect(buildStandings([])).toEqual([]);
  });
});
