/**
 * Módulo `catalogo`: Juegos del catálogo y la integración con BoardGameGeek.
 *
 * Este archivo es la API pública del módulo: los demás módulos y las pantallas
 * solo pueden importar desde `@/modules/catalogo`, nunca desde sus carpetas internas.
 * Ver docs/adr/0002-arquitectura-general.md.
 */
export {
  type AddGameResult,
  type BggSearch,
  type CatalogGame,
  type CatalogGameDetail,
  type GameSearch,
  addGameToCatalog,
  countGamesAddedByGroup,
  getGame,
  getGamesByIds,
  listGames,
  resolveUsesDice,
  searchGames,
} from "./application/catalog";
export {
  type BggSearchResult,
  CATEGORY_DESCRIPTIONS,
  CATEGORY_LABELS,
  GAME_CATEGORIES,
  type GameCategory,
  describeGame,
  describePlayers,
  describePlayingTime,
  splitDescription,
} from "./domain/game";
