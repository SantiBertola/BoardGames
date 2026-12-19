import { describe, expect, it, vi } from "vitest";
import {
  type BggGameDetails,
  type BggSearchResult,
  type BggPopularity,
  MAX_BGG_RESULTS,
  addGameFromBgg,
  categoryFromBggMechanics,
  usesDiceFromBggMechanics,
  describePlayingTime,
  describeGame,
  describePlayers,
  splitDescription,
  filterCatalog,
  orderByPopularity,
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

describe("orderByPopularity", () => {
  const result = (bggId: number, name: string): BggSearchResult => ({
    bggId,
    name,
    yearPublished: null,
  });
  const votes = (entries: [number, number][]) =>
    new Map<number, BggPopularity>(
      entries.map(([id, usersRated]) => [
        id,
        { name: null, usersRated, thumbnailUrl: `foto-${id}` },
      ]),
    );

  it("primero los que más gente calificó en BGG", () => {
    const ordered = orderByPopularity(
      [result(1, "Cata Castors!"), result(13, "Catan"), result(2, "Cataclysm")],
      votes([
        [1, 51],
        [13, 145966],
        [2, 1091],
      ]),
      "cata",
    );
    expect(ordered.map((r) => r.name)).toEqual(["Catan", "Cataclysm", "Cata Castors!"]);
  });

  it("el nombre exacto va primero aunque tenga menos votos", () => {
    const ordered = orderByPopularity(
      [result(1, "Azul: Summer Pavilion"), result(2, "Azul")],
      votes([
        [1, 30000],
        [2, 100],
      ]),
      "azul",
    );
    expect(ordered.map((r) => r.name)).toEqual(["Azul", "Azul: Summer Pavilion"]);
  });

  it("les agrega la foto; sin datos de popularidad, respeta el orden que traían", () => {
    const candidates = [result(1, "Uno"), result(2, "Dos")];
    expect(orderByPopularity(candidates, votes([[2, 5]]), "x")).toEqual([
      { ...candidates[1], thumbnailUrl: "foto-2" },
      { ...candidates[0], thumbnailUrl: null },
    ]);
    expect(orderByPopularity(candidates, new Map(), "x").map((r) => r.bggId)).toEqual([1, 2]);
  });

  it("usa el nombre principal del juego, no el que coincidió con la búsqueda", () => {
    const popularity = new Map<number, BggPopularity>([
      [1, { name: "Catan: Card Game", usersRated: 1, thumbnailUrl: null }],
    ]);
    expect(orderByPopularity([result(1, "Catan Двубоят")], popularity, "catan")[0].name).toBe(
      "Catan: Card Game",
    );
  });

  it(`muestra como máximo ${MAX_BGG_RESULTS}`, () => {
    const many = Array.from({ length: 20 }, (_, i) => result(i + 1, `Juego ${i}`));
    expect(orderByPopularity(many, new Map(), "juego")).toHaveLength(MAX_BGG_RESULTS);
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
    category: "COMPETITIVE",
    description: null,
    usesDice: true,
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

describe("usesDiceFromBggMechanics (dados, 2026-12-19)", () => {
  it("usa dados si BGG le pone la mecánica Dice Rolling", () => {
    expect(usesDiceFromBggMechanics([2956, 2072])).toBe(true);
    expect(usesDiceFromBggMechanics([2956])).toBe(false);
    expect(usesDiceFromBggMechanics([])).toBe(false);
  });
});

describe("categoryFromBggMechanics (HU-12)", () => {
  it("cooperativo si BGG dice Cooperative Game (2023)", () => {
    expect(categoryFromBggMechanics([2956, 2023])).toBe("COOPERATIVE");
  });

  it("por equipos si BGG dice Team-Based Game (2019)", () => {
    expect(categoryFromBggMechanics([2019])).toBe("TEAMS");
  });

  it("si dice las dos cosas, cooperativo: el resultado es de todos", () => {
    expect(categoryFromBggMechanics([2019, 2023])).toBe("COOPERATIVE");
  });

  it("si BGG no dice nada, competitivo", () => {
    expect(categoryFromBggMechanics([])).toBe("COMPETITIVE");
    expect(categoryFromBggMechanics([2956])).toBe("COMPETITIVE");
  });
});

describe("splitDescription", () => {
  it("el primer párrafo se ve y el resto queda para 'Leer más'", () => {
    expect(splitDescription("Uno.\n\nDos.\n\n\nTres.")).toEqual({
      intro: "Uno.",
      more: ["Dos.", "Tres."],
    });
  });

  it("los saltos simples quedan dentro del párrafo", () => {
    expect(splitDescription("Theme\nPlayers buy land.\n\nGoal")).toEqual({
      intro: "Theme\nPlayers buy land.",
      more: ["Goal"],
    });
  });

  it("si no hay descripción, no hay nada que mostrar", () => {
    expect(splitDescription(null)).toBeNull();
    expect(splitDescription("  \n\n ")).toBeNull();
  });
});

describe("describePlayingTime", () => {
  it("en minutos y horas", () => {
    expect(describePlayingTime(45)).toBe("45 min");
    expect(describePlayingTime(60)).toBe("1 h");
    expect(describePlayingTime(90)).toBe("1 h 30 min");
    expect(describePlayingTime(null)).toBeNull();
  });
});
