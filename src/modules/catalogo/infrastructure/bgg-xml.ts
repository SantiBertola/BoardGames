import { XMLParser } from "fast-xml-parser";
import {
  type BggGameDetails,
  type BggPopularity,
  type BggSearchResult,
  categoryFromBggMechanics,
  usesDiceFromBggMechanics,
} from "../domain/game";

/**
 * Lectura del XML que devuelve la XML API2 de BGG. Son funciones puras (texto
 * entra, datos salen): se prueban con respuestas guardadas, sin llamar a BGG.
 * Ver https://boardgamegeek.com/wiki/page/BGG_XML_API2.
 */

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "",
  // Los valores quedan como texto: los números se convierten a mano (ver `toNumber`).
  parseAttributeValue: false,
  parseTagValue: false,
  // Para que siempre sean listas, aunque haya uno solo.
  isArray: (name) => ["item", "name", "link"].includes(name),
  // Los nombres traen entidades como "&#039;" (Catan 3D Collector's Edition).
  htmlEntities: true,
});

type XmlName = { type?: string; value?: string };
type XmlValue = { value?: string } | undefined;
type XmlItem = {
  id?: string;
  name?: XmlName[];
  yearpublished?: XmlValue;
  minplayers?: XmlValue;
  maxplayers?: XmlValue;
  playingtime?: XmlValue;
  image?: string;
  thumbnail?: string;
  description?: string;
  statistics?: { ratings?: { usersrated?: XmlValue } };
  link?: { type?: string; id?: string }[];
};

/** Los IDs de las mecánicas del juego ("Cooperative Game", "Team-Based Game"…). */
function mechanicsOf(item: XmlItem): number[] {
  return (item.link ?? [])
    .filter((link) => link.type === "boardgamemechanic")
    .map((link) => Number(link.id));
}

function itemsOf(xml: string): XmlItem[] {
  const parsed = parser.parse(xml) as { items?: { item?: XmlItem[] } | "" };
  if (parsed.items === undefined) throw new Error("La respuesta de BGG no es la esperada");
  return (parsed.items === "" ? undefined : parsed.items.item) ?? [];
}

/** Un número positivo, o null. BGG pone "0" cuando no sabe el dato (por ejemplo, el año). */
function toNumber(value: XmlValue): number | null {
  const number = Number(value?.value);
  return Number.isInteger(number) && number > 0 ? number : null;
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  quot: '"',
  apos: "'",
  lt: "<",
  gt: ">",
  nbsp: " ",
  ndash: "–",
  mdash: "—",
  hellip: "…",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  pound: "£",
  euro: "€",
  copy: "©",
  reg: "®",
  trade: "™",
  deg: "°",
  times: "×",
};

/**
 * La descripción, lista para mostrar. A veces BGG la manda con las entidades
 * escapadas dos veces ("&amp;#10;" en vez de un salto de línea): el parser saca
 * una capa y acá se saca la que queda.
 */
function toDescription(text: string | undefined): string | null {
  const description = text
    ?.replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&([a-z]+);/g, (entity, name: string) => NAMED_ENTITIES[name] ?? entity)
    .trim();
  return description ? description : null;
}

function toUrl(text: string | undefined): string | null {
  const url = text?.trim();
  return url ? url : null;
}

/** El nombre principal; si no hay, el primero que venga. */
function nameOf(item: XmlItem): string | null {
  const names = item.name ?? [];
  const name = (names.find((n) => n.type === "primary") ?? names[0])?.value?.trim();
  return name ? name : null;
}

/**
 * Lee `/xmlapi2/search`. Cada resultado trae el nombre que coincidió con la
 * búsqueda (a veces un nombre alternativo, como "Barna fra Catan") y el año.
 */
export function parseSearchXml(xml: string): BggSearchResult[] {
  return itemsOf(xml).flatMap((item) => {
    const bggId = toNumber({ value: item.id });
    const name = nameOf(item);
    if (bggId === null || name === null) return [];
    return [{ bggId, name, yearPublished: toNumber(item.yearpublished) }];
  });
}

/** Lee `/xmlapi2/thing` de un juego. Devuelve null si BGG no lo encontró. */
export function parseThingXml(xml: string): BggGameDetails | null {
  const item = itemsOf(xml)[0];
  if (!item) return null;
  const bggId = toNumber({ value: item.id });
  const name = nameOf(item);
  if (bggId === null || name === null) return null;
  return {
    bggId,
    name,
    imageUrl: toUrl(item.image),
    thumbnailUrl: toUrl(item.thumbnail),
    yearPublished: toNumber(item.yearpublished),
    minPlayers: toNumber(item.minplayers),
    maxPlayers: toNumber(item.maxplayers),
    playingTime: toNumber(item.playingtime),
    category: categoryFromBggMechanics(mechanicsOf(item)),
    description: toDescription(item.description),
    usesDice: usesDiceFromBggMechanics(mechanicsOf(item)),
  };
}

/**
 * Lee `/xmlapi2/thing?stats=1` de varios juegos: cuánta gente calificó cada uno
 * (`usersrated`), su foto chica y su nombre principal. Sirve para ordenar la búsqueda por popularidad.
 */
export function parsePopularityXml(xml: string): Map<number, BggPopularity> {
  const popularity = new Map<number, BggPopularity>();
  for (const item of itemsOf(xml)) {
    const bggId = toNumber({ value: item.id });
    if (bggId === null) continue;
    popularity.set(bggId, {
      name: nameOf(item),
      usersRated: toNumber(item.statistics?.ratings?.usersrated) ?? 0,
      thumbnailUrl: toUrl(item.thumbnail),
    });
  }
  return popularity;
}
