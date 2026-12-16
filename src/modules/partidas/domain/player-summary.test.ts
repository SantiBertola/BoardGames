import { describe, expect, it } from "vitest";
import { summarizeByPlayer } from "./player-summary";

const day = (d: number) => new Date(`2026-12-${String(d).padStart(2, "0")}T21:00:00Z`);

describe("summarizeByPlayer", () => {
  it("cuenta partidas y victorias, y recuerda la última", () => {
    const summary = summarizeByPlayer([
      { playerId: "tomi", position: 1, gameId: "catan", playedAt: day(10) },
      { playerId: "tomi", position: 3, gameId: "splendor", playedAt: day(15) },
      { playerId: "tomi", position: 1, gameId: "harmonies", playedAt: day(12) },
      { playerId: "lu", position: 2, gameId: "catan", playedAt: day(10) },
    ]);
    expect(summary).toEqual({
      tomi: { matches: 3, wins: 2, lastGameId: "splendor" },
      lu: { matches: 1, wins: 0, lastGameId: "catan" },
    });
  });

  it("dos empatados primeros ganan los dos", () => {
    const summary = summarizeByPlayer([
      { playerId: "a", position: 1, gameId: "catan", playedAt: day(10) },
      { playerId: "b", position: 1, gameId: "catan", playedAt: day(10) },
    ]);
    expect(summary.a.wins).toBe(1);
    expect(summary.b.wins).toBe(1);
  });

  it("sin partidas, vacío", () => {
    expect(summarizeByPlayer([])).toEqual({});
  });
});
