import { describe, expect, it } from "vitest";
import { canOfferRematch, rematchPlayerIds, rematchSeats, type RematchSource } from "./rematch";

const catan: RematchSource = {
  id: "catan",
  status: "FINISHED",
  // En el orden en que terminaron (así llegan del detalle): Lu ganó, Santi 2.º, Tomi 3.º.
  participants: [
    { playerId: "lu", seat: 3, color: "PURPLE" },
    { playerId: "santi", seat: 1, color: "RED" },
    { playerId: "tomi", seat: 2, color: "BLUE" },
  ],
};

describe("canOfferRematch", () => {
  const context = {
    canManage: true,
    latestFinishedId: "catan",
    playersInOpenMatches: new Set<string>(),
  };

  it("la ofrece en la última partida finalizada, a un administrador", () => {
    expect(canOfferRematch(catan, context)).toBe(true);
  });

  it("no la ofrece a un miembro", () => {
    expect(canOfferRematch(catan, { ...context, canManage: false })).toBe(false);
  });

  it("no la ofrece en una partida vieja", () => {
    expect(canOfferRematch(catan, { ...context, latestFinishedId: "splendor" })).toBe(false);
  });

  it("no la ofrece si la partida no terminó", () => {
    expect(canOfferRematch({ ...catan, status: "IN_PROGRESS" }, context)).toBe(false);
  });

  it("no la ofrece si alguno ya está en otra partida armada o en curso", () => {
    expect(canOfferRematch(catan, { ...context, playersInOpenMatches: new Set(["tomi"]) })).toBe(
      false,
    );
  });
});

describe("rematchPlayerIds", () => {
  it("elige a los mismos, en el orden de la mesa", () => {
    expect(rematchPlayerIds(catan, new Set(["lu", "santi", "tomi", "juli"]))).toEqual([
      "santi",
      "tomi",
      "lu",
    ]);
  });

  it("deja afuera a los que no se pueden elegir (en otra partida o desactivados)", () => {
    expect(rematchPlayerIds(catan, new Set(["lu", "santi"]))).toEqual(["santi", "lu"]);
  });
});

describe("rematchSeats", () => {
  it("sienta a todos como en la anterior, con sus colores", () => {
    expect(rematchSeats(catan, ["santi", "tomi", "lu"])).toEqual([
      { playerId: "santi", seat: 1, color: "RED" },
      { playerId: "tomi", seat: 2, color: "BLUE" },
      { playerId: "lu", seat: 3, color: "PURPLE" },
    ]);
  });

  it("si alguien se fue, los demás se corren y mantienen el orden", () => {
    expect(rematchSeats(catan, ["santi", "lu"])).toEqual([
      { playerId: "santi", seat: 1, color: "RED" },
      { playerId: "lu", seat: 2, color: "PURPLE" },
    ]);
  });

  it("el que se suma va al final, sin color", () => {
    expect(rematchSeats(catan, ["juli", "santi", "tomi", "lu"])).toEqual([
      { playerId: "santi", seat: 1, color: "RED" },
      { playerId: "tomi", seat: 2, color: "BLUE" },
      { playerId: "lu", seat: 3, color: "PURPLE" },
      { playerId: "juli", seat: 4, color: null },
    ]);
  });

  it("si la anterior no tenía mesa (cargada después), nadie tiene lugar", () => {
    const played: RematchSource = {
      ...catan,
      participants: catan.participants.map((p) => ({ ...p, seat: null, color: null })),
    };
    expect(rematchSeats(played, ["lu", "santi"])).toEqual([
      { playerId: "lu", seat: null, color: null },
      { playerId: "santi", seat: null, color: null },
    ]);
  });
});
