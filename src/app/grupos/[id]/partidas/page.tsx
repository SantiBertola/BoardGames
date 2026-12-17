import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Dices } from "lucide-react";
import { listFinishedMatches, listOpenMatches } from "@/modules/partidas";
import { NewMatchLink, OpenMatchCards, PlayedMatchLink, anyInProgress } from "./match-cards";
import { type HistoryItem, MatchHistory } from "./match-history";
import { durationMinutes, formatDuration, joinNames, winnersOf } from "./match-result";
import { MatchesSkeleton } from "../skeletons";

export const metadata: Metadata = { title: "Partidas" };

/**
 * Partidas (bocetos del Sprint 3, "Lo que eligió Santi", puntos 5 y 6).
 * - Sin ninguna terminada: las partidas en curso y armadas (si hay), y abajo
 *   "Todavía no jugaron ninguna partida" con "Nueva partida".
 * - Con historial (HU-23): "Nueva partida" arriba de todo, las partidas en curso
 *   y armadas, y el historial agrupado por día.
 */
export default function MatchesPage({ params }: PageProps<"/grupos/[id]/partidas">) {
  return (
    <Suspense fallback={<MatchesSkeleton />}>
      <Matches params={params} />
    </Suspense>
  );
}

async function Matches({ params }: Pick<PageProps<"/grupos/[id]/partidas">, "params">) {
  const { id } = await params;
  const [open, finished] = await Promise.all([listOpenMatches(id), listFinishedMatches(id)]);
  if (!open || !finished) notFound();
  const secondary = anyInProgress(open.matches);

  if (finished.length === 0) {
    return (
      <>
        <OpenMatchCards groupId={id} matches={open.matches} />
        <section className="flex flex-1 flex-col items-center justify-center gap-3 px-2 text-center">
          <span className="flex size-20 items-center justify-center rounded-full bg-secondary">
            <Dices aria-hidden className="size-10 text-primary" />
          </span>
          <h2 className="text-2xl font-bold">Todavía no jugaron ninguna partida</h2>
          {open.canManage && (
            <div className="mt-1 flex w-full flex-col gap-2">
              <NewMatchLink groupId={id} secondary={secondary} />
              <PlayedMatchLink groupId={id} />
            </div>
          )}
        </section>
      </>
    );
  }

  const history: HistoryItem[] = finished.map((match) => {
    const minutes = durationMinutes(match);
    return {
      id: match.id,
      gameName: match.game.name,
      imageUrl: match.game.thumbnailUrl ?? match.game.imageUrl,
      winners: winnersOf(match.participants),
      players: joinNames(match.participants.map((participant) => participant.name)),
      // Las cargadas después (HU-20) no tienen hora: van con su fecha, sin hora.
      at: (match.finishedAt ?? match.playedAt).toISOString(),
      withTime: match.finishedAt !== null,
      duration: minutes === null ? null : formatDuration(minutes),
    };
  });

  return (
    <>
      {open.canManage && (
        <>
          <NewMatchLink groupId={id} secondary={secondary} />
          <PlayedMatchLink groupId={id} />
        </>
      )}
      <OpenMatchCards groupId={id} matches={open.matches} />
      <MatchHistory groupId={id} items={history} />
    </>
  );
}
