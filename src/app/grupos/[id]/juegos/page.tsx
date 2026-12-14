import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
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
      <PoweredByBgg />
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

  if (search.catalogIsEmpty && !query) return <EmptyCatalog />;

  return (
    <>
      <section aria-labelledby="en-casigano" className="flex flex-col gap-2">
        <h2 id="en-casigano" className="font-semibold text-muted-foreground">
          En CasiGano
        </h2>
        {search.catalog.length > 0 ? (
          <ul className={listClass}>
            {search.catalog.map((game) => (
              <li key={game.id}>
                <CatalogRow game={game} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">
            {search.catalogIsEmpty
              ? "Todavía no hay juegos en CasiGano."
              : "Ningún juego del catálogo se llama así."}
          </p>
        )}
      </section>
      {search.bgg.status !== "skipped" && <BggResults groupId={id} bgg={search.bgg} />}
    </>
  );
}

const listClass =
  "flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card";

/** 4a: el catálogo todavía no tiene juegos. */
function EmptyCatalog() {
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-2 px-2 text-center">
      <h2 className="text-2xl font-bold">Todavía no hay juegos</h2>
      <p className="text-muted-foreground">
        Buscá el primero por su nombre: lo traemos de BoardGameGeek con su foto y sus datos.
      </p>
    </section>
  );
}

function CatalogRow({ game }: { game: CatalogGame }) {
  const detail = describeGame(game);
  return (
    <div className="flex min-h-16 items-center gap-3 px-4 py-2">
      {game.thumbnailUrl ? (
        // `unoptimized`: la imagen viene directo de BGG (ya es chica), sin pasar por Vercel.
        <Image
          src={game.thumbnailUrl}
          alt=""
          width={40}
          height={40}
          unoptimized
          className="size-10 flex-none rounded-lg bg-secondary object-cover"
        />
      ) : (
        <Avatar name={game.name} tone="soft" className="rounded-lg text-xs" />
      )}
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
      <h2 id="en-bgg" className="font-semibold text-muted-foreground">
        En BoardGameGeek
      </h2>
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
        <ul className={listClass}>
          {bgg.results.map((result) => (
            <li key={result.bggId}>
              <BggResultRow
                name={result.name}
                detail={describeGame(result)}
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
      className="mt-auto self-center p-2"
    >
      <Image src="/bgg/powered-by-bgg-rgb.svg" alt="Powered by BGG" width={135} height={30} />
    </a>
  );
}
