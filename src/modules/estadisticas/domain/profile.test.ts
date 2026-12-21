import { describe, expect, it } from "vitest";
import { type ProfileMatch, buildPlayerProfile, formatAverage, relabelPlayer } from "./profile";

/** Una partida: el juego y [jugador, posición, puntos de tabla]. */
const match = (
  gameId: string,
  rows: [string, number, number | null][],
  mode = "COMPETITIVE",
): ProfileMatch => ({
  gameId,
  mode,
  participants: rows.map(([playerId, position, standingPoints]) => ({
    playerId,
    position,
    standingPoints,
  })),
});

describe("buildPlayerProfile", () => {
  // El ejemplo del boceto, de la más nueva a la más vieja: Santi jugó 4 de
  // Splendor (8 pts), 3 de Catan (9 pts) y 1 de Harmonies (4 pts).
  const partidas = [
    match("harmonies", [
      ["santi", 1, 4],
      ["juli", 2, 2],
    ]),
    match("splendor", [
      ["santi", 1, 3],
      ["juli", 2, 1],
    ]),
    match("splendor", [
      ["juli", 1, 3],
      ["santi", 2, 2],
    ]),
    match("catan", [
      ["santi", 1, 3],
      ["juli", 2, 2],
    ]),
    match("splendor", [
      ["juli", 1, 3],
      ["santi", 2, 2],
    ]),
    match("catan", [
      ["santi", 1, 3],
      ["juli", 2, 2],
    ]),
    match("splendor", [
      ["juli", 1, 3],
      ["santi", 3, 1],
    ]),
    match("catan", [
      ["juli", 1, 3],
      ["santi", 2, 3],
    ]),
  ];

  it("suma partidas, victorias y puntos como la Tabla, con su puesto", () => {
    const profile = buildPlayerProfile(partidas, "santi");
    expect(profile).toMatchObject({ position: 1, played: 8, wins: 4, points: 21 });
  });

  it("el favorito es el más jugado y el mejor, el de más puntos por partida con 3 o más", () => {
    const profile = buildPlayerProfile(partidas, "santi");
    expect(profile.favorite).toEqual({
      gameId: "splendor",
      matches: 4,
      wins: 1,
      points: 8,
      tiedWith: [],
    });
    // Harmonies da 4 por partida, pero con una sola no cuenta.
    expect(profile.best).toEqual({ gameId: "catan", matches: 3, wins: 2, points: 9, average: 3 });
  });

  it("sin 3 partidas de ningún juego no hay mejor juego", () => {
    const profile = buildPlayerProfile(partidas.slice(0, 2), "santi");
    expect(profile.best).toBeNull();
  });

  it("si dos empatan como favorito, va el jugado más recién y dice con cuál empata", () => {
    const profile = buildPlayerProfile(
      [match("catan", [["lu", 1, 3]]), match("splendor", [["lu", 2, 1]])],
      "lu",
    );
    expect(profile.favorite).toMatchObject({ gameId: "catan", tiedWith: ["splendor"] });
  });

  it("con el mismo promedio, el mejor es el de más partidas", () => {
    const tres = (gameId: string, n: number) =>
      Array.from({ length: n }, () => match(gameId, [["tomi", 1, 2]]));
    const profile = buildPlayerProfile([...tres("catan", 3), ...tres("splendor", 4)], "tomi");
    expect(profile.best?.gameId).toBe("splendor");
  });

  it("no cuenta las cooperativas ni las partidas de otros", () => {
    const profile = buildPlayerProfile(
      [match("pandemic", [["fede", 1, null]], "COOPERATIVE"), match("catan", [["juli", 1, 3]])],
      "fede",
    );
    expect(profile).toEqual({
      position: null,
      played: 0,
      wins: 0,
      points: 0,
      favorite: null,
      best: null,
    });
  });
});

describe("formatAverage", () => {
  it("muestra un decimal solo si hace falta, con coma", () => {
    expect(formatAverage(3)).toBe("3");
    expect(formatAverage(7 / 3)).toBe("2,3");
  });
});

describe("relabelPlayer", () => {
  it("suma tus partidas de dos grupos, donde sos jugadores distintos", () => {
    const losDelJueves = [
      match("catan", [
        ["santi-jueves", 1, 3],
        ["juli", 2, 1],
      ]),
    ];
    const laFamilia = [
      match("catan", [
        ["mama", 1, 3],
        ["santi-familia", 2, 1],
      ]),
      match("splendor", [
        ["santi-familia", 1, 2],
        ["papa", 2, 1],
      ]),
    ];
    const todas = [
      ...relabelPlayer(losDelJueves, "santi-jueves", "yo"),
      ...relabelPlayer(laFamilia, "santi-familia", "yo"),
    ];
    const perfil = buildPlayerProfile(todas, "yo");
    expect(perfil).toMatchObject({ played: 3, wins: 2, points: 6 });
    expect(perfil.favorite).toMatchObject({ gameId: "catan", matches: 2, wins: 1 });
  });

  it("no toca a los demás ni la partida original", () => {
    const original = [
      match("catan", [
        ["santi", 1, 3],
        ["juli", 2, 1],
      ]),
    ];
    const [renombrada] = relabelPlayer(original, "santi", "yo");
    expect(renombrada.participants.map((p) => p.playerId)).toEqual(["yo", "juli"]);
    expect(original[0].participants[0].playerId).toBe("santi");
  });
});
