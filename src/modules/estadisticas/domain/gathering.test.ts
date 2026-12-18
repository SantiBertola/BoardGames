import { describe, expect, it } from "vitest";
import {
  type GatheringMatch,
  gameDay,
  gatheringOn,
  lastGatheringBefore,
  middayOf,
} from "./gathering";

/** Una partida con los jugadores en el orden en que terminaron (los empatados, en un array). */
function match(at: Date, order: (string | string[])[], mode = "COMPETITIVE"): GatheringMatch {
  const participants = order.flatMap((entry, index) =>
    (Array.isArray(entry) ? entry : [entry]).map((playerId) => ({
      playerId,
      position: index + 1,
      standingPoints: order.length - index,
    })),
  );
  return { at, mode, participants };
}

// Las fechas se arman en la hora local, como las ve el celular.
const martes = (hour: number, minute = 0) => new Date(2026, 11, 22, hour, minute);
const miercoles = (hour: number) => new Date(2026, 11, 23, hour);

describe("gameDay", () => {
  it("es el día de la hora local", () => {
    expect(gameDay(martes(21))).toBe("2026-12-22");
  });

  it("antes de las 6 de la mañana sigue siendo el día anterior", () => {
    expect(gameDay(miercoles(1))).toBe("2026-12-22");
    expect(gameDay(new Date(2026, 11, 23, 5, 59))).toBe("2026-12-22");
  });

  it("desde las 6 de la mañana ya es el día nuevo", () => {
    expect(gameDay(miercoles(6))).toBe("2026-12-23");
  });

  it("cruza el mes y el año", () => {
    expect(gameDay(new Date(2027, 0, 1, 2))).toBe("2026-12-31");
  });

  it("middayOf vuelve al mismo día", () => {
    expect(gameDay(middayOf("2026-12-22"))).toBe("2026-12-22");
  });
});

describe("gatheringOn", () => {
  it("con una sola partida no hay juntada", () => {
    expect(gatheringOn([match(martes(21), ["lu", "tomi"])], "2026-12-22")).toBeNull();
  });

  it("el campeón es el que más ganó", () => {
    const gathering = gatheringOn(
      [
        match(martes(20), ["lu", "tomi", "santi"]),
        match(martes(21), ["tomi", "lu"]),
        match(martes(22), ["lu", "santi"]),
      ],
      "2026-12-22",
    );
    expect(gathering?.matches).toBe(3);
    expect(gathering?.champions).toEqual([{ playerId: "lu", wins: 2, played: 3, points: 6 }]);
    expect(gathering?.others.map((row) => row.playerId)).toEqual(["tomi", "santi"]);
  });

  it("una partida que termina a la 1:30 cuenta para el día anterior", () => {
    const gathering = gatheringOn(
      [match(martes(22), ["lu", "tomi"]), match(new Date(2026, 11, 23, 1, 30), ["lu", "tomi"])],
      "2026-12-22",
    );
    expect(gathering?.matches).toBe(2);
  });

  it("con las mismas victorias gana el que sumó más puntos", () => {
    const gathering = gatheringOn(
      [match(martes(20), ["lu", "tomi", "santi"]), match(martes(21), ["tomi", "santi"])],
      "2026-12-22",
    );
    // Lu: 1 victoria y 3 puntos; Tomi: 1 victoria y 2 + 2 = 4 puntos.
    expect(gathering?.champions.map((row) => row.playerId)).toEqual(["tomi"]);
  });

  it("con las mismas victorias y los mismos puntos comparten el título", () => {
    const gathering = gatheringOn(
      [match(martes(20), ["lu", "tomi"]), match(martes(21), ["tomi", "lu"])],
      "2026-12-22",
    );
    expect(gathering?.champions.map((row) => row.playerId)).toEqual(["lu", "tomi"]);
    expect(gathering?.others).toEqual([]);
  });

  it("terminar 1.º empatado es una victoria", () => {
    const gathering = gatheringOn(
      [match(martes(20), [["lu", "tomi"], "santi"]), match(martes(21), ["lu", "santi"])],
      "2026-12-22",
    );
    expect(gathering?.champions.map((row) => row.playerId)).toEqual(["lu"]);
    expect(gathering?.others[0]).toMatchObject({ playerId: "tomi", wins: 1 });
  });

  it("las cooperativas no cuentan", () => {
    expect(
      gatheringOn(
        [match(martes(20), ["lu", "tomi"]), match(martes(21), ["lu", "tomi"], "COOPERATIVE")],
        "2026-12-22",
      ),
    ).toBeNull();
  });

  it("no mezcla otros días", () => {
    expect(
      gatheringOn(
        [match(martes(20), ["lu", "tomi"]), match(miercoles(20), ["lu", "tomi"])],
        "2026-12-22",
      ),
    ).toBeNull();
  });
});

describe("lastGatheringBefore", () => {
  const jueves17 = (hour: number) => new Date(2026, 11, 17, hour);
  const sabado19 = (hour: number) => new Date(2026, 11, 19, hour);

  it("es el último día con dos o más partidas, antes del día pedido", () => {
    const matches = [
      match(martes(20), ["lu", "tomi"]),
      match(martes(21), ["lu", "tomi"]),
      match(sabado19(20), ["santi", "lu"]),
      match(jueves17(20), ["fede", "lu"]),
      match(jueves17(21), ["fede", "lu"]),
    ];
    const gathering = lastGatheringBefore(matches, "2026-12-22");
    // El sábado hubo una sola: no fue juntada.
    expect(gathering?.day).toBe("2026-12-17");
    expect(gathering?.champions.map((row) => row.playerId)).toEqual(["fede"]);
  });

  it("null si nunca hubo una juntada", () => {
    expect(lastGatheringBefore([match(sabado19(20), ["lu", "tomi"])], "2026-12-22")).toBeNull();
  });
});
