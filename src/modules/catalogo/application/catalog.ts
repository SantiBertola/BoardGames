import "server-only";
import { getMyGroup } from "@/modules/grupos";
import { getCurrentUser } from "@/modules/identidad";
import {
  type BggSearchResult,
  type CatalogGame,
  type CatalogGameDetail,
  MAX_BGG_CANDIDATES,
  addGameFromBgg,
  filterCatalog,
  orderByPopularity,
  rankBggResults,
  shouldSearchBgg,
} from "../domain/game";
import {
  BggUnavailableError,
  fetchBggGame,
  fetchBggPopularity,
  searchBggGames,
} from "../infrastructure/bgg-client";
import {
  countGamesAddedBy,
  findAllGames,
  findGameByBggId,
  findGameById,
  findGamesByIds,
  saveGame,
  saveUsesDice,
} from "../infrastructure/game-repository";

export type { CatalogGame, CatalogGameDetail };

/** Lo que encontró BGG: nada que buscar, resultados, o que no respondió (boceto 4c). */
export type BggSearch =
  { status: "skipped" } | { status: "ok"; results: BggSearchResult[] } | { status: "unavailable" };

export type GameSearch = {
  /** Si el catálogo no tiene ningún juego todavía (boceto 4a). */
  catalogIsEmpty: boolean;
  /** "En CasiGano": los del catálogo que coinciden (todos, si no se buscó nada). */
  catalog: CatalogGame[];
  /** "En BoardGameGeek": los que no están en el catálogo. */
  bgg: BggSearch;
};

/**
 * Un solo buscador (HU-10, boceto 4b): busca en el catálogo y en BGG a la vez.
 * Si BGG falla, los juegos del catálogo se muestran igual.
 */
export async function searchGames(query: string): Promise<GameSearch> {
  const user = await getCurrentUser();
  const games = user ? await findAllGames() : [];
  const search: GameSearch = {
    catalogIsEmpty: games.length === 0,
    catalog: filterCatalog(games, query),
    bgg: { status: "skipped" },
  };
  // Sin sesión no se le pregunta a BGG: el token es de la app y tiene límites.
  if (!user || !shouldSearchBgg(query)) return search;

  try {
    const results = await searchBggGames(query.trim());
    const inCatalog = games.map((game) => game.bggId);
    const candidates = rankBggResults(results, query, inCatalog, MAX_BGG_CANDIDATES);
    return { ...search, bgg: { status: "ok", results: await byPopularity(candidates, query) } };
  } catch (error) {
    if (error instanceof BggUnavailableError) {
      console.warn("[catalogo]", error.message);
    } else {
      console.error("[catalogo] Error al buscar en BGG", error);
    }
    return { ...search, bgg: { status: "unavailable" } };
  }
}

/**
 * Ordena por popularidad con un segundo pedido a BGG (los votos y la foto de los
 * candidatos). Si ese pedido falla, no hace falta avisar: se muestran igual,
 * en el orden por nombre y sin foto.
 */
async function byPopularity(candidates: BggSearchResult[], query: string) {
  try {
    const popularity = await fetchBggPopularity(candidates.map((result) => result.bggId));
    return orderByPopularity(candidates, popularity, query);
  } catch (error) {
    console.warn("[catalogo] Sin popularidad de BGG:", (error as Error).message);
    return orderByPopularity(candidates, new Map(), query);
  }
}

export type AddGameResult = { ok: true; game: CatalogGame } | { ok: false; error: string };

/**
 * "Agregar" un juego de BGG al catálogo (HU-10). Lo puede hacer cualquier miembro
 * de un grupo (decidido por Santi el 2026-12-14). Si ya estaba, no se duplica.
 */
export async function addGameToCatalog(groupId: string, bggId: number): Promise<AddGameResult> {
  // Se chequea acá aunque la pantalla ya esté dentro del grupo: cualquiera puede
  // llamar a una Server Action a mano.
  if (!(await getMyGroup(groupId))) {
    return { ok: false, error: "Tu sesión se cerró. Volvé a ingresar." };
  }
  if (!Number.isInteger(bggId) || bggId <= 0) {
    return { ok: false, error: "Ese juego no existe en BGG." };
  }

  try {
    const result = await addGameFromBgg(bggId, {
      findByBggId: findGameByBggId,
      fetchDetails: fetchBggGame,
      // Se anota qué grupo lo trajo: el inicio lo usa para tachar "Agregá los juegos".
      save: (details) => saveGame(details, groupId),
    });
    if (result.status === "not-found") return { ok: false, error: "Ese juego no existe en BGG." };
    return { ok: true, game: result.game };
  } catch (error) {
    if (error instanceof BggUnavailableError) {
      console.warn("[catalogo]", error.message);
      return { ok: false, error: "BGG no está respondiendo. Probá de nuevo en un rato." };
    }
    console.error("[catalogo] Error al agregar un juego", error);
    return { ok: false, error: "Algo salió mal. Probá de nuevo en un rato." };
  }
}

/**
 * Cuántos juegos agregó desde BGG un grupo (para el paso "Agregá los juegos que
 * juegan" del inicio sin partidas). Los que ya estaban en CasiGano no cuentan:
 * hasta la HU-34 el catálogo es uno solo. 0 si no sos del grupo.
 */
export async function countGamesAddedByGroup(groupId: string): Promise<number> {
  if (!(await getMyGroup(groupId))) return 0;
  return countGamesAddedBy(groupId);
}

/**
 * La ficha de un juego (HU-11). Null si el juego no existe o si no sos de ese
 * grupo: desde afuera no se puede saber nada.
 */
export async function getGame(groupId: string, gameId: string): Promise<CatalogGameDetail | null> {
  if (!(await getMyGroup(groupId))) return null;
  return findGameById(gameId);
}

/**
 * Todo el catálogo, por nombre, para elegir el juego de una partida (HU-13).
 * Hasta la HU-34 (los juegos de cada grupo), todos los grupos ven todos los juegos.
 * Vacío si no hay sesión.
 */
export async function listGames(): Promise<CatalogGame[]> {
  if (!(await getCurrentUser())) return [];
  return findAllGames();
}

/**
 * Si un juego usa dados, para prender "Anotar los dados" al comenzar una partida
 * (pedido de Santi el 2026-12-19). Los juegos agregados desde ese día ya lo
 * tienen; a los de antes se le pregunta a BGG una sola vez, la primera vez que
 * hace falta, y se guarda (es el "backfill" de los que ya estaban). Si BGG no
 * responde, false y se vuelve a probar la próxima vez: el interruptor se puede
 * prender a mano igual.
 */
export async function resolveUsesDice(game: CatalogGame): Promise<boolean> {
  if (game.usesDice !== null) return game.usesDice;
  try {
    const details = await fetchBggGame(game.bggId);
    if (!details) return false;
    await saveUsesDice(game.id, details.usesDice);
    return details.usesDice;
  } catch (error) {
    console.warn("[catalogo] No se supo si usa dados:", (error as Error).message);
    return false;
  }
}

/**
 * Los juegos con esos ids (los de las partidas de un grupo). Los juegos del
 * catálogo se pueden ver con cualquier sesión, como en el buscador.
 */
export async function getGamesByIds(ids: readonly string[]): Promise<CatalogGame[]> {
  if (!(await getCurrentUser())) return [];
  return findGamesByIds([...new Set(ids)]);
}
