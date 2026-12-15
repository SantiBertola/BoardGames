import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Play } from "lucide-react";
import { CATEGORY_LABELS } from "@/modules/catalogo";
import { type MatchView, PIECE_COLORS, getMatch } from "@/modules/partidas";
import { MatchClock, StartTime } from "../match-clock";
import { BackLink, type ColorSwatch, PlayerCircle, TableView } from "../match-ui";
import { MatchMenu } from "./match-menu";

export const metadata: Metadata = { title: "Partida" };

/**
 * Una partida (HU-14). La misma página cambia según el estado
 * (docs/bocetos/sprint-03.md):
 * - en preparación: quiénes juegan y "Comenzar", que lleva a "¿Quién arranca?";
 * - en curso: la mesa con el reloj grande (boceto "En curso · B") y los tres
 *   puntos, con "Cambiar el orden" (y "Cancelar", con la HU-18);
 * - finalizada: el detalle con el podio llega con la HU-23.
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
  const orderHref = `/grupos/${id}/partidas/${matchId}/orden`;

  return (
    <div className="flex flex-col gap-4">
      <div className="-mt-2 flex items-center justify-between">
        <BackLink href={`/grupos/${id}/partidas`} label="Partidas" />
        {match.status === "IN_PROGRESS" && match.canManage && (
          <MatchMenu gameName={match.game.name} orderHref={orderHref} />
        )}
      </div>
      <h2 className="-mt-3 text-center text-3xl font-bold">{match.game.name}</h2>
      {match.status === "IN_PROGRESS" && match.startedAt ? (
        <InProgress match={match} startedAt={match.startedAt.toISOString()} />
      ) : match.status === "SETUP" ? (
        <Setup match={match} orderHref={orderHref} />
      ) : (
        <p className="text-center text-muted-foreground">
          {match.status === "FINISHED" ? "Esta partida terminó." : "Esta partida se canceló."}
        </p>
      )}
    </div>
  );
}

/** En curso: el reloj grande arriba y la mesa en el orden en que se juega. */
function InProgress({ match, startedAt }: { match: MatchView; startedAt: string }) {
  const first = match.participants[0];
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
      />
      {first && (
        <p className="text-center text-sm text-muted-foreground">
          Arrancó {first.name} y se juega hacia la derecha · {CATEGORY_LABELS[match.mode]}
        </p>
      )}
    </section>
  );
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
