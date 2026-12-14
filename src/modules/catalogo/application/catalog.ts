import "server-only";
import { getMyGroup } from "@/modules/grupos";
import { getCurrentUser } from "@/modules/identidad";
import {
  type BggSearchResult,
  type CatalogGame,
  type GameCategory,
  MAX_BGG_CANDIDATES,
  addGameFromBgg,
  canChangeCategory,
  isGameCategory,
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
  findAllGames,
  findGameByBggId,
  findGameById,
  saveGame,
  updateGameCategory,
} from "../infrastructure/game-repository";

export type { CatalogGame };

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
      save: saveGame,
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

/** Un juego para su ficha (HU-11), visto desde un grupo. */
export type GameDetail = CatalogGame & {
  /** Si se le puede cambiar la categoría (HU-12): no, si ya tiene partidas. */
  canChangeCategory: boolean;
};

/**
 * Cuántas partidas tiene un juego en todos los grupos. Las partidas llegan en el
 * Sprint 3 (HU-13): hasta entonces ningún juego tiene, y acá se va a contar de verdad.
 */
async function countMatchesOfGame(gameId: string): Promise<number> {
  void gameId;
  return 0;
}

/**
 * La ficha de un juego (HU-11). Null si el juego no existe o si no sos de ese
 * grupo: desde afuera no se puede saber nada.
 */
export async function getGame(groupId: string, gameId: string): Promise<GameDetail | null> {
  if (!(await getMyGroup(groupId))) return null;
  const game = await findGameById(gameId);
  if (!game) return null;
  return { ...game, canChangeCategory: canChangeCategory(await countMatchesOfGame(game.id)) };
}

export type ChangeCategoryResult = { ok: true } | { ok: false; error: string };

/**
 * Cambiarle la categoría a un juego (HU-12). Cualquier miembro de un grupo
 * (decidido por Santi el 2026-12-14), mientras el juego no tenga partidas.
 */
export async function changeGameCategory(
  groupId: string,
  gameId: string,
  category: unknown,
): Promise<ChangeCategoryResult> {
  if (!(await getMyGroup(groupId))) {
    return { ok: false, error: "Tu sesión se cerró. Volvé a ingresar." };
  }
  // Llega de un formulario: se chequea que sea una de las tres.
  if (!isGameCategory(category)) return { ok: false, error: "Elegí una de las tres categorías." };

  try {
    const game = await findGameById(gameId);
    if (!game) return { ok: false, error: "Ese juego no existe." };
    if (!canChangeCategory(await countMatchesOfGame(game.id))) {
      return {
        ok: false,
        error: "Este juego ya tiene partidas: cambiarle la categoría cambiaría sus resultados.",
      };
    }
    await updateGameCategory(game.id, category satisfies GameCategory);
    return { ok: true };
  } catch (error) {
    console.error("[catalogo] Error al cambiar la categoría", error);
    return { ok: false, error: "Algo salió mal. Probá de nuevo en un rato." };
  }
}
