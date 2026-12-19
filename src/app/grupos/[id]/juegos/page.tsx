import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowUpDown, Globe, LayoutGrid, MinusCircle, Package } from "lucide-react";
import { AppLogo } from "@/components/app-logo";
import { cn } from "@/lib/utils";
import {
  CATEGORY_LABELS,
  type CatalogGame,
  GAME_CATEGORIES,
  type GameCategory,
  type GameSearch,
  describeGame,
  describePlayers,
  describePlayingTime,
  describeRemoved,
  getGamesByIds,
  searchGames,
} from "@/modules/catalogo";
import { UndoToast } from "../undo-toast";
import { addCatalogGameAction, addGameAction, restoreGamesAction } from "./actions";
import { BggResultRow } from "./bgg-result-row";
import { CategoryIcon, GameCover, GameThumbnail } from "./game-ui";
import { GameSearchInput, GameSearchInputFallback } from "./game-search-input";
import { RetryButton } from "./retry-button";

export const metadata: Metadata = { title: "Juegos" };

/**
 * Juegos (HU-10, bocetos 4a, 4b y 4c, y HU-34): los juegos del grupo ("Del
 * grupo", en su orden, con "Ordenar") y un solo buscador. Lo que buscás aparece
 * en tres partes: "Del grupo", "Ya está en CasiGano" (del catálogo compartido,
 * lo trajo otro grupo) y "En BoardGameGeek", con "Agregar". Cualquier miembro
 * puede agregar, ordenar y sacar (decidido por Santi el 2026-12-14).
 *
 * Las dos partes se distinguen a simple vista: lo de CasiGano es una grilla de
 * tapas, como una estantería (decidido por Santi el 2026-12-14), y cada tapa abre
 * la ficha del juego (HU-11); lo de BGG, una lista punteada (todavía no es
 * nuestro) con el logo de BGG en el título.
 *
 * Arriba de la grilla, un filtro por categoría (`?categoria=cooperativo`), pedido
 * por Santi el 2026-12-14 para cuando el catálogo crezca. Se combina con la búsqueda.
 *
 * El buscador y los resultados están en Suspense: leen la dirección (el grupo y
 * `?q=`), que solo se conoce al pedir la página.
 */
