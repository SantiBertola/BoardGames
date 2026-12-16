import { describe, expect, it } from "vitest";
import { calculateStandingPoints } from "./standing-points";

/** Tests de los puntos de tabla (HU-15): la regla está en standing-points.ts. */
describe("calculateStandingPoints", () => {
  it("sin empates, con 4 jugadores: 4, 3, 2 y 1", () => {
    expect(calculateStandingPoints([1, 2, 3, 4])).toEqual([4, 3, 2, 1]);
  });

  it("devuelve los puntos en el mismo orden en que vinieron las posiciones", () => {
    expect(calculateStandingPoints([3, 1, 4, 2])).toEqual([2, 4, 1, 3]);
    expect(calculateStandingPoints([3, 1, 1, 4])).toEqual([2, 3, 3, 1]);
  });

  it("dos empatados primeros se reparten 4 y 3: 3 cada uno (3, 3, 2, 1)", () => {
    expect(calculateStandingPoints([1, 1, 3, 4])).toEqual([3, 3, 2, 1]);
  });

  it("un empate en el medio (1, 2, 2, 4 → 4, 2, 2, 1)", () => {
    expect(calculateStandingPoints([1, 2, 2, 4])).toEqual([4, 2, 2, 1]);
  });

  it("un empate abajo (1, 2, 3, 3 → 4, 3, 1, 1)", () => {
    expect(calculateStandingPoints([1, 2, 3, 3])).toEqual([4, 3, 1, 1]);
  });

  it("tres empatados primeros en una de 4: (4 + 3 + 2) / 3 = 3", () => {
    expect(calculateStandingPoints([1, 1, 1, 4])).toEqual([3, 3, 3, 1]);
  });

  it("todos empatados", () => {
    expect(calculateStandingPoints([1, 1, 1, 1])).toEqual([2, 2, 2, 2]);
    expect(calculateStandingPoints([1, 1, 1])).toEqual([2, 2, 2]);
  });

  it("con 2 jugadores, y con uno solo", () => {
    expect(calculateStandingPoints([1, 2])).toEqual([2, 1]);
    expect(calculateStandingPoints([2, 1])).toEqual([1, 2]);
    expect(calculateStandingPoints([1, 1])).toEqual([1, 1]);
    expect(calculateStandingPoints([1])).toEqual([1]);
  });

  it("sin jugadores, sin puntos", () => {
    expect(calculateStandingPoints([])).toEqual([]);
  });
});
