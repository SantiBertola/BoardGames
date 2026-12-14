import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronLeft, Clock, ExternalLink, Users } from "lucide-react";
import {
  CATEGORY_DESCRIPTIONS,
  CATEGORY_LABELS,
  GAME_CATEGORIES,
  describePlayers,
  describePlayingTime,
  getGame,
} from "@/modules/catalogo";
import { changeCategoryAction } from "../actions";
import { GameCover, PoweredByBgg } from "../game-ui";
import { CategoryPicker } from "./category-picker";

export const metadata: Metadata = { title: "Juego" };

/**
 * La ficha de un juego (HU-11): se abre al tocar una tapa en Juegos. Foto, nombre,
 * año, jugadores, duración y categoría (HU-12), con el link a su página en BGG y
 * el logo "Powered by BGG" (condición de uso de la API). Es una página propia
 * (decidido por Santi el 2026-12-14): el "atrás" del celular funciona y, más
 * adelante, acá van "Nueva partida" y la tabla de ese juego.
 */
export default function GamePage({ params }: PageProps<"/grupos/[id]/juegos/[gameId]">) {
  return (
    <Suspense fallback={null}>
      <GameDetail params={params} />
    </Suspense>
  );
}

async function GameDetail({ params }: Pick<PageProps<"/grupos/[id]/juegos/[gameId]">, "params">) {
  const { id, gameId } = await params;
  const game = await getGame(id, gameId);
  if (!game) notFound();

  const players = describePlayers(game.minPlayers, game.maxPlayers);
  const time = describePlayingTime(game.playingTime);

  return (
    <>
      <Link
        href={`/grupos/${id}/juegos`}
        className="-mt-2 -ml-2 flex min-h-10 items-center gap-0.5 self-start pr-3 text-sm font-semibold text-primary"
      >
        <ChevronLeft aria-hidden className="size-5" />
        Juegos
      </Link>

      <section aria-labelledby="nombre-del-juego" className="flex flex-col gap-4">
        <GameCover
          name={game.name}
          imageUrl={game.imageUrl}
          thumbnailUrl={game.thumbnailUrl}
          sizes="(max-width: 480px) 100vw, 448px"
          priority
          className="aspect-[4/3] border border-border shadow-xs"
        />
        <div className="flex flex-col gap-1">
          <h2 id="nombre-del-juego" className="text-2xl leading-tight font-bold">
            {game.name}
          </h2>
          {game.yearPublished && (
            <p className="text-muted-foreground">Publicado en {game.yearPublished}</p>
          )}
        </div>

        {(players || time) && (
          <dl className="grid grid-cols-2 gap-2">
            {players && <Fact icon={Users} label="Jugadores" value={players} />}
            {time && <Fact icon={Clock} label="Duración" value={time} />}
          </dl>
        )}
      </section>

      <section aria-labelledby="categoria" className="flex flex-col gap-2">
        <h3 id="categoria" className="text-lg font-bold">
          Categoría
        </h3>
        {game.canChangeCategory ? (
          <>
            <p className="text-sm text-muted-foreground">
              Define cómo se cargan los resultados. Vale para todos los grupos.
            </p>
            <CategoryPicker
              options={GAME_CATEGORIES.map((value) => ({
                value,
                label: CATEGORY_LABELS[value],
                description: CATEGORY_DESCRIPTIONS[value],
              }))}
              current={game.category}
              action={changeCategoryAction.bind(null, id, game.id)}
            />
          </>
        ) : (
          // Con partidas ya no se cambia (HU-12): cambiaría cómo se leen sus resultados.
          <div className="rounded-xl border border-border bg-card px-3 py-2">
            <p className="font-semibold">{CATEGORY_LABELS[game.category]}</p>
            <p className="text-sm text-muted-foreground">
              {CATEGORY_DESCRIPTIONS[game.category]} Ya tiene partidas, así que no se puede cambiar.
            </p>
          </div>
        )}
      </section>

      <footer className="flex flex-col items-center gap-2 pt-2">
        <a
          href={`https://boardgamegeek.com/boardgame/${game.bggId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-10 items-center gap-1.5 text-sm font-semibold text-primary"
        >
          Ver en BoardGameGeek
          <ExternalLink aria-hidden className="size-4" />
        </a>
        <PoweredByBgg />
      </footer>
    </>
  );
}

function Fact({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-border bg-card px-3 py-2.5">
      <Icon aria-hidden className="size-5 flex-none text-primary" />
      <div className="flex min-w-0 flex-col">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="font-semibold">{value}</dd>
      </div>
    </div>
  );
}
