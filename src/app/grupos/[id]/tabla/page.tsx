import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Crown, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { type StandingView, getStandings } from "@/modules/estadisticas";
import { NewMatchLink } from "../partidas/match-cards";
import { joinNames, Podium } from "../partidas/match-result";

export const metadata: Metadata = { title: "Tabla" };

/**
 * La tabla de posiciones (HU-24, boceto B "con el podio", elegido por Santi el
 * 2026-12-16, docs/bocetos/sprint-03-tabla.md): arriba el podio de escalones con
 * los tres primeros, abajo la tabla desde el 4.º, y al pie los que todavía no
 * jugaron. El filtro por juego (HU-25) se ve apagado, como lugar reservado.
 */
export default function StandingsPage({ params }: PageProps<"/grupos/[id]/tabla">) {
  return (
    <Suspense fallback={null}>
      <Standings params={params} />
    </Suspense>
  );
}

async function Standings({ params }: Pick<PageProps<"/grupos/[id]/tabla">, "params">) {
  const { id } = await params;
  const standings = await getStandings(id);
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
  const rest = rows.slice(3);

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-3xl font-bold">Tabla</h2>
      <GameFilter games={games} />
      <Podium
        participants={podium.map((row) => ({
          playerId: row.playerId,
          name: row.name,
          position: row.position,
          caption: row.points === 1 ? "1 pt" : `${row.points} pts`,
        }))}
      />
      {rest.length > 0 && <StandingsTable rows={rest} />}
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
        (las cooperativas no suman). Empate en puntos: más victorias; después, menos partidas
        jugadas.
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

/** La tabla desde el 4.º: puesto, jugador, partidas jugadas, ganadas y puntos. */
function StandingsTable({ rows }: { rows: StandingView[] }) {
  return (
    <div className="flex flex-col gap-1.5">
      <table className="w-full overflow-hidden rounded-2xl border border-border bg-card text-sm">
        <caption className="sr-only">Tabla de posiciones, desde el 4.º puesto</caption>
        <thead>
          <tr className="h-8 bg-background text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
            <th scope="col" className="w-10 pl-3 text-left">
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
            <th scope="col" className="w-14 pr-3 text-right">
              <abbr title="Puntos de tabla" className="no-underline">
                Pts
              </abbr>
            </th>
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
              <td className="pr-3 text-right font-heading text-lg font-bold text-primary">
                {row.points}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-xs text-muted-foreground">
        PJ: partidas jugadas · G: ganadas · Pts: puntos de tabla.
      </p>
    </div>
  );
}
