/**
 * Módulo `partidas`: Partidas, participaciones, equipos, registro de cambios y cálculo de puntos.
 *
 * Este archivo es la API pública del módulo: los demás módulos y las pantallas
 * solo pueden importar desde `@/modules/partidas`, nunca desde sus carpetas internas.
 * Ver docs/adr/0002-arquitectura-general.md.
 */
export {
  type CancelResult,
  type CreateMatchResult,
  type DeleteResult,
  type DeletedMatchView,
  type DiceDefaults,
  type MatchDice,
  type FinishResult,
  type MatchGame,
  type MatchParticipant,
  type MatchSetupOptions,
  type MatchView,
  type OpenMatches,
  type PlayedMatchInput,
  type PlayerRecord,
  type SetupGame,
  type SetupPlayer,
  type TableResult,
  type TurnResult,
  arrangeMatchTable,
  cancelMatch,
  countMatchesForInvitation,
  countMyDeletedMatches,
  createMatch,
  deleteMatch,
  finishMatch,
  getDiceDefaults,
  getMatch,
  getMatchSetupOptions,
  listDeletedMatches,
  listFinishedMatches,
  listOpenMatches,
  passTurn,
  previewStandingPoints,
  recordPlayedMatch,
  recordRoll,
  undoLastRoll,
  restoreMatch,
} from "./application/matches";
export {
  MATCH_MODES,
  type MatchMode,
  type MatchStatus,
  PIECE_COLORS,
  type PieceColor,
  canArrangeTable,
  canManageMatches,
  canFinishMatch,
  canStartMatch,
} from "./domain/match";
export {
  type DiceBar,
  type RollSummary,
  MAX_DICE,
  MIN_DICE,
  describeRollCount,
  describeRollsShort,
  describeTop,
  diceTotals,
} from "./domain/dice";