export default function GamesPage({ params, searchParams }: PageProps<"/grupos/[id]/juegos">) {
  return (
    <>
      <Suspense fallback={<GameSearchInputFallback />}>
        <GameSearchInput />
      </Suspense>
      <Suspense fallback={null}>
        <Results params={params} searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Results({
  params,
  searchParams,
}: Pick<PageProps<"/grupos/[id]/juegos">, "params" | "searchParams">) {
  const [{ id }, { q, categoria, sacados }] = await Promise.all([params, searchParams]);
  const query = typeof q === "string" ? q.trim() : "";
  const category = categoryFromSlug(categoria);
  const search = await searchGames(id, query);
  const toast = typeof sacados === "string" && <RemovedToast groupId={id} ids={sacados} />;

  if (search.groupIsEmpty && !query) {
    return (
      <>
        <EmptyCatalog groupId={id} />
        {toast}
      </>
    );
  }

  const byCategory = <T extends CatalogGame>(games: T[]) =>
    category ? games.filter((game) => game.category === category) : games;
  const catalog = byCategory(search.group);
  const elsewhere = byCategory(search.catalog);

  return (
    <>
      <section aria-labelledby="del-grupo" className="flex flex-col gap-2">
        <SectionTitle
          id="del-grupo"
          title="Del grupo"
          count={catalog.length}
          end={
            !query &&
            !search.groupIsEmpty && (
              <Link
                href={`/grupos/${id}/juegos/ordenar`}
                className="flex min-h-10 items-center gap-1.5 text-sm font-bold text-primary"
              >
                <ArrowUpDown aria-hidden className="size-4.5" />
                Ordenar
              </Link>
            )
          }
        />
        {!search.groupIsEmpty && <CategoryFilter groupId={id} query={query} current={category} />}
        {catalog.length > 0 ? (
          // Mosaico: dos columnas, cada tapa con su forma. Los juegos se reparten de a
          // uno por columna (izquierda, derecha…), así el orden del grupo se lee de
          // izquierda a derecha y de arriba abajo.
          <div className="grid grid-cols-2 items-start gap-3">
            {[0, 1].map((column) => (
              <ul key={column} className="flex flex-col gap-4">
                {catalog
                  .filter((_, index) => index % 2 === column)
                  .map((game, index) => (
                    <li key={game.id}>
                      <CatalogCard groupId={id} game={game} priority={index < 2} />
                    </li>
                  ))}
              </ul>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            {search.groupIsEmpty
              ? "Todavía no hay juegos en el grupo. Agregá el primero."
              : category && search.group.length > 0
                ? `Ningún juego ${CATEGORY_LABELS[category].toLowerCase()}${query ? " se llama así" : " todavía"}.`
                : "Ningún juego del grupo se llama así."}
          </p>
        )}
      </section>
      {elsewhere.length > 0 && <InCasiGano groupId={id} games={elsewhere} />}
      {search.bgg.status !== "skipped" && <BggResults groupId={id} bgg={search.bgg} />}
      {toast}
    </>
  );
}

/**
 * "Ya está en CasiGano" (HU-34): al buscar, los juegos del catálogo compartido
 * que el grupo no tiene (los trajo otro grupo, o este los sacó). "Agregar" lo
 * suma a la lista del grupo, primero, sin preguntarle a BGG.
 */
function InCasiGano({ groupId, games }: { groupId: string; games: CatalogGame[] }) {
  return (
    <section aria-labelledby="en-casigano" className="flex flex-col gap-2">
      <SectionTitle
        id="en-casigano"
        icon={<AppLogo size={22} className="size-5.5" />}
        title="Ya está en CasiGano"
      />
      <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        {games.map((game) => (
          <li key={game.id}>
            <BggResultRow
              name={game.name}
              detail={describeGame(game)}
              thumbnail={
                <GameThumbnail name={game.name} url={game.thumbnailUrl ?? game.imageUrl} />
              }
              action={addCatalogGameAction.bind(null, groupId, game.id)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** "Sacaste Codenames · Deshacer" (HU-34), al volver de "Ordenar" después de sacar con el −. */
async function RemovedToast({ groupId, ids }: { groupId: string; ids: string }) {
  const gameIds = ids.split(",").filter(Boolean).slice(0, 50);
  const games = await getGamesByIds(gameIds);
  if (games.length === 0) return null;
  const names = gameIds.flatMap((gameId) => games.find((game) => game.id === gameId)?.name ?? []);
  return (
    <UndoToast
      key={ids}
      message={describeRemoved(names)}
      icon={<MinusCircle aria-hidden className="size-4.5 flex-none" />}
      undoAction={restoreGamesAction.bind(null, groupId, gameIds)}
    />
  );
}

/** Las categorías en la dirección, en castellano: `?categoria=equipos`. */
const CATEGORY_SLUGS: Record<GameCategory, string> = {
  COMPETITIVE: "competitivo",
  TEAMS: "equipos",
  COOPERATIVE: "cooperativo",
};

function categoryFromSlug(slug: string | string[] | undefined): GameCategory | null {
  return GAME_CATEGORIES.find((category) => CATEGORY_SLUGS[category] === slug) ?? null;
}

/** Cortos, para que las cuatro opciones entren en el ancho de un celular. */
const FILTER_LABELS: Record<GameCategory, string> = {
  COMPETITIVE: "Competitivo",
  TEAMS: "Equipos",
  COOPERATIVE: "Cooperativo",
};

/**
 * El filtro por categoría: "Todos" y las tres categorías. Son links (no botones):
 * el filtro queda en la dirección y se combina con lo que estés buscando.
 */
function CategoryFilter({
  groupId,
  query,
  current,
}: {
  groupId: string;
  query: string;
  current: GameCategory | null;
}) {
  const href = (category: GameCategory | null) => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (category) params.set("categoria", CATEGORY_SLUGS[category]);
    const search = params.toString();
    return `/grupos/${groupId}/juegos${search ? `?${search}` : ""}`;
  };
  const options = [null, ...GAME_CATEGORIES] as const;

  return (
    <nav aria-label="Filtrar por categoría">
      <ul className="flex gap-1 rounded-full bg-secondary p-1">
        {options.map((category) => {
          const active = category === current;
          const label = category ? FILTER_LABELS[category] : "Todos";
          const iconClass = cn("size-5 flex-none", active ? "text-gold" : "text-primary");
          return (
            // La elegida se agranda y muestra su nombre; las otras, solo el ícono.
            <li key={category ?? "todos"} className={active ? "flex-1" : "flex-none"}>
              <Link
                href={href(category)}
                replace
                scroll={false}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-10 items-center justify-center gap-1.5 rounded-full text-sm font-bold transition-colors",
                  active
                    ? "bg-primary px-4 text-primary-foreground shadow-md"
                    : "w-12 text-primary active:bg-card",
                )}
              >
                {category ? (
                  <CategoryIcon category={category} className={iconClass} />
                ) : (
                  <LayoutGrid aria-hidden className={iconClass} />
                )}
                <span className={active ? undefined : "sr-only"}>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** El título de cada parte: ícono, nombre y cuántos hay (y, en BGG, su logo a la derecha). */
function SectionTitle({
  id,
  icon,
  title,
  count,
  end,
}: {
  id: string;
  icon?: React.ReactNode;
  title: string;
  count?: number;
  end?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-8 items-center gap-2">
      {icon}
      <h2 id={id} className="text-lg font-bold">
        {title}
      </h2>
      {count !== undefined && count > 0 && (
        <span className="rounded-full bg-secondary px-2 text-sm font-semibold text-primary">
          {count}
        </span>
      )}
      {end && <span className="ml-auto">{end}</span>}
    </div>
  );
}

/** Algunos conocidos para el primer juego: tocarlos lo busca. */
const SUGGESTIONS = ["Catan", "Carcassonne", "Azul", "Ticket to Ride", "Dixit"];

/** 4a: el catálogo todavía no tiene juegos. */
function EmptyCatalog({ groupId }: { groupId: string }) {
  return (
    <section className="flex flex-col items-center gap-3 px-2 pt-6 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-secondary">
        <Package aria-hidden className="size-8 text-primary" />
      </span>
      <h2 className="text-2xl font-bold">Todavía no hay juegos</h2>
      <p className="text-muted-foreground">
        Buscá el primero por su nombre: lo traemos de BoardGameGeek con su foto y sus datos.
      </p>
      <div className="mt-2 flex flex-col items-center gap-2">
        <span className="text-sm font-semibold text-muted-foreground">Probá con</span>
        <ul className="flex flex-wrap justify-center gap-2">
          {SUGGESTIONS.map((name) => (
            <li key={name}>
              <Link
                href={`/grupos/${groupId}/juegos?${new URLSearchParams({ q: name })}`}
                replace
                scroll={false}
                className="flex min-h-10 items-center rounded-full border border-primary/25 bg-card px-4 text-sm font-semibold text-primary"
              >
                {name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * Una tapa del mosaico: la foto, el nombre y "3 a 4 · 1 h". Toda la tarjeta es
 * el link a la ficha del juego (HU-11).
 */
function CatalogCard({
  groupId,
  game,
  priority,
}: {
  groupId: string;
  game: CatalogGame;
  priority: boolean;
}) {
  const detail = [
    describePlayers(game.minPlayers, game.maxPlayers),
    describePlayingTime(game.playingTime),
  ]
    .filter((part) => part !== null)
    .join(" · ");
  return (
    <Link
      href={`/grupos/${groupId}/juegos/${game.id}`}
      className="group flex flex-col gap-1.5 rounded-xl outline-offset-4"
    >
      <GameCover
        name={game.name}
        imageUrl={game.imageUrl}
        thumbnailUrl={game.thumbnailUrl}
        // Dos columnas en el celular: cada tapa ocupa media pantalla (hasta 220 px).
        sizes="(max-width: 480px) 50vw, 220px"
        priority={priority}
        className="shadow-sm transition-transform group-active:scale-[0.98]"
      />
      <span className="line-clamp-2 leading-tight font-semibold">{game.name}</span>
      {detail && <span className="-mt-1 text-sm text-muted-foreground">{detail}</span>}
    </Link>
  );
}

function BggResults({
  groupId,
  bgg,
}: {
  groupId: string;
  bgg: Exclude<GameSearch["bgg"], { status: "skipped" }>;
}) {
  return (
    <section aria-labelledby="en-bgg" className="flex flex-col gap-2">
      <SectionTitle
        id="en-bgg"
        icon={<Globe aria-hidden className="size-5 text-muted-foreground" />}
        title="En BoardGameGeek"
      />
      {bgg.status === "unavailable" ? (
        // 4c: aviso discreto, en gris y sin caja roja. No es un error tuyo.
        <div className="flex items-center gap-2">
          <p role="status" className="flex-1 text-sm text-muted-foreground">
            BGG no está respondiendo. Probá de nuevo en un rato.
          </p>
          <RetryButton />
        </div>
      ) : bgg.results.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Tampoco hay juegos con ese nombre en BoardGameGeek.
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-dashed divide-border overflow-hidden rounded-2xl border border-dashed border-primary/25 bg-secondary/40">
          {bgg.results.map((result) => (
            <li key={result.bggId}>
              <BggResultRow
                name={result.name}
                detail={describeGame(result)}
                thumbnail={<GameThumbnail name={result.name} url={result.thumbnailUrl} />}
                action={addGameAction.bind(null, groupId, result.bggId)}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
