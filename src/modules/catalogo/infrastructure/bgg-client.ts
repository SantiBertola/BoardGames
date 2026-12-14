import "server-only";
import type { BggGameDetails, BggPopularity, BggSearchResult } from "../domain/game";
import { parsePopularityXml, parseSearchXml, parseThingXml } from "./bgg-xml";

/**
 * Cliente de la XML API2 de BoardGameGeek. Corre solo en el servidor (`server-only`):
 * el token nunca llega al navegador. Ver https://boardgamegeek.com/using_the_xml_api.
 *
 * - El token va en el encabezado `Authorization: Bearer <token>` (sin él, BGG responde 401).
 * - Si se le pide mucho, BGG responde 429, 500 o 503; a veces 202 ("lo encolé, volvé
 *   más tarde"). Para nosotros todo eso es "BGG no está respondiendo": no se reintenta
 *   solo, la persona tiene el botón "Reintentar".
 * - `BGG_API_URL` existe para los tests E2E, que usan un BGG de mentira.
 */

const DEFAULT_BASE_URL = "https://boardgamegeek.com/xmlapi2";
/** Más que esto y es mejor avisar que esperar: la persona está en la mesa. */
const TIMEOUT_MS = 8000;

/** BGG no respondió, tardó demasiado o respondió algo que no esperábamos. */
export class BggUnavailableError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "BggUnavailableError";
  }
}

function config() {
  const token = process.env.BGG_API_TOKEN;
  if (!token) {
    // Error de configuración, no de BGG: tiene que verse claro en los logs.
    throw new Error(
      "Falta BGG_API_TOKEN: sin el token de BGG no se puede buscar ni agregar juegos. " +
        "Agregalo en .env.local (y en Vercel). Ver .env.example.",
    );
  }
  return { token, baseUrl: process.env.BGG_API_URL ?? DEFAULT_BASE_URL };
}

async function get(path: string, params: Record<string, string>): Promise<string> {
  const { token, baseUrl } = config();
  const url = `${baseUrl}/${path}?${new URLSearchParams(params)}`;
  let response: Response;
  try {
    response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (error) {
    throw new BggUnavailableError(`BGG no respondió (${path})`, { cause: error });
  }
  if (response.status !== 200) {
    throw new BggUnavailableError(`BGG respondió ${response.status} (${path})`);
  }
  return response.text();
}

function parse<T>(read: (xml: string) => T, xml: string, path: string): T {
  try {
    return read(xml);
  } catch (error) {
    throw new BggUnavailableError(`BGG respondió algo inesperado (${path})`, { cause: error });
  }
}

/** Busca juegos de mesa por nombre. */
export async function searchBggGames(query: string): Promise<BggSearchResult[]> {
  const xml = await get("search", { query, type: "boardgame" });
  return parse(parseSearchXml, xml, "search");
}

/**
 * El detalle de un juego, o null si BGG no lo encontró. Sin `type`: la búsqueda
 * también trae expansiones ("Catan: Navegantes"), y esas se pueden agregar.
 */
export async function fetchBggGame(bggId: number): Promise<BggGameDetails | null> {
  const xml = await get("thing", { id: String(bggId) });
  return parse(parseThingXml, xml, "thing");
}

/**
 * Los votos y la foto de hasta 20 juegos, en un solo pedido (el máximo de BGG).
 * Sin `type`: así también vienen las expansiones, que la búsqueda trae.
 */
export async function fetchBggPopularity(bggIds: number[]): Promise<Map<number, BggPopularity>> {
  if (bggIds.length === 0) return new Map();
  const xml = await get("thing", { id: bggIds.join(","), stats: "1" });
  return parse(parsePopularityXml, xml, "thing");
}
