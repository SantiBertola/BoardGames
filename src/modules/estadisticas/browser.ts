/**
 * La parte de la API pública de `estadisticas` que puede correr en el navegador
 * (ver src/modules/README.md): reglas puras, sin base de datos.
 *
 * La juntada se calcula en el navegador porque el día depende de la zona
 * horaria del celular, como el historial de Partidas.
 */
export {
  type Gathering,
  type GatheringMatch,
  type GatheringStanding,
  gameDay,
  gatheringOn,
  lastGatheringBefore,
  middayOf,
} from "./domain/gathering";
