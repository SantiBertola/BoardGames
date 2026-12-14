import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseSearchXml, parseThingXml } from "./bgg-xml";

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
    });
  });

  it("si BGG no encontró el juego, devuelve null", () => {
    expect(parseThingXml(`<items termsofuse="x"></items>`)).toBeNull();
  });
});
