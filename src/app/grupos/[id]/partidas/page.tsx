import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Dices, Trash2 } from "lucide-react";
import {
  countMyDeletedMatches,
  listDeletedMatches,
  listFinishedMatches,
  listOpenMatches,
} from "@/modules/partidas";
import { restoreMatchAction } from "./actions";
import { DeletedToast } from "./deleted-toast";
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
 * - Para los administradores (HU-22): al pie, "Partidas borradas · N" si hay
 *   alguna, y con `?borrada=<partida>` (después de borrar), el aviso con "Deshacer".
 */
export default function MatchesPage({ params, searchParams }: PageProps<"/grupos/[id]/partidas">) {
  return (
    <Suspense fallback={<MatchesSkeleton />}>
      <Matches params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Matches({
  params,
  searchParams,
}: Pick<PageProps<"/grupos/[id]/partidas">, "params" | "searchParams">) {
  const { id } = await params;
  const { borrada } = await searchParams;
  const [open, finished, deletedCount] = await Promise.all([
    listOpenMatches(id),
    listFinishedMatches(id),
    countMyDeletedMatches(id),
  ]);
  if (!open || !finished) notFound();
  const secondary = anyInProgress(open.matches);
  const justDeleted =
    typeof borrada === "string"
      ? (await listDeletedMatches(id))?.find((match) => match.id === borrada)
      : undefined;
  const deletedFooter = (
    <>
      {deletedCount > 0 && <DeletedMatchesLink groupId={id} count={deletedCount} />}
      {justDeleted && (
        <DeletedToast
          key={justDeleted.id}
          gameName={justDeleted.game.name}
          restoreAction={restoreMatchAction.bind(null, id, justDeleted.id)}
        />
      )}
    </>
  );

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
        {deletedFooter}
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
      {deletedFooter}
    </>
  );
}

/** "Partidas borradas · 1" (HU-22, boceto "Dónde se recuperan · A"): un link gris al pie. */
function DeletedMatchesLink({ groupId, count }: { groupId: string; count: number }) {
  return (
    <Link
      href={`/grupos/${groupId}/partidas/borradas`}
      className="mt-auto flex h-11 items-center justify-center gap-1.5 rounded-xl text-sm font-semibold text-muted-foreground hover:bg-muted"
    >
      <Trash2 aria-hidden className="size-4" />
      Partidas borradas · {count}
      <ChevronRight aria-hidden className="size-4" />
    </Link>
  );
}
