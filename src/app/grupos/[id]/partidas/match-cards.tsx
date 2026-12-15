import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";
import { initials } from "@/shared/initials";
import type { MatchView } from "@/modules/partidas";
import { ElapsedSince } from "./match-clock";

/**
 * Las tarjetas de las partidas sin terminar, para el inicio del grupo y la pestaña
 * Partidas. La en curso es la tarjeta azul con el punto dorado (boceto 2a del
 * Sprint 2); la armada sin comenzar, una tarjeta blanca. Si hay varias, van una
 * debajo de la otra. Toda la tarjeta es el link a la partida.
 */
export function OpenMatchCards({ groupId, matches }: { groupId: string; matches: MatchView[] }) {
  if (matches.length === 0) return null;
  return (
    <ul className="flex flex-col gap-3">
      {matches.map((match) => (
        <li key={match.id}>
          {match.status === "IN_PROGRESS" ? (
            <InProgressCard groupId={groupId} match={match} />
          ) : (
            <SetupCard groupId={groupId} match={match} />
          )}
        </li>
      ))}
    </ul>
  );
}

const playersText = (match: MatchView) =>
  match.participants.length === 1 ? "1 jugador" : `${match.participants.length} jugadores`;

function InProgressCard({ groupId, match }: { groupId: string; match: MatchView }) {
  return (
    <Link
      href={`/grupos/${groupId}/partidas/${match.id}`}
      className="flex flex-col gap-2.5 rounded-2xl bg-primary p-4 text-primary-foreground shadow-md transition-transform active:scale-[0.99]"
    >
      <span className="flex items-center gap-2">
        <span aria-hidden className="size-2.5 animate-pulse rounded-full bg-gold" />
        <span className="text-xs font-bold tracking-wider text-gold uppercase">En curso</span>
        {match.startedAt && (
          <span className="ml-auto text-sm opacity-85">
            <ElapsedSince startedAt={match.startedAt.toISOString()} />
          </span>
        )}
      </span>
      <span className="font-heading text-2xl leading-tight font-bold">{match.game.name}</span>
      <span className="flex items-center gap-2">
        <span className="flex flex-wrap gap-1.5">
          {match.participants.map((participant) => (
            <span
              key={participant.playerId}
              title={participant.name}
              className="flex h-7 items-center rounded-full bg-white/15 px-2.5 text-xs font-bold"
            >
              <span aria-hidden>{initials(participant.name)}</span>
              <span className="sr-only">{participant.name}</span>
            </span>
          ))}
        </span>
        <span className="text-sm opacity-85">{playersText(match)}</span>
      </span>
    </Link>
  );
}

function SetupCard({ groupId, match }: { groupId: string; match: MatchView }) {
  return (
    <Link
      href={`/grupos/${groupId}/partidas/${match.id}`}
      className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 hover:bg-muted"
    >
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
          Sin comenzar
        </span>
        <span className="font-heading text-xl leading-tight font-bold">{match.game.name}</span>
        <span className="truncate text-sm text-muted-foreground">
          {match.participants.map((participant) => participant.name).join(", ")}
        </span>
      </span>
      <ChevronRight aria-hidden className="size-5 flex-none text-muted-foreground" />
    </Link>
  );
}

/** "+ Nueva partida" (boceto 2a): en el inicio del grupo y en la pestaña Partidas. */
export function NewMatchLink({ groupId }: { groupId: string }) {
  return (
    <Link
      href={`/grupos/${groupId}/partidas/nueva`}
      className="flex h-12 items-center justify-center gap-2 rounded-xl border border-primary/25 bg-card text-base font-bold text-primary hover:bg-muted"
    >
      <Plus aria-hidden className="size-5" />
      Nueva partida
    </Link>
  );
}
