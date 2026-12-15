/**
 * Módulo `partidas`: Partidas, participaciones, equipos, registro de cambios y cálculo de puntos.
 *
 * Este archivo es la API pública del módulo: los demás módulos y las pantallas
 * solo pueden importar desde `@/modules/partidas`, nunca desde sus carpetas internas.
 * Ver docs/adr/0002-arquitectura-general.md.
 */
export {
  type CreateMatchResult,
  type MatchGame,
  type MatchParticipant,
  type MatchSetupOptions,
  type MatchView,
  type OpenMatches,
  type SetupGame,
  type SetupPlayer,
  type TableResult,
  arrangeMatchTable,
  createMatch,
  getMatch,
  getMatchSetupOptions,
  listOpenMatches,
} from "./application/matches";
export {
  MATCH_MODES,
  type MatchMode,
  type MatchStatus,
  PIECE_COLORS,
  type PieceColor,
  canArrangeTable,
  canStartMatch,
} from "./domain/match";
