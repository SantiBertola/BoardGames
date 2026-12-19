import { describe, expect, it } from "vitest";
import {
  canRecordRoll,
  describeRollCount,
  describeRollsShort,
  describeTop,
  diceTotals,
  initialDiceCount,
  isValidRoll,
  parseDiceSettings,
  summarizeRolls,
  turnAfterUndo,
} from "./dice";

describe("diceTotals e isValidRoll", () => {
  it("con 1 dado, del 1 al 6; con 2, del 2 al 12; con 3, del 3 al 18", () => {
    expect(diceTotals(1)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(diceTotals(2)).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(diceTotals(3)).toHaveLength(16);
    expect(diceTotals(3).at(0)).toBe(3);
    expect(diceTotals(3).at(-1)).toBe(18);
  });

  it("solo valen los números que pueden salir", () => {
    expect(isValidRoll(2, 7)).toBe(true);
    expect(isValidRoll(2, 1)).toBe(false);
    expect(isValidRoll(2, 13)).toBe(false);
    expect(isValidRoll(1, 6)).toBe(true);
    expect(isValidRoll(3, 18)).toBe(true);
    expect(isValidRoll(2, 7.5)).toBe(false);
  });
});

describe("initialDiceCount", () => {
  it("viene con los de la última partida de ese juego", () => {
    expect(initialDiceCount(1)).toBe(1);
    expect(initialDiceCount(3)).toBe(3);
  });

  it("la primera vez, 2", () => {
    expect(initialDiceCount(null)).toBe(2);
    expect(initialDiceCount(7)).toBe(2);
  });
});

describe("parseDiceSettings", () => {
  it("prendido, con la cantidad de dados", () => {
    expect(parseDiceSettings("on", "2")).toEqual({
      ok: true,
      value: { tracksDice: true, diceCount: 2 },
    });
  });

  it("apagado, la cantidad no importa", () => {
    expect(parseDiceSettings("off", "99")).toEqual({
      ok: true,
      value: { tracksDice: false, diceCount: null },
    });
  });

  it("si no llega (una pantalla vieja), no se cambia nada", () => {
    expect(parseDiceSettings(null, null)).toEqual({ ok: true, value: null });
    expect(parseDiceSettings(undefined, "2")).toEqual({ ok: true, value: null });
  });

  it("rechaza lo que no entiende", () => {
    expect(parseDiceSettings("si", "2").ok).toBe(false);
    expect(parseDiceSettings("on", "0").ok).toBe(false);
    expect(parseDiceSettings("on", "4").ok).toBe(false);
    expect(parseDiceSettings("on", "").ok).toBe(false);
  });
});

describe("canRecordRoll", () => {
  it("solo en una partida en curso que anota los dados", () => {
    expect(canRecordRoll({ status: "IN_PROGRESS", tracksDice: true })).toBe(true);
    expect(canRecordRoll({ status: "IN_PROGRESS", tracksDice: false })).toBe(false);
    expect(canRecordRoll({ status: "FINISHED", tracksDice: true })).toBe(false);
    expect(canRecordRoll({ status: "SETUP", tracksDice: true })).toBe(false);
  });
});

describe("summarizeRolls", () => {
  const rolls = (...totals: number[]) => totals.map((total) => ({ total }));

  it("una barra por número, con el que más salió en dorado", () => {
    const summary = summarizeRolls(rolls(7, 7, 8, 6, 7), 2);
    expect(summary.bars).toHaveLength(11);
    expect(summary.bars.find((bar) => bar.total === 7)).toEqual({ total: 7, times: 3, top: true });
    expect(summary.bars.find((bar) => bar.total === 8)).toEqual({ total: 8, times: 1, top: false });
    expect(summary.bars.find((bar) => bar.total === 12)).toEqual({
      total: 12,
      times: 0,
      top: false,
    });
    expect(summary).toMatchObject({ rolls: 5, top: [7], topTimes: 3 });
  });

  it("si empatan, todos los que empatan van en dorado", () => {
    const summary = summarizeRolls(rolls(6, 8, 6, 8, 4), 2);
    expect(summary.top).toEqual([6, 8]);
    expect(summary.bars.filter((bar) => bar.top).map((bar) => bar.total)).toEqual([6, 8]);
  });

  it("sin tiradas, ninguno en dorado", () => {
    const summary = summarizeRolls([], 2);
    expect(summary).toMatchObject({ rolls: 0, top: [], topTimes: 0 });
    expect(summary.bars.some((bar) => bar.top)).toBe(false);
  });

  it("si cambiaron la cantidad de dados, también se ven los que ya no entran", () => {
    const summary = summarizeRolls(rolls(11, 3), 1);
    expect(summary.bars.map((bar) => bar.total)).toEqual([1, 2, 3, 4, 5, 6, 11]);
  });
});

describe("describeTop y describeRollCount", () => {
  const summary = (...totals: number[]) =>
    summarizeRolls(
      totals.map((total) => ({ total })),
      2,
    );

  it("el que más salió", () => {
    expect(describeTop(summary(7, 7, 8))).toBe("El que más salió: el 7, 2 veces.");
    expect(describeTop(summary(9))).toBe("El que más salió: el 9, 1 vez.");
  });

  it("si empatan, todos", () => {
    expect(describeTop(summary(6, 8))).toBe("Los que más salieron: el 6 y el 8, 1 vez cada uno.");
    expect(describeTop(summary(5, 6, 8, 5, 6, 8))).toBe(
      "Los que más salieron: el 5, el 6 y el 8, 2 veces cada uno.",
    );
  });

  it("sin tiradas, nada", () => {
    expect(describeTop(summary())).toBeNull();
  });

  it("la línea de arriba de las barras", () => {
    expect(describeRollsShort(summary(7, 7, 8))).toBe("3 tiradas · el que más salió: 7 (2 veces)");
    expect(describeRollsShort(summary(6, 8, 5, 6, 8))).toBe(
      "5 tiradas · los que más salieron: 6 y 8 (2 veces)",
    );
    expect(describeRollsShort(summary(4, 6, 8))).toBe(
      "3 tiradas · los que más salieron: 4, 6 y 8 (1 vez)",
    );
    expect(describeRollsShort(summary())).toBe("Todavía no anotaron ninguna tirada.");
  });

  it("cuántas tiradas", () => {
    expect(describeRollCount(1)).toBe("1 tirada");
    expect(describeRollCount(33)).toBe("33 tiradas");
  });
});

describe("turnAfterUndo", () => {
  const mesa = ["santi", "juli", "fede"];

  it("si después no pasó nada, el turno vuelve al que sacó la tirada", () => {
    expect(turnAfterUndo(mesa, "fede", "juli")).toBe("juli");
    // Después del último, el primero.
    expect(turnAfterUndo(mesa, "santi", "fede")).toBe("fede");
  });

  it("si el turno ya siguió, queda como está", () => {
    expect(turnAfterUndo(mesa, "santi", "juli")).toBe("santi");
  });

  it("una tirada sin turnos (de nadie) no toca el turno", () => {
    expect(turnAfterUndo(mesa, "fede", null)).toBe("fede");
    expect(turnAfterUndo(mesa, null, "juli")).toBeNull();
  });

  it("si el que la sacó ya no está en la mesa, queda como está", () => {
    expect(turnAfterUndo(mesa, "fede", "tomi")).toBe("fede");
  });
});
