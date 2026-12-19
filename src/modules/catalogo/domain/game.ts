/**
 * Reglas del catálogo de juegos (HU-10). TypeScript puro: sin base, sin BGG, sin React.
 * Ver docs/02-modelo-de-dominio.md, "Juego".
 */

/**
 * Cómo se juega un juego habitualmente (HU-12, ver docs/02-modelo-de-dominio.md):
 * competitivo (cada uno tiene su puesto), por equipos (el puesto es del equipo) o
 * cooperativo (ganan o pierden todos juntos). Sale de BGG y no se cambia: cada
 * partida elige cómo se juega esa vez, y la categoría del juego es la que viene
 * marcada (decidido por Santi el 2026-12-14).
 */
export const GAME_CATEGORIES = ["COMPETITIVE", "TEAMS", "COOPERATIVE"] as const;
export type GameCategory = (typeof GAME_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<GameCategory, string> = {
  COMPETITIVE: "Competitivo",
  TEAMS: "Por equipos",
  COOPERATIVE: "Cooperativo",
};

export const CATEGORY_DESCRIPTIONS: Record<GameCategory, string> = {
  COMPETITIVE: "Cada uno juega para sí y tiene su puesto.",
  TEAMS: "Se juega en equipos: el puesto es del equipo.",
  COOPERATIVE: "Juegan todos juntos: ganan o pierden todos.",
};

/** Un juego del catálogo de CasiGano (el que ya está guardado en nuestra base). */
export type CatalogGame = {
  id: string;
  bggId: number;
  name: string;
  thumbnailUrl: string | null;
  /** La imagen grande de BGG: para la grilla y la ficha (HU-11). */
  imageUrl: string | null;
  yearPublished: number | null;
  minPlayers: number | null;
  maxPlayers: number | null;
  /** Duración en minutos. */
  playingTime: number | null;
  category: GameCategory;
  /**
   * Si usa dados (mecánica "Dice Rolling" de BGG). Null en los juegos de antes,
   * hasta que se le pregunta a BGG (ver `resolveUsesDice`).
   */
  usesDice: boolean | null;
};

/** Un juego con todo lo que muestra su ficha (HU-11): además, la descripción de BGG. */
export type CatalogGameDetail = CatalogGame & {
  /** La descripción de BGG (en inglés, salvo las traducidas a mano). Null si BGG no trae ninguna. */
  description: string | null;
};

/**
 * Un resultado de la búsqueda de BGG. La búsqueda solo trae el ID, el nombre y el
 * año; la foto llega después, con los votos (ver `orderByPopularity`).
 */
export type BggSearchResult = {
  bggId: number;
  name: string;
  yearPublished: number | null;
  thumbnailUrl?: string | null;
};

/**
 * Qué tan conocido es un juego en BGG (cuánta gente lo calificó), su foto chica y
 * su nombre principal (la búsqueda a veces trae otro, como "Catan Двубоят").
 */
export type BggPopularity = {
  name: string | null;
  usersRated: number;
  thumbnailUrl: string | null;
};

/** El detalle de un juego en BGG: lo que se guarda al agregarlo al catálogo. */
export type BggGameDetails = {
  bggId: number;
  name: string;
  imageUrl: string | null;
  thumbnailUrl: string | null;
  yearPublished: number | null;
  minPlayers: number | null;
  maxPlayers: number | null;
  playingTime: number | null;
  category: GameCategory;
  description: string | null;
  usesDice: boolean;
};

/**
 * Parte la descripción de BGG para la ficha: el primer párrafo se ve siempre y el
 * resto queda detrás de "Leer más" (las de BGG suelen ser largas). Los párrafos
 * vienen separados por una línea en blanco; los saltos simples (listas) se
 * mantienen dentro del párrafo. Null si no hay nada que mostrar.
 */
export function splitDescription(
  description: string | null,
): { intro: string; more: string[] } | null {
  const paragraphs = (description ?? "")
    .replace(/\r\n?/g, "\n")
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph.length > 0);
  const [intro, ...more] = paragraphs;
  return intro ? { intro, more } : null;
}

