import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Globe, Package } from "lucide-react";
import { AppLogo } from "@/components/app-logo";
import { Avatar } from "@/components/top-bar";
import { type CatalogGame, type GameSearch, describeGame, searchGames } from "@/modules/catalogo";
import { addGameAction } from "./actions";
import { BggResultRow } from "./bgg-result-row";
import { GameSearchInput, GameSearchInputFallback } from "./game-search-input";
import { RetryButton } from "./retry-button";

export const metadata: Metadata = { title: "Juegos" };

/**
 * Juegos (HU-10, bocetos 4a, 4b y 4c): el catálogo, que es compartido entre todos
 * los grupos, y un solo buscador. Lo que buscás aparece en dos partes: primero
 * "En CasiGano" (lo que ya está en el catálogo) y debajo "En BoardGameGeek", con
 * "Agregar". Cualquier miembro puede agregar (decidido por Santi el 2026-12-14).
 *
 * Las dos partes se distinguen a simple vista: lo de CasiGano es una lista firme;
 * lo de BGG, una lista punteada (todavía no es nuestro) con el logo de BGG en el título.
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
  const [{ id }, { q }] = await Promise.all([params, searchParams]);
  const query = typeof q === "string" ? q.trim() : "";
  const search = await searchGames(query);

  if (search.catalogIsEmpty && !query) return <EmptyCatalog groupId={id} />;

  return (
    <>
      <section aria-labelledby="en-casigano" className="flex flex-col gap-2">
        <SectionTitle
          id="en-casigano"
          icon={<AppLogo size={22} className="size-5.5" />}
          title="En CasiGano"
          count={search.catalog.length}
        />
        {search.catalog.length > 0 ? (
          <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
            {search.catalog.map((game) => (
              <li key={game.id}>
                <CatalogRow game={game} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">
            {search.catalogIsEmpty
              ? "Todavía no hay juegos en CasiGano. Agregá el primero desde BGG."
              : "Ningún juego del catálogo se llama así."}
          </p>
        )}
      </section>
      {search.bgg.status === "skipped" ? (
        // Sin búsqueda en BGG, el logo va al final de la lista (condición de uso de BGG).
        <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          Datos de juegos: <PoweredByBgg />
        </p>
      ) : (
        <BggResults groupId={id} bgg={search.bgg} />
      )}
    </>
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
  icon: React.ReactNode;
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
      <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
        Los datos vienen de <PoweredByBgg />
      </p>
    </section>
  );
}

/** La foto chica del juego; si no tiene, sus iniciales. */
function GameThumbnail({ name, url }: { name: string; url: string | null | undefined }) {
  return url ? (
    // `unoptimized`: la imagen viene directo de BGG (ya es chica), sin pasar por Vercel.
    <Image
      src={url}
      alt=""
      width={48}
      height={48}
      unoptimized
      className="size-12 flex-none rounded-lg bg-secondary object-cover"
    />
  ) : (
    <Avatar name={name} tone="soft" className="size-12 rounded-lg text-sm" />
  );
}

function CatalogRow({ game }: { game: CatalogGame }) {
  const detail = describeGame(game);
  return (
    <div className="flex min-h-16 items-center gap-3 px-3 py-2">
      <GameThumbnail name={game.name} url={game.thumbnailUrl} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-semibold">{game.name}</span>
        {detail && <span className="text-sm text-muted-foreground">{detail}</span>}
      </span>
    </div>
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
        end={<PoweredByBgg />}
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

/**
 * "Powered by BGG": condición de uso de la API de BGG para las apps públicas.
 * El logo oficial (de la carpeta que enlaza boardgamegeek.com/using_the_xml_api),
 * legible y con link a BGG.
 */
function PoweredByBgg() {
  return (
    <a
      href="https://boardgamegeek.com"
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-8 items-center"
    >
      <Image src="/bgg/powered-by-bgg-rgb.svg" alt="Powered by BGG" width={99} height={22} />
    </a>
  );
}
