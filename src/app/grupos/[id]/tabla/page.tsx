import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowDown, ChevronRight, Crown, Trophy } from "lucide-react";
import { Avatar } from "@/components/top-bar";
import { cn } from "@/lib/utils";
import { type StandingView, type StandingsOrder, getStandings } from "@/modules/estadisticas";
import { GameThumbnail } from "../juegos/game-ui";
import { NewMatchLink } from "../partidas/match-cards";
import { joinNames, Podium } from "../partidas/match-result";
import { StandingsSkeleton } from "../skeletons";
import { GamePicker } from "./game-picker";

export const metadata: Metadata = { title: "Tabla" };

/**
 * La tabla de posiciones (HU-24, boceto B "con el podio", elegido por Santi el
 * 2026-12-16, docs/bocetos/sprint-03-tabla.md): arriba el podio de escalones con
 * los tres primeros, abajo la tabla completa (desde el 1.º, pedido por Santi el
 * 2026-12-17: con el podio solo se perdía; antes arrancaba en el 4.º), y al pie los que todavía no
 * jugaron.
 *
 * Porcentaje de victorias (pedido por Santi el 2026-12-17, boceto A de
 * docs/bocetos/sprint-03-cargando-y-porcentaje.md): una columna "%" y, debajo de
 * los puntos del podio, el porcentaje. Tocando "%" se ordena por porcentaje
 * (`?orden=porcentaje`, el podio también); tocando "Pts", por puntos, como siempre.
 *
 * Tabla por juego (HU-25, boceto B de docs/bocetos/sprint-03-tabla-por-juego.md,
 * elegido por Santi el 2026-12-19): el botón "Todos los juegos" abre una hoja para
 * elegir el juego (`?juego=<id>`, que se mantiene al ordenar). Con un juego, todo
 * se calcula solo con sus partidas, debajo del botón va "Catan · cuentan 5
 * partidas" y al pie, "No jugaron Catan: …". No se recuerda: al volver a la
 * pestaña desde la barra de abajo, se ve la de todos los juegos (Santi).
 *
 * Puntos de victoria (boceto 3 · B de docs/bocetos/sprint-03-prueba-22.md, elegido
 * por Santi el 2026-12-22): con un juego elegido y si alguien cargó PV en ese juego,
 * una columna "PV" entre "%" y "Pts" con el total de cada uno ("–" si no tiene
 * ninguna partida con PV). Tocando "PV" se ordena por el total (`?orden=pv`, el
 * podio también).
 */
