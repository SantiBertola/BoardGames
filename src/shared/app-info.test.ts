import { describe, expect, it } from "vitest";
import { bggGameUrl } from "./app-info";

describe("bggGameUrl", () => {
  it("arma el link a la página del juego en BGG", () => {
    expect(bggGameUrl(13)).toBe("https://boardgamegeek.com/boardgame/13");
  });

  it("rechaza IDs inválidos", () => {
    expect(() => bggGameUrl(0)).toThrow();
    expect(() => bggGameUrl(-5)).toThrow();
    expect(() => bggGameUrl(1.5)).toThrow();
  });
});
