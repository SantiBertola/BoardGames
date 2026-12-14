import { describe, expect, it, vi } from "vitest";
import {
  type BggGameDetails,
  type BggSearchResult,
  MAX_BGG_RESULTS,
  addGameFromBgg,
  describeGame,
  describePlayers,
  filterCatalog,
  rankBggResults,
  shouldSearchBgg,
} from "./game";

describe("filterCatalog", () => {
  const games = [{ name: "Catan" }, { name: "Azul" }, { name: "Los Colonos de Catán" }];

  it("sin búsqueda, muestra todo el catálogo", () => {
    expect(filterCatalog(games, "  ")).toEqual(games);
  });

  it("no cuentan mayúsculas, acentos ni espacios de más", () => {
    expect(filterCatalog(games, " CATAN ").map((g) => g.name)).toEqual([
      "Catan",
      "Los Colonos de Catán",
    ]);
  });
});

describe("shouldSearchBgg", () => {
  it("con una sola letra no se busca en BGG", () => {
    expect(shouldSearchBgg("c")).toBe(false);
    expect(shouldSearchBgg(" ca ")).toBe(true);
  });
});

describe("rankBggResults", () => {
  const result = (bggId: number, name: string): BggSearchResult => ({
    bggId,
    name,
    yearPublished: null,
  });

  it("primero el nombre exacto, después los que empiezan igual y después el resto", () => {
    const ranked = rankBggResults(
      [
        result(1, "7 Wonders: Catan"),
        result(2, "Catan Junior"),
        result(3, "Catan"),
        result(4, "Baden-Württemberg Catan"),
        result(5, "Ciudades de Catan y Caballeros"),
      ],
      "catan",
      [],
    );
    expect(ranked.map((r) => r.bggId)).toEqual([3, 2, 1, 4, 5]);
  });

  it("entre los que empiezan igual, primero el nombre más corto (suele ser el juego base)", () => {
    const ranked = rankBggResults(
      [result(1, "Cataclysm: A Second World War"), result(2, "Catan"), result(3, "Cataclysm")],
      "cata",
      [],
    );
    expect(ranked.map((r) => r.name)).toEqual([
      "Catan",
      "Cataclysm",
      "Cataclysm: A Second World War",
    ]);
  });

  it("saca los que ya están en el catálogo y los repetidos", () => {
    const ranked = rankBggResults(
      [result(13, "Catan"), result(2, "Catan Junior"), result(2, "Catan Junior (alt)")],
      "catan",
      [13],
    );
    expect(ranked).toEqual([result(2, "Catan Junior")]);
  });

  it(`muestra como máximo ${MAX_BGG_RESULTS}`, () => {
    const many = Array.from({ length: 30 }, (_, i) => result(i + 1, `Catan ${i}`));
    expect(rankBggResults(many, "catan", [])).toHaveLength(MAX_BGG_RESULTS);
  });
});

describe("describeGame", () => {
  it("arma la línea de abajo con lo que haya", () => {
    expect(describeGame({ yearPublished: 1995, minPlayers: 3, maxPlayers: 4 })).toBe(
      "1995 · 3 a 4 jugadores",
    );
    expect(describeGame({ yearPublished: 1998 })).toBe("1998");
    expect(describeGame({ yearPublished: null, minPlayers: null, maxPlayers: null })).toBe("");
  });

  it("dice bien la cantidad de jugadores", () => {
    expect(describePlayers(2, 2)).toBe("2 jugadores");
    expect(describePlayers(1, 1)).toBe("1 jugador");
    expect(describePlayers(1, null)).toBe("1 jugador");
    expect(describePlayers(null, null)).toBeNull();
  });
});

describe("addGameFromBgg (no duplicar)", () => {
  const catan: BggGameDetails = {
    bggId: 13,
    name: "Catan",
    imageUrl: null,
    thumbnailUrl: null,
    yearPublished: 1995,
    minPlayers: 3,
    maxPlayers: 4,
    playingTime: 120,
  };

  it("si el juego ya está con ese ID de BGG, usa el existente y no le pregunta a BGG", async () => {
    const deps = {
      findByBggId: vi.fn(async () => ({ id: "ya-estaba" })),
      fetchDetails: vi.fn(async () => catan),
      save: vi.fn(async () => ({ id: "nuevo" })),
    };
    await expect(addGameFromBgg(13, deps)).resolves.toEqual({
      status: "existing",
      game: { id: "ya-estaba" },
    });
    expect(deps.fetchDetails).not.toHaveBeenCalled();
    expect(deps.save).not.toHaveBeenCalled();
  });

  it("si no está, trae el detalle de BGG y lo guarda", async () => {
    const deps = {
      findByBggId: vi.fn(async () => null),
      fetchDetails: vi.fn(async () => catan),
      save: vi.fn(async () => ({ id: "nuevo" })),
    };
    await expect(addGameFromBgg(13, deps)).resolves.toEqual({
      status: "added",
      game: { id: "nuevo" },
    });
    expect(deps.save).toHaveBeenCalledWith(catan);
  });

  it("si BGG no conoce ese ID, no guarda nada", async () => {
    const deps = {
      findByBggId: vi.fn(async () => null),
      fetchDetails: vi.fn(async () => null),
      save: vi.fn(async () => ({ id: "nuevo" })),
    };
    await expect(addGameFromBgg(404, deps)).resolves.toEqual({ status: "not-found" });
    expect(deps.save).not.toHaveBeenCalled();
  });
});