/** Las mecánicas de BGG que dicen la categoría: "Cooperative Game" y "Team-Based Game". */
export const BGG_COOPERATIVE_MECHANIC = 2023;
export const BGG_TEAM_MECHANIC = 2019;

/**
 * La categoría que se deduce de las mecánicas de BGG (HU-12). Si BGG no dice
 * nada, "competitivo". Si dice las dos cosas (cooperativo en equipos), gana
 * cooperativo: el resultado igual es de todos juntos.
 */
export function categoryFromBggMechanics(mechanicIds: number[]): GameCategory {
  if (mechanicIds.includes(BGG_COOPERATIVE_MECHANIC)) return "COOPERATIVE";
  if (mechanicIds.includes(BGG_TEAM_MECHANIC)) return "TEAMS";
  return "COMPETITIVE";
}

/** La mecánica de BGG de los juegos con dados: "Dice Rolling" (Catan la tiene). */
export const BGG_DICE_MECHANIC = 2072;

/**
 * Si el juego usa dados, según sus mecánicas de BGG (pedido de Santi el
 * 2026-12-19): con eso viene prendido "Anotar los dados" en sus partidas.
 */
export function usesDiceFromBggMechanics(mechanicIds: number[]): boolean {
  return mechanicIds.includes(BGG_DICE_MECHANIC);
}

