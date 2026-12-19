import { describe, expect, it } from "vitest";
import { describeRemoved, positionForNewGame, validateOrder } from "./group-games";

describe("positionForNewGame (HU-34)", () => {
  it("un juego nuevo va primero", () => {
    expect(positionForNewGame([0, 1, 2])).toBe(-1);
    expect(positionForNewGame([-3, 5])).toBe(-4);
  });

  it("en una lista vacía, el 0", () => {
    expect(positionForNewGame([])).toBe(0);
  });
});

describe("validateOrder", () => {
  const current = ["catan", "splendor", "azul"];

  it("acepta el orden nuevo con los sacados", () => {
    expect(validateOrder(current, ["azul", "catan"], ["splendor"])).toEqual({
      ok: true,
      positions: ["azul", "catan", "splendor"],
      removed: ["splendor"],
    });
  });

  it("los sacados guardan su lugar entre los demás (para Deshacer)", () => {
    const lista = ["c", "b", "a", "d"];
    expect(validateOrder(lista, ["a", "c", "d"], ["b"])).toMatchObject({
      positions: ["a", "c", "b", "d"],
    });
    expect(validateOrder(lista, ["d", "a"], ["c", "b"])).toMatchObject({
      positions: ["c", "b", "d", "a"],
    });
    expect(validateOrder(lista, [], ["c", "b", "a", "d"])).toMatchObject({
      positions: ["c", "b", "a", "d"],
    });
  });

  it("rechaza si falta uno, sobra uno o se repite", () => {
    const error = {
      ok: false,
      error: "La lista de juegos cambió mientras tanto. Volvé a abrirla.",
    };
    expect(validateOrder(current, ["azul", "catan"], [])).toEqual(error);
    expect(validateOrder(current, ["azul", "catan", "splendor", "pandemic"], [])).toEqual(error);
    expect(validateOrder(current, ["azul", "catan", "azul"], [])).toEqual(error);
    expect(validateOrder(current, ["azul", "catan"], ["catan"])).toEqual(error);
  });
});

describe("describeRemoved", () => {
  it("nombra los que se sacaron", () => {
    expect(describeRemoved(["Codenames"])).toBe("Sacaste Codenames");
    expect(describeRemoved(["Codenames", "Azul"])).toBe("Sacaste Codenames y Azul");
    expect(describeRemoved(["Codenames", "Azul", "Catan"])).toBe("Sacaste Codenames, Azul y Catan");
    expect(describeRemoved([])).toBe("");
  });
});
