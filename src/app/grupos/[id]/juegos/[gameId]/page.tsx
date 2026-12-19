import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronDown, ChevronLeft, Clock, ExternalLink, Users } from "lucide-react";
import {
  CATEGORY_DESCRIPTIONS,
  CATEGORY_LABELS,
  describePlayers,
  describePlayingTime,
  getGame,
  splitDescription,
} from "@/modules/catalogo";
import { removeGameAction } from "../actions";
import { CategoryIcon, GameCover } from "../game-ui";
import { RemoveGameButton } from "./remove-game-button";

export const metadata: Metadata = { title: "Juego" };

/**
 * La ficha de un juego (HU-11): se abre al tocar una tapa en Juegos. Foto, nombre,
 * año, jugadores, duración y categoría (HU-12), con el link a su página en BGG
 * (el logo "Powered by BGG" lo pone el layout de Juegos, al fondo). Es una página propia
 * (decidido por Santi el 2026-12-14): el "atrás" del celular funciona y, más
 * adelante, acá van "Nueva partida" y la tabla de ese juego.
 *
 * La categoría se muestra pero no se cambia: sale de BGG, y cada partida elige
 * cómo se juega esa vez (decidido por Santi el 2026-12-14).
 *
 * Al final, si el juego está en la lista del grupo, "Sacar del grupo" (HU-34).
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
  const photo = game.imageUrl ?? game.thumbnailUrl;
  const description = splitDescription(game.description);

  // Todo en un solo bloque: al abrir la ficha, Next lleva a la vista el primer
  // elemento de la página, y así ese elemento incluye el link para volver.
  return (
    <div className="flex flex-col gap-4">
      <Link
        href={`/grupos/${id}/juegos`}
        className="-mt-2 -ml-2 flex min-h-10 items-center gap-0.5 self-start pr-3 text-sm font-semibold text-primary"
      >
        <ChevronLeft aria-hidden className="size-5" />
        Juegos
      </Link>

      <section aria-labelledby="nombre-del-juego" className="flex flex-col gap-4">
        {photo ? (
          // La foto entera, con su forma y sin fondo detrás (pedido por Santi el
          // 2026-12-14): las cajas no son todas iguales. `width` y `height` solo
          // reservan lugar; `h-auto` deja que mande la forma de la foto.
          <div className="flex justify-center">
            <Image
              src={photo}
              alt=""
              width={448}
              height={448}
              sizes="(max-width: 480px) 100vw, 448px"
              priority
              className="h-auto max-h-[70vh] w-auto max-w-full rounded-xl object-contain shadow-sm"
            />
          </div>
        ) : (
          <GameCover
            name={game.name}
            imageUrl={null}
            thumbnailUrl={null}
            sizes="448px"
            className="aspect-[4/3]"
          />
        )}
        <div className="flex flex-col gap-1">
          <h2 id="nombre-del-juego" className="text-2xl leading-tight font-bold">
            {game.name}
          </h2>
          {game.yearPublished && (
            <p className="text-muted-foreground">Publicado en {game.yearPublished}</p>
          )}
        </div>
        {description && <Description {...description} />}

        <dl className="grid grid-cols-2 gap-2">
          {players && (
            <Fact
              icon={<Users aria-hidden className={iconClass} />}
              label="Jugadores"
              value={players}
            />
          )}
          {time && (
            <Fact
              icon={<Clock aria-hidden className={iconClass} />}
              label="Duración"
              value={time}
            />
          )}
          <Fact
            icon={<CategoryIcon category={game.category} className={iconClass} />}
            label="Categoría"
            value={CATEGORY_LABELS[game.category]}
            note={CATEGORY_DESCRIPTIONS[game.category]}
            wide
          />
        </dl>
      </section>

      <div className="flex justify-center">
        <a
          href={`https://boardgamegeek.com/boardgame/${game.bggId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-10 items-center gap-1.5 text-sm font-semibold text-primary"
        >
          Ver en BoardGameGeek
          <ExternalLink aria-hidden className="size-4" />
        </a>
      </div>
      {game.inGroup && (
        <RemoveGameButton gameName={game.name} action={removeGameAction.bind(null, id, game.id)} />
      )}
    </div>
  );
}

const iconClass = "size-5 flex-none text-primary";

/**
 * La descripción de BGG (pedida por Santi el 2026-12-14): el primer párrafo y el
 * resto detrás de "Leer más". Llega en inglés; las de los juegos que ya estaban se
 * tradujeron a mano (decidido por Santi el 2026-12-14). Es un `<details>`: se abre
 * sin JavaScript.
 */
function Description({ intro, more }: { intro: string; more: string[] }) {
  const paragraph = "whitespace-pre-line";
  return (
    <div className="flex flex-col gap-2 text-sm leading-relaxed text-foreground/85">
      <p className={paragraph}>{intro}</p>
      {more.length > 0 && (
        <details className="group">
          <summary className="flex min-h-10 w-fit cursor-pointer list-none items-center gap-1 font-semibold text-primary [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">Leer más</span>
            <span className="hidden group-open:inline">Leer menos</span>
            <ChevronDown
              aria-hidden
              className="size-4 transition-transform group-open:rotate-180"
            />
          </summary>
          <div className="flex flex-col gap-2">
            {more.map((text, index) => (
              <p key={index} className={paragraph}>
                {text}
              </p>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

function Fact({
  icon,
  label,
  value,
  note,
  wide,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  note?: string;
  wide?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-2.5 rounded-xl border border-border bg-card px-3 py-2.5 ${wide ? "col-span-2" : ""}`}
    >
      {icon}
      <div className="flex min-w-0 flex-col">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="font-semibold">{value}</dd>
        {note && <dd className="text-sm text-muted-foreground">{note}</dd>}
      </div>
    </div>
  );
}