/** "45 min", "1 h", "1 h 30 min", o null si BGG no lo informa. */
export function describePlayingTime(minutes: number | null): string | null {
  if (minutes === null) return null;
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

/** Con menos letras que esto no se busca en BGG (traería cientos de resultados). */
export const MIN_BGG_QUERY_LENGTH = 2;

/** Cuántos resultados de BGG se muestran como máximo. */
export const MAX_BGG_RESULTS = 10;

/**
 * A cuántos candidatos se les piden los votos para ordenarlos por popularidad.
 * Es el máximo que BGG acepta en un solo pedido de detalle (`thing`).
 */
export const MAX_BGG_CANDIDATES = 20;

/**
 * Pasa un texto a una forma comparable: sin mayúsculas, sin acentos y sin espacios
 * de más. Así "catán" encuentra "Catan" (la misma idea que con los nombres de los jugadores).
 */
export function normalizeForSearch(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("es")
    .replace(/\s+/g, " ")
    .trim();
}

/** Si el nombre de un juego contiene lo que se buscó. */
export function matchesSearch(name: string, query: string): boolean {
  return normalizeForSearch(name).includes(normalizeForSearch(query));
}

/** Los juegos del catálogo que coinciden con la búsqueda (todos, si no se buscó nada). */
export function filterCatalog<T extends { name: string }>(games: T[], query: string): T[] {
  if (normalizeForSearch(query) === "") return games;
  return games.filter((game) => matchesSearch(game.name, query));
}

/** Si vale la pena preguntarle a BGG por esta búsqueda. */
export function shouldSearchBgg(query: string): boolean {
  return normalizeForSearch(query).length >= MIN_BGG_QUERY_LENGTH;
}

/**
 * Ordena los resultados de BGG para mostrar primero lo más parecido a lo que se
 * buscó. BGG los devuelve sin orden: para "catan" trae 138, empezando por
 * "7 Wonders: Catan". Además:
 * - saca los que ya están en el catálogo (aparecen arriba, en "Del grupo" o "Ya está en CasiGano");
 * - saca los repetidos (un juego puede aparecer una vez por cada nombre que coincide);
 * - se queda con los primeros `limit`.
 *
 * Es el primer filtro: después, `orderByPopularity` ordena estos candidatos por
 * cuánta gente los calificó en BGG.
 */
export function rankBggResults(
  results: BggSearchResult[],
  query: string,
  bggIdsInCatalog: Iterable<number>,
  limit = MAX_BGG_RESULTS,
): BggSearchResult[] {
  const inCatalog = new Set(bggIdsInCatalog);
  const seen = new Set<number>();
  const score = (name: string) => matchScore(name, query);

  return (
    results
      .filter((result) => {
        if (inCatalog.has(result.bggId) || seen.has(result.bggId)) return false;
        seen.add(result.bggId);
        return true;
      })
      .map((result) => ({ result, score: score(result.name) }))
      // Empate: primero el nombre más corto. BGG no dice cuáles son los más
      // conocidos, pero el juego base suele tener el nombre más corto que sus
      // expansiones y variantes ("Catan" antes que "Cataclysm: A Second World War").
      .sort(
        (a, b) =>
          a.score - b.score ||
          a.result.name.length - b.result.name.length ||
          a.result.name.localeCompare(b.result.name, "es", { sensitivity: "base" }),
      )
      .slice(0, limit)
      .map(({ result }) => result)
  );
}

/** 0: nombre exacto; 1: empieza igual; 2: alguna palabra empieza igual; 3: lo demás. */
function matchScore(name: string, query: string): number {
  const normalized = normalizeForSearch(name);
  const wanted = normalizeForSearch(query);
  if (normalized === wanted) return 0; // "Catan"
  if (normalized.startsWith(wanted)) return 1; // "Catan Junior"
  if (normalized.split(/[\s:(-]+/).some((word) => word.startsWith(wanted))) return 2; // "7 Wonders: Catan"
  return 3; // lo demás que BGG encontró
}

/**
 * Ordena los candidatos por popularidad: primero los que más gente calificó en
 * BGG. Así, buscando "cata", Catan (146.000 votos) aparece antes que "Cata
 * Castors!" (50). El nombre exacto va siempre primero: si buscás "Azul", es
 * ese el que querés. Les agrega la foto, que la búsqueda de BGG no trae, y les
 * pone el nombre principal del juego.
 */
export function orderByPopularity(
  candidates: BggSearchResult[],
  popularity: Map<number, BggPopularity>,
  query: string,
): BggSearchResult[] {
  const votes = (result: BggSearchResult) => popularity.get(result.bggId)?.usersRated ?? 0;
  const isExact = (result: BggSearchResult) => matchScore(result.name, query) === 0;
  return candidates
    .map((result, index) => ({ result, index }))
    .sort(
      (a, b) =>
        Number(isExact(b.result)) - Number(isExact(a.result)) ||
        votes(b.result) - votes(a.result) ||
        a.index - b.index,
    )
    .slice(0, MAX_BGG_RESULTS)
    .map(({ result }) => {
      const details = popularity.get(result.bggId);
      return {
        ...result,
        name: details?.name ?? result.name,
        thumbnailUrl: details?.thumbnailUrl ?? null,
      };
    });
}

/** "3 a 4 jugadores", "2 jugadores", "1 jugador", o null si BGG no lo informa. */
export function describePlayers(min: number | null, max: number | null): string | null {
  if (min === null && max === null) return null;
  if (min === null || max === null || min === max) {
    const count = (min ?? max)!;
    return `${count} ${count === 1 ? "jugador" : "jugadores"}`;
  }
  return `${min} a ${max} jugadores`;
}

/** La línea de abajo del nombre: "1995 · 3 a 4 jugadores" (lo que haya). */
export function describeGame(game: {
  yearPublished: number | null;
  minPlayers?: number | null;
  maxPlayers?: number | null;
}): string {
  return [game.yearPublished, describePlayers(game.minPlayers ?? null, game.maxPlayers ?? null)]
    .filter((part) => part !== null)
    .join(" · ");
}

/**
 * La regla de no duplicar (HU-10): si el juego ya está en el catálogo con ese ID
 * de BGG, se usa el existente y no hace falta ni preguntarle a BGG.
 */
export async function addGameFromBgg<T>(
  bggId: number,
  deps: {
    findByBggId: (bggId: number) => Promise<T | null>;
    fetchDetails: (bggId: number) => Promise<BggGameDetails | null>;
    /** Guarda el juego; si otro lo guardó en el mismo instante, devuelve ese. */
    save: (details: BggGameDetails) => Promise<T>;
  },
): Promise<{ status: "existing" | "added"; game: T } | { status: "not-found" }> {
  const existing = await deps.findByBggId(bggId);
  if (existing) return { status: "existing", game: existing };

  const details = await deps.fetchDetails(bggId);
  if (!details) return { status: "not-found" };
  return { status: "added", game: await deps.save(details) };
}
