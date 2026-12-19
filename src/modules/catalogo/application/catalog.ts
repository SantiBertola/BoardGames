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
import { validateOrder } from "../domain/group-games";
import {
  BggUnavailableError,
  fetchBggGame,
  fetchBggPopularity,
  searchBggGames,
} from "../infrastructure/bgg-client";
import {
  addToGroup,
  countGroupGames,
  findAllGames,
  findGameByBggId,
  findGameById,
  findGamesByIds,
  findGroupGames,
  isInGroup,
  markRemovedFromGroup,
  markRestoredToGroup,
  saveGame,
  saveGroupOrder,
  saveUsesDice,
} from "../infrastructure/game-repository";

const SESSION_CLOSED = "Tu sesión se cerró. Volvé a ingresar.";
const SOMETHING_WENT_WRONG = "Algo salió mal. Probá de nuevo en un rato.";

export type { CatalogGame, CatalogGameDetail };

/** Lo que encontró BGG: nada que buscar, resultados, o que no respondió (boceto 4c). */
export type BggSearch =
  { status: "skipped" } | { status: "ok"; results: BggSearchResult[] } | { status: "unavailable" };

export type GameSearch = {
  /** Si el grupo no tiene ningún juego todavía (boceto 4a). */
  groupIsEmpty: boolean;
  /** "Del grupo" (HU-34): los juegos del grupo que coinciden, en su orden (todos, si no se buscó nada). */
  group: CatalogGame[];
  /** "Ya está en CasiGano": los del catálogo que coinciden y el grupo no tiene. Solo al buscar. */
  catalog: CatalogGame[];
  /** "En BoardGameGeek": los que no están en el catálogo. */
  bgg: BggSearch;
};

/**
 * Un solo buscador (HU-10 y HU-34): busca en la lista del grupo, en el catálogo
 * compartido y en BGG a la vez. Si BGG falla, los juegos de CasiGano se muestran
 * igual. Sin buscar, solo los del grupo.
 */
export async function searchGames(groupId: string, query: string): Promise<GameSearch> {
  const member = await getMyGroup(groupId);
  const [groupGames, games] = member
    ? await Promise.all([findGroupGames(groupId), query.trim() ? findAllGames() : []])
    : [[], []];
  const inGroup = new Set(groupGames.map((game) => game.id));
  const search: GameSearch = {
    groupIsEmpty: groupGames.length === 0,
    group: filterCatalog(groupGames, query),
    catalog: query.trim()
      ? filterCatalog(
          games.filter((game) => !inGroup.has(game.id)),
          query,
        )
      : [],
    bgg: { status: "skipped" },
  };
  // Sin sesión no se le pregunta a BGG: el token es de la app y tiene límites.
  if (!member || !shouldSearchBgg(query)) return search;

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
 * "Agregar" un juego de BGG al catálogo (HU-10) y a la lista del grupo, primero
 * (HU-34). Lo puede hacer cualquier miembro de un grupo (decidido por Santi el
 * 2026-12-14). Si ya estaba en el catálogo, no se duplica.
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
    await addToGroup(groupId, result.game.id);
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

export type GroupGameResult = { ok: true } | { ok: false; error: string };

/**
 * "Agregar" un juego que ya está en CasiGano (lo trajo otro grupo): se suma a la
 * lista del grupo, primero, sin preguntarle a BGG (HU-34).
 */
export async function addCatalogGameToGroup(
  groupId: string,
  gameId: string,
): Promise<GroupGameResult> {
  if (!(await getMyGroup(groupId))) return { ok: false, error: SESSION_CLOSED };
  try {
    const [game] = await findGamesByIds([gameId]);
    if (!game) return { ok: false, error: "Ese juego no existe." };
    await addToGroup(groupId, gameId);
    return { ok: true };
  } catch (error) {
    console.error("[catalogo] Error al sumar un juego al grupo", error);
    return { ok: false, error: SOMETHING_WENT_WRONG };
  }
}

/**
 * "Sacar del grupo" (HU-34), desde la ficha: el juego deja de estar en la lista
 * del grupo, pero sigue en el catálogo y en las partidas jugadas. Lo puede hacer
 * cualquier miembro (decidido por Santi el 2026-12-14).
 */
export async function removeGameFromGroup(
  groupId: string,
  gameId: string,
): Promise<GroupGameResult> {
  if (!(await getMyGroup(groupId))) return { ok: false, error: SESSION_CLOSED };
  try {
    if ((await markRemovedFromGroup(groupId, [gameId])) === 0) {
      return { ok: false, error: "Ese juego ya no está en el grupo." };
    }
    return { ok: true };
  } catch (error) {
    console.error("[catalogo] Error al sacar un juego del grupo", error);
    return { ok: false, error: SOMETHING_WENT_WRONG };
  }
}

/** "Deshacer" después de sacar juegos con el − de "Ordenar": vuelven a su lugar. */
export async function restoreGamesToGroup(
  groupId: string,
  gameIds: readonly string[],
): Promise<GroupGameResult> {
  if (!(await getMyGroup(groupId))) return { ok: false, error: SESSION_CLOSED };
  try {
    await markRestoredToGroup(groupId, gameIds);
    return { ok: true };
  } catch (error) {
    console.error("[catalogo] Error al devolver juegos al grupo", error);
    return { ok: false, error: SOMETHING_WENT_WRONG };
  }
}

/**
 * "Listo" en "Ordenar" (HU-34, opción A): guarda el orden nuevo y saca los que
 * se tocaron con el −. Lo puede hacer cualquier miembro.
 */
export async function reorderGroupGames(
  groupId: string,
  order: readonly string[],
  removed: readonly string[],
): Promise<GroupGameResult> {
  if (!(await getMyGroup(groupId))) return { ok: false, error: SESSION_CLOSED };
  try {
    const current = await findGroupGames(groupId);
    const valid = validateOrder(
      current.map((game) => game.id),
      order,
      removed,
    );
    if (!valid.ok) return valid;
    await saveGroupOrder(groupId, valid.positions, valid.removed);
    return { ok: true };
  } catch (error) {
    console.error("[catalogo] Error al ordenar los juegos del grupo", error);
    return { ok: false, error: SOMETHING_WENT_WRONG };
  }
}

/**
 * Cuántos juegos tiene la lista del grupo (para el paso "Agregá los juegos que
 * juegan" del inicio sin partidas). 0 si no sos del grupo.
 */
export async function countGamesOfGroup(groupId: string): Promise<number> {
  if (!(await getMyGroup(groupId))) return 0;
  return countGroupGames(groupId);
}

/** La ficha de un juego, y si está en la lista del grupo (para "Sacar del grupo"). */
export type GroupGameDetail = CatalogGameDetail & { inGroup: boolean };

/**
 * La ficha de un juego (HU-11). Null si el juego no existe o si no sos de ese
 * grupo: desde afuera no se puede saber nada.
 */
export async function getGame(groupId: string, gameId: string): Promise<GroupGameDetail | null> {
  if (!(await getMyGroup(groupId))) return null;
  const [game, inGroup] = await Promise.all([findGameById(gameId), isInGroup(groupId, gameId)]);
  return game ? { ...game, inGroup } : null;
}

/**
 * Los juegos del grupo en su orden (HU-34), para elegir el de una partida: el
 * orden del grupo también vale en "Nueva partida". Vacío si no sos del grupo.
 */
export async function listGroupGames(groupId: string): Promise<CatalogGame[]> {
  if (!(await getMyGroup(groupId))) return [];
  return findGroupGames(groupId);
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
