/**
 * Módulo `estadisticas`: Tablas de posiciones, juegos más jugados y perfiles (solo lectura).
 *
 * Este archivo es la API pública del módulo: los demás módulos y las pantallas
 * solo pueden importar desde `@/modules/estadisticas`, nunca desde sus carpetas internas.
 * Ver docs/adr/0002-arquitectura-general.md.
 */
export {
  type GroupStandings,
  type StandingView,
  type StandingsGame,
  getStandings,
} from "./application/standings";
export { COUNTED_MODES, type StandingsOrder } from "./domain/standings";
export {
  type MyProfile,
  type PlayerProfile,
  type ProfileGame,
  getMyProfiles,
  getPlayerProfile,
} from "./application/profile";
export { MIN_MATCHES_FOR_BEST_GAME, formatAverage } from "./domain/profile";