export default function StandingsPage({ params, searchParams }: PageProps<"/grupos/[id]/tabla">) {
  return (
    <Suspense fallback={<StandingsSkeleton />}>
      <Standings params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Standings({ params, searchParams }: PageProps<"/grupos/[id]/tabla">) {
  const [{ id }, { orden, juego }] = await Promise.all([params, searchParams]);
  const requested: StandingsOrder =
    orden === "porcentaje" ? "winRate" : orden === "pv" ? "victoryPoints" : "points";
  const standings = await getStandings(id, requested, typeof juego === "string" ? juego : null);
  if (!standings) notFound();
  const { rows, notPlayed, matchesCounted, allMatchesCounted, games, game, canManage } = standings;
  // Por PV solo si se ve la columna: si no, por puntos.
  const { order, showVictoryPoints } = standings;
  const href = (target: StandingsOrder, gameId: string | null) => standingsHref(id, target, gameId);

  if (rows.length === 0) {
    return (
      <section className="flex flex-1 flex-col items-center justify-center gap-3 px-2 text-center">
        <span className="flex size-20 items-center justify-center rounded-full bg-secondary">
          <Trophy aria-hidden className="size-10 text-primary" />
        </span>
        <h2 className="text-2xl font-bold">Todavía no hay posiciones</h2>
        <p className="text-muted-foreground">
          La tabla se arma sola cuando terminen la primera partida.
        </p>
        {canManage && (
          <div className="mt-1 w-full">
            <NewMatchLink groupId={id} />
          </div>
        )}
      </section>
    );
  }

  const podium = rows.slice(0, 3);

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-3xl font-bold">Tabla</h2>
      <GamePicker
        games={games}
        selected={game}
        allMatches={allMatchesCounted}
        hrefFor={Object.fromEntries([
          ["", href(order, null)],
          ...games.map((option) => [option.id, href(order, option.id)]),
        ])}
      />
      {game && (
        <p className="-mt-1 flex items-center gap-2 text-sm text-muted-foreground">
          <GameThumbnail
            name={game.name}
            url={game.thumbnailUrl}
            className="size-7 rounded-md text-[10px]"
          />
          <span>
            <span className="font-bold text-foreground">{game.name}</span> ·{" "}
            {matchesCounted === 1 ? "cuenta 1 partida" : `cuentan ${matchesCounted} partidas`}
          </span>
        </p>
      )}
      <Podium
        participants={podium.map((row) => ({
          playerId: row.playerId,
          name: row.name,
          position: row.position,
          caption: `${row.points === 1 ? "1 pt" : `${row.points} pts`} · ${row.winPercentage} %`,
          href: `/grupos/${id}/tabla/${row.playerId}`,
        }))}
      />
      <StandingsTable
        rows={rows}
        order={order}
        sortHref={(target) => href(target, game?.id ?? null)}
        profileBase={`/grupos/${id}/tabla`}
        victoryPointsOf={showVictoryPoints && game ? game.name : null}
      />
      {notPlayed.length > 0 && (
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">
            {game ? `No jugaron ${game.name}:` : "Todavía no jugaron:"}
          </span>{" "}
          {joinNames(notPlayed)}.
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        {matchesCounted === 1
          ? "Cuenta 1 partida finalizada"
          : `Cuentan ${matchesCounted} partidas finalizadas`}{" "}
        (las cooperativas no suman).{" "}
        {order === "winRate"
          ? "Ordenada por % de victorias; con el mismo %, va primero el que ganó más."
          : order === "victoryPoints"
            ? "Ordenada por PV; con los mismos PV, por puntos de tabla."
            : "Empate en puntos: más victorias; después, menos partidas jugadas."}
      </p>
    </div>
  );
}

/**
 * La dirección de la Tabla con un orden y un juego (null = todos los juegos).
 * Sin nada, la de siempre: por puntos y de todos los juegos.
 */
function standingsHref(groupId: string, order: StandingsOrder, gameId: string | null) {
  const query = new URLSearchParams();
  if (order === "winRate") query.set("orden", "porcentaje");
  if (order === "victoryPoints") query.set("orden", "pv");
  if (gameId) query.set("juego", gameId);
  const search = query.toString();
  return `/grupos/${groupId}/tabla${search ? `?${search}` : ""}`;
}

/**
 * El encabezado de una columna que ordena ("%" o "Pts"): un link a la misma
 * pantalla con el orden en la dirección. El que está ordenando lleva la flechita.
 */
function SortHeader({
  href,
  active,
  title,
  children,
  className,
}: {
  href: string;
  active: boolean;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <th scope="col" aria-sort={active ? "descending" : undefined} className={className}>
      <Link
        href={href}
        replace
        scroll={false}
        aria-label={`Ordenar por ${title.toLowerCase()}`}
        className={cn(
          "inline-flex h-8 items-center gap-0.5",
          active ? "text-primary" : "underline decoration-dotted underline-offset-2",
        )}
      >
        {children}
        {active && <ArrowDown aria-hidden className="size-3" />}
      </Link>
    </th>
  );
}

/**
 * La tabla completa: puesto, jugador, partidas jugadas, ganadas, %, PV (con un
 * juego elegido, si alguien los cargó) y puntos.
 */
function StandingsTable({
  rows,
  order,
  sortHref,
  profileBase,
  victoryPointsOf,
}: {
  rows: StandingView[];
  order: StandingsOrder;
  /** Adónde lleva tocar un nombre: el perfil es `${profileBase}/<jugador>` (HU-28). */
  profileBase: string;
  /** La dirección de la tabla ordenada de otra forma (con el mismo juego). */
  sortHref: (order: StandingsOrder) => string;
  /** El juego elegido, si va la columna PV; null si no va. */
  victoryPointsOf: string | null;
}) {
  // Con la columna PV, las demás se angostan para que el nombre no quede en "To…".
  const pv = victoryPointsOf !== null;
  return (
    <div className="flex flex-col gap-1.5">
      <table className="w-full overflow-hidden rounded-2xl border border-border bg-card text-sm">
        <caption className="sr-only">Tabla de posiciones</caption>
        <thead>
          <tr className="h-8 bg-background text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
            <th scope="col" className={cn("pl-3 text-left", pv ? "w-10" : "w-12")}>
              #
            </th>
            <th scope="col" className="text-left">
              Jugador
            </th>
            <th scope="col" className={cn("text-center", pv ? "w-7" : "w-10")}>
              <abbr title="Partidas jugadas" className="no-underline">
                PJ
              </abbr>
            </th>
            <th scope="col" className={cn("text-center", pv ? "w-7" : "w-10")}>
              <abbr title="Ganadas" className="no-underline">
                G
              </abbr>
            </th>
            <SortHeader
              href={sortHref("winRate")}
              active={order === "winRate"}
              title="Porcentaje de victorias"
              className={cn("text-center", pv ? "w-12" : "w-14")}
            >
              %
            </SortHeader>
            {victoryPointsOf && (
              <SortHeader
                href={sortHref("victoryPoints")}
                active={order === "victoryPoints"}
                title="Puntos de victoria"
                className="w-10 text-center"
              >
                PV
              </SortHeader>
            )}
            <SortHeader
              href={sortHref("points")}
              active={order === "points"}
              title="Puntos de tabla"
              className={cn("pr-3 text-right", pv ? "w-10" : "w-14")}
            >
              Pts
            </SortHeader>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.playerId}
              className={cn("h-12 border-t border-border", row.isMe && "bg-gold/15")}
            >
              <td className="pl-3">
                <span
                  className={cn(
                    "flex size-7 items-center justify-center rounded-full text-xs font-bold",
                    row.position === 1
                      ? "bg-gold text-gold-foreground"
                      : "bg-secondary text-primary",
                  )}
                >
                  {row.position}
                </span>
              </td>
              <th scope="row" className="max-w-0 text-left font-bold">
                {/* Tocar el nombre abre su perfil (HU-28): la flechita gris lo avisa. */}
                <Link
                  href={`${profileBase}/${row.playerId}`}
                  className="flex h-12 items-center gap-1.5 pr-1"
                >
                  {/* La foto chica (docs/bocetos/sprint-03-fotos.md, opciÃ³n 3B). */}
                  <Avatar
                    name={row.name}
                    playerId={row.playerId}
                    tone={row.isGuest ? "soft" : "primary"}
                    className="mr-0.5 size-7 text-[10px]"
                  />
                  <span className="truncate">{row.name}</span>
                  {row.position === 1 && (
                    <Crown aria-hidden className="size-4 flex-none fill-gold text-[#C9A400]" />
                  )}
                  {row.isMe && <span className="sr-only">(vos)</span>}
                  <ChevronRight
                    aria-hidden
                    className="ml-auto size-4 flex-none text-muted-foreground/50"
                  />
                </Link>
              </th>
              <td className="text-center text-muted-foreground">{row.played}</td>
              <td className="text-center text-muted-foreground">{row.wins}</td>
              <td
                className={cn(
                  "text-center",
                  order === "winRate"
                    ? "font-heading text-lg font-bold text-primary"
                    : "font-semibold text-primary",
                )}
              >
                {row.winPercentage}&nbsp;%
              </td>
              {victoryPointsOf && (
                <td
                  className={cn(
                    "text-center text-primary",
                    order === "victoryPoints" ? "font-heading text-lg font-bold" : "font-semibold",
                  )}
                >
                  {row.victoryPoints ?? "–"}
                </td>
              )}
              <td
                className={cn(
                  "pr-3 text-right text-primary",
                  order === "points" ? "font-heading text-lg font-bold" : "font-semibold",
                )}
              >
                {row.points}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-xs text-muted-foreground">
        {victoryPointsOf
          ? `PJ: partidas jugadas · G: ganadas · %: de victorias · PV: puntos de victoria sumados en todas sus partidas de ${victoryPointsOf} · Pts: puntos de tabla. Tocá %, PV o Pts para ordenar.`
          : "PJ: partidas jugadas · G: ganadas · %: de victorias · Pts: puntos de tabla. Tocá % o Pts para ordenar."}
      </p>
    </div>
  );
}
