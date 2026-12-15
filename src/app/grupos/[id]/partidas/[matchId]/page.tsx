import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Flag, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { CATEGORY_LABELS } from "@/modules/catalogo";
import { type MatchView, PIECE_COLORS, getMatch } from "@/modules/partidas";
import { passTurnAction } from "../actions";
import { MatchClock, StartTime } from "../match-clock";
import { BackLink, type ColorSwatch, PlayerCircle, TableView } from "../match-ui";
import { MatchMenu } from "./match-menu";
import { LiveRefresh, TurnControls } from "./turn-controls";

export const metadata: Metadata = { title: "Partida" };

/**
 * Una partida (HU-14). La misma página cambia según el estado
 * (docs/bocetos/sprint-03.md):
 * - en preparación: quiénes juegan y "Comenzar", que lleva a "¿Quién arranca?";
 * - en curso: la mesa con el reloj grande (boceto "En curso · B"), el turno, el
 *   botón dorado "Finalizar y cargar posiciones" (HU-15) y los tres puntos, con
 *   "Cambiar el orden" (y "Cancelar", con la HU-18);
 * - finalizada: el resultado (el detalle con el podio llega con la HU-23).
 */
export default function MatchPage({ params }: PageProps<"/grupos/[id]/partidas/[matchId]">) {
  return (
    <Suspense fallback={null}>
      <Match params={params} />
    </Suspense>
  );
}

const colorOf = (value: string | null): ColorSwatch | null =>
  PIECE_COLORS.find((color) => color.value === value) ?? null;

async function Match({ params }: Pick<PageProps<"/grupos/[id]/partidas/[matchId]">, "params">) {
  const { id, matchId } = await params;
  const match = await getMatch(id, matchId);
  if (!match) notFound();
  const matchUrl = `/grupos/${id}/partidas/${matchId}`;

  return (
    <div className="flex flex-col gap-4">
      <div className="-mt-2 flex items-center justify-between">
        <BackLink href={`/grupos/${id}/partidas`} label="Partidas" />
        {match.status === "IN_PROGRESS" && match.canManage && (
          <MatchMenu gameName={match.game.name} orderHref={`${matchUrl}/orden`} />
        )}
      </div>
      <h2 className="-mt-3 text-center text-3xl font-bold break-words">{match.game.name}</h2>
      {match.status === "IN_PROGRESS" && match.startedAt ? (
        <InProgress
          match={match}
          startedAt={match.startedAt.toISOString()}
          groupId={id}
          matchUrl={matchUrl}
        />
      ) : match.status === "SETUP" ? (
        <Setup match={match} orderHref={`${matchUrl}/orden`} />
      ) : match.status === "FINISHED" ? (
        <Finished match={match} />
      ) : (
        <p className="text-center text-muted-foreground">Esta partida se canceló.</p>
      )}
    </div>
  );
}

/**
 * En curso: el reloj grande arriba, la mesa en el orden en que se juega (en dorado,
 * a quién le toca), "Pasar turno" y el botón dorado para finalizar.
 */
function InProgress({
  match,
  startedAt,
  groupId,
  matchUrl,
}: {
  match: MatchView;
  startedAt: string;
  groupId: string;
  matchUrl: string;
}) {
  const first = match.participants[0];
  const turn = match.participants.find((p) => p.playerId === match.turnPlayerId);
  return (
    <section aria-label="Partida en curso" className="flex flex-col items-center gap-3">
      <p className="flex items-center gap-2 text-sm font-bold text-primary">
        <span aria-hidden className="size-2.5 animate-pulse rounded-full bg-gold" />
        En curso
        <StartTime startedAt={startedAt} />
      </p>
      <MatchClock
        startedAt={startedAt}
        className="font-heading text-6xl leading-none font-bold text-primary tabular-nums"
      />
      <TableView
        seats={match.participants.map((participant) => ({
          playerId: participant.playerId,
          name: participant.name,
          color: colorOf(participant.color),
        }))}
        gameName={match.game.name}
        imageUrl={match.game.thumbnailUrl ?? match.game.imageUrl}
        highlightId={match.turnPlayerId}
        size={240}
      />
      {first && (
        <p className="-mt-1 text-center text-sm text-muted-foreground">
          Arrancó {first.name} y se juega hacia la derecha · {CATEGORY_LABELS[match.mode]}
        </p>
      )}
      {turn && (
        <TurnControls
          name={turn.name}
          action={passTurnAction.bind(null, groupId, match.id, turn.playerId)}
        />
      )}
      {match.canManage && (
        <Link
          href={`${matchUrl}/finalizar`}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold text-base font-bold text-gold-foreground shadow-sm"
        >
          <Flag aria-hidden className="size-5" />
          Finalizar y cargar posiciones
        </Link>
      )}
      <LiveRefresh />
    </section>
  );
}

/**
 * Finalizada (HU-15): el resultado, con la posición, el puntaje del juego y los
 * puntos de tabla de cada uno. El detalle con el podio llega con la HU-23.
 */
function Finished({ match }: { match: MatchView }) {
  const minutes =
    match.startedAt && match.finishedAt
      ? Math.round((match.finishedAt.getTime() - match.startedAt.getTime()) / 60_000)
      : null;
  return (
    <section aria-label="Resultado" className="flex flex-col gap-3">
      <p className="text-center text-sm text-muted-foreground">
        Finalizada · {CATEGORY_LABELS[match.mode]}
        {minutes !== null && ` · ${formatDuration(minutes)}`}
      </p>
      <ol className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        {match.participants.map((participant) => (
          <li key={participant.playerId} className="flex min-h-14 items-center gap-3 px-4">
            <PositionCircle position={participant.position} />
            <span className="min-w-0 flex-1 truncate font-semibold">{participant.name}</span>
            {participant.gameScore !== null && (
              <span className="text-sm text-muted-foreground">{participant.gameScore} PV</span>
            )}
            {participant.standingPoints !== null && (
              <span className="w-8 text-right text-sm font-bold text-primary">
                +{participant.standingPoints}
              </span>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

function PositionCircle({ position }: { position: number | null }) {
  return (
    <span
      className={cn(
        "flex size-8 flex-none items-center justify-center rounded-full text-sm font-bold",
        position === 1 ? "bg-gold text-gold-foreground" : "bg-secondary text-primary",
      )}
    >
      <span className="sr-only">Posición </span>
      {position ?? "–"}
    </span>
  );
}

/** "1 h 15 min", "45 min". */
function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** En preparación: quiénes juegan y, para los administradores, "Comenzar". */
function Setup({ match, orderHref }: { match: MatchView; orderHref: string }) {
  return (
    <section aria-label="Partida en preparación" className="flex flex-col gap-4">
      <p className="text-center text-sm text-muted-foreground">
        Armada, todavía sin comenzar · {CATEGORY_LABELS[match.mode]}
      </p>
      <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        {match.participants.map((participant) => (
          <li key={participant.playerId} className="flex min-h-14 items-center gap-3 px-4">
            <PlayerCircle name={participant.name} color={null} className="size-9 text-xs" />
            <span className="truncate font-semibold">{participant.name}</span>
          </li>
        ))}
      </ul>
      {match.canManage && (
        <Link
          href={orderHref}
          className="flex h-12 items-center justify-center gap-2 rounded-xl bg-gold text-base font-bold text-gold-foreground"
        >
          <Play aria-hidden className="size-5" />
          Comenzar
        </Link>
      )}
    </section>
  );
}
