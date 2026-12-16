import { describe, expect, it } from "vitest";
import { moveTo, rotateToFirst } from "./seating";

describe("rotateToFirst", () => {
  it("cambia quién arranca sin cambiar la ronda", () => {
    expect(rotateToFirst(["a", "b", "c", "d"], "c")).toEqual(["c", "d", "a", "b"]);
  });

  it("si ya arranca, o no está, queda igual", () => {
    expect(rotateToFirst(["a", "b", "c"], "a")).toEqual(["a", "b", "c"]);
    expect(rotateToFirst(["a", "b", "c"], "z")).toEqual(["a", "b", "c"]);
  });
});

describe("moveTo", () => {
  it("sube y baja a un jugador", () => {
    expect(moveTo(["a", "b", "c", "d"], "c", 0)).toEqual(["c", "a", "b", "d"]);
    expect(moveTo(["a", "b", "c", "d"], "a", 2)).toEqual(["b", "c", "a", "d"]);
  });

  it("no se va de la lista", () => {
    expect(moveTo(["a", "b", "c"], "b", 9)).toEqual(["a", "c", "b"]);
    expect(moveTo(["a", "b", "c"], "b", -3)).toEqual(["b", "a", "c"]);
  });
});
