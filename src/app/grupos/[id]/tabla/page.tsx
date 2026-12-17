import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowDown, Crown, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { type StandingView, type StandingsOrder, getStandings } from "@/modules/estadisticas";
import { NewMatchLink } from "../partidas/match-cards";
import { joinNames, Podium } from "../partidas/match-result";
import { StandingsSkeleton } from "../skeletons";

export const metadata: Metadata = { title: "Tabla" };

/**
 * La tabla de posiciones (HU-24, boceto B "con el podio", elegido por Santi el
 * 2026-12-16, docs/bocetos/sprint-03-tabla.md): arriba el podio de escalones con
 * los tres primeros, abajo la tabla completa (desde el 1.º, pedido por Santi el
 * 2026-12-17: con el podio solo se perdía; antes arrancaba en el 4.º), y al pie los que todavía no
 * jugaron. El filtro por juego (HU-25) se ve apagado, como lugar reservado.
 *
 * Porcentaje de victorias (pedido por Santi el 2026-12-17, boceto A de
 * docs/bocetos/sprint-03-cargando-y-porcentaje.md): una columna "%" y, debajo de
 * los puntos del podio, el porcentaje. Tocando "%" se ordena por porcentaje
 * (`?orden=porcentaje`, el podio también); tocando "Pts", por puntos, como siempre.
 */
export default function StandingsPage({ params, searchParams }: PageProps<"/grupos/[id]/tabla">) {
  return (
    <Suspense fallback={<StandingsSkeleton />}>
      <Standings params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Standings({ params, searchParams }: PageProps<"/grupos/[id]/tabla">) {
  const [{ id }, { orden }] = await Promise.all([params, searchParams]);
  const order: StandingsOrder = orden === "porcentaje" ? "winRate" : "points";
  const standings = await getStandings(id, order);
  if (!standings) notFound();
  const { rows, notPlayed, matchesCounted, games, canManage } = standings;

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
      <GameFilter games={games} />
      <Podium
        participants={podium.map((row) => ({
          playerId: row.playerId,
          name: row.name,
          position: row.position,
          caption: `${row.points === 1 ? "1 pt" : `${row.points} pts`} · ${row.winPercentage} %`,
        }))}
      />
      <StandingsTable rows={rows} order={order} groupId={id} />
      {notPlayed.length > 0 && (
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">Todavía no jugaron:</span>{" "}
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
          : "Empate en puntos: más victorias; después, menos partidas jugadas."}
      </p>
    </div>
  );
}

/**
 * El filtro por juego es la HU-25: hasta que exista, se ve apagado, como lugar
 * reservado (decidido por Santi el 2026-12-16).
 */
function GameFilter({ games }: { games: string[] }) {
  return (
    <div
      role="group"
      aria-label="Filtrar por juego (muy pronto)"
      className="-mx-4 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none]"
    >
      <span className="flex h-8 flex-none items-center rounded-full bg-primary px-3 text-[13px] font-semibold text-primary-foreground">
        Todos los juegos
      </span>
      {games.map((game) => (
        <span
          key={game}
          aria-disabled
          className="flex h-8 max-w-40 flex-none items-center truncate rounded-full border border-dashed border-border bg-card px-3 text-[13px] font-semibold text-primary opacity-50"
        >
          {game}
        </span>
      ))}
    </div>
  );
}

/**
 * El encabezado de una columna que ordena ("%" o "Pts"): un link a la misma
 * pantalla con el orden en la dirección. El que está ordenando lleva la flechita.
 */
function SortHeader({
  groupId,
  active,
  target,
  title,
  children,
  className,
}: {
  groupId: string;
  active: boolean;
  target: StandingsOrder;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  const href =
    target === "winRate" ? `/grupos/${groupId}/tabla?orden=porcentaje` : `/grupos/${groupId}/tabla`;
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

/** La tabla completa: puesto, jugador, partidas jugadas, ganadas, % y puntos. */
function StandingsTable({
  rows,
  order,
  groupId,
}: {
  rows: StandingView[];
  order: StandingsOrder;
  groupId: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <table className="w-full overflow-hidden rounded-2xl border border-border bg-card text-sm">
        <caption className="sr-only">Tabla de posiciones</caption>
        <thead>
          <tr className="h-8 bg-background text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
            <th scope="col" className="w-12 pl-3 text-left">
              #
            </th>
            <th scope="col" className="text-left">
              Jugador
            </th>
            <th scope="col" className="w-10 text-center">
              <abbr title="Partidas jugadas" className="no-underline">
                PJ
              </abbr>
            </th>
            <th scope="col" className="w-10 text-center">
              <abbr title="Ganadas" className="no-underline">
                G
              </abbr>
            </th>
            <SortHeader
              groupId={groupId}
              active={order === "winRate"}
              target="winRate"
              title="Porcentaje de victorias"
              className="w-14 text-center"
            >
              %
            </SortHeader>
            <SortHeader
              groupId={groupId}
              active={order === "points"}
              target="points"
              title="Puntos de tabla"
              className="w-14 pr-3 text-right"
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
                <span className="flex items-center gap-1.5">
                  <span className="truncate">{row.name}</span>
                  {row.position === 1 && (
                    <Crown aria-hidden className="size-4 flex-none fill-gold text-[#C9A400]" />
                  )}
                  {row.isMe && <span className="sr-only">(vos)</span>}
                </span>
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
        PJ: partidas jugadas · G: ganadas · %: de victorias · Pts: puntos de tabla. Tocá % o Pts
        para ordenar.
      </p>
    </div>
  );
}
