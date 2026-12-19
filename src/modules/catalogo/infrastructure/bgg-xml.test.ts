import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parsePopularityXml, parseSearchXml, parseThingXml } from "./bgg-xml";

// Respuestas reales de BGG, guardadas (y recortadas) el 2026-12-14. No se llama a BGG.
const fixture = (file: string) =>
  readFileSync(new URL(`./fixtures/${file}`, import.meta.url), "utf8");

describe("parseSearchXml", () => {
  const results = parseSearchXml(fixture("search-catan.xml"));

  it("lee el ID, el nombre y el año de cada resultado", () => {
    expect(results).toContainEqual({ bggId: 13, name: "Catan", yearPublished: 1995 });
    expect(results).toHaveLength(6);
  });

  it("decodifica las entidades de los nombres", () => {
    expect(results.map((r) => r.name)).toEqual(
      expect.arrayContaining([
        "Catan 3D Collector's Edition",
        "Catan Card Game: Artisans & Benefactors",
      ]),
    );
  });

  it("usa el nombre que coincidió aunque sea un nombre alternativo", () => {
    expect(results).toContainEqual({ bggId: 5824, name: "Barna fra Catan", yearPublished: 2003 });
  });

  it("sin resultados, devuelve una lista vacía", () => {
    const empty = `<?xml version="1.0" encoding="utf-8"?><items total="0" termsofuse="https://boardgamegeek.com/xmlapi/termsofuse"></items>`;
    expect(parseSearchXml(empty)).toEqual([]);
  });

  it("un año 0 (BGG no lo sabe) queda vacío", () => {
    const xml = `<items total="1"><item type="boardgame" id="7"><name type="primary" value="Sin año"/><yearpublished value="0" /></item></items>`;
    expect(parseSearchXml(xml)).toEqual([{ bggId: 7, name: "Sin año", yearPublished: null }]);
  });

  it("si la respuesta no es la de BGG, falla", () => {
    expect(() => parseSearchXml("<html><body>Rate limit exceeded</body></html>")).toThrow();
  });
});

describe("parseThingXml", () => {
  it("lee los datos que se guardan en el catálogo", () => {
    expect(parseThingXml(fixture("thing-catan.xml"))).toEqual({
      bggId: 13,
      name: "Catan",
      imageUrl: expect.stringMatching(/^https:\/\/cf\.geekdo-images\.com\/.*pic9156909\.png$/),
      thumbnailUrl: expect.stringMatching(/^https:\/\/cf\.geekdo-images\.com\/.*__small\//),
      yearPublished: 1995,
      minPlayers: 3,
      maxPlayers: 4,
      playingTime: 120,
      // Catan no tiene la mecánica de cooperativo ni la de equipos.
      category: "COMPETITIVE",
      // Catan tiene "Dice Rolling" (2072).
      usesDice: true,
      // El fixture trae "&amp;#10;", como BGG a veces: se leen como saltos de línea.
      description: "Piece together the island of Catan\n\n(descripción recortada para el test)",
    });
  });

  it("usa el nombre principal, no los alternativos", () => {
    expect(parseThingXml(fixture("thing-catan.xml"))?.name).toBe("Catan");
  });

  it("si faltan datos, quedan vacíos", () => {
    const xml = `<items><item type="boardgame" id="99"><name type="primary" value="Casi nada"/><minplayers value="0"/></item></items>`;
    expect(parseThingXml(xml)).toEqual({
      bggId: 99,
      name: "Casi nada",
      imageUrl: null,
      thumbnailUrl: null,
      yearPublished: null,
      minPlayers: null,
      maxPlayers: null,
      playingTime: null,
      category: "COMPETITIVE",
      description: null,
      usesDice: false,
    });
  });

  it("lee la descripción con los saltos de línea tal cual (HU-11)", () => {
    const xml = `<items><item type="boardgame" id="1406"><name type="primary" value="Monopoly"/><description>Theme
Players buy land &amp;mdash; and build for &amp;pound;200.

Goal
Be the last one with money.</description></item></items>`;
    expect(parseThingXml(xml)?.description).toBe(
      "Theme\nPlayers buy land — and build for £200.\n\nGoal\nBe the last one with money.",
    );
  });

  it("lee la categoría de las mecánicas (HU-12)", () => {
    const xml = (mechanic: string) =>
      `<items><item type="boardgame" id="30549"><name type="primary" value="Pandemic"/><link type="boardgamecategory" id="2145" value="Medical" /><link type="boardgamemechanic" id="${mechanic}" value="x" /></item></items>`;
    expect(parseThingXml(xml("2023"))?.category).toBe("COOPERATIVE");
    expect(parseThingXml(xml("2019"))?.category).toBe("TEAMS");
    expect(parseThingXml(xml("2023"))?.usesDice).toBe(false);
    expect(parseThingXml(xml("2072"))?.usesDice).toBe(true);
  });

  it("si BGG no encontró el juego, devuelve null", () => {
    expect(parseThingXml(`<items termsofuse="x"></items>`)).toBeNull();
  });
});

describe("parsePopularityXml", () => {
  it("lee cuánta gente calificó cada juego y su foto chica", () => {
    const popularity = parsePopularityXml(fixture("things-stats.xml"));
    expect([...popularity.keys()]).toEqual([13, 278, 5824]);
    expect(popularity.get(13)).toEqual({
      name: "Catan",
      usersRated: 145966,
      thumbnailUrl: expect.stringMatching(/__small\/.*pic9156909\.png$/),
    });
    expect(popularity.get(5824)?.usersRated).toBe(739);
  });

  it("si un juego no tiene votos, cuenta 0", () => {
    const xml = `<items><item type="boardgame" id="5"><name type="primary" value="Nuevo"/></item></items>`;
    expect(parsePopularityXml(xml).get(5)).toEqual({
      name: "Nuevo",
      usersRated: 0,
      thumbnailUrl: null,
    });
  });
});
