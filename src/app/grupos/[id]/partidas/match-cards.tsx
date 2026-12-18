import Link from "next/link";
import { ChevronRight, Flag, History, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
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

/** Si hay alguna partida en curso (entonces "Nueva partida" va con borde). */
export const anyInProgress = (matches: MatchView[]) =>
  matches.some((match) => match.status === "IN_PROGRESS");

const playersText = (match: MatchView) =>
  match.participants.length === 1 ? "1 jugador" : `${match.participants.length} jugadores`;

/**
 * La tarjeta azul (boceto 2a del Sprint 2): "En curso", hace cuánto, el juego,
 * quiénes juegan y a quién le toca (sin turnos, "N jugadores"). Para los administradores, el botón dorado
 * "Finalizar y cargar posiciones". El nombre del juego es el link a la partida, y
 * cubre toda la tarjeta (`after:absolute`) salvo el botón, que va por encima.
 */
function InProgressCard({ groupId, match }: { groupId: string; match: MatchView }) {
  const matchUrl = `/grupos/${groupId}/partidas/${match.id}`;
  const turn = match.participants.find((p) => p.playerId === match.turnPlayerId);
  return (
    <article className="relative flex flex-col gap-2.5 rounded-2xl bg-primary p-4 text-primary-foreground shadow-md">
      <span className="flex items-center gap-2">
        <span aria-hidden className="size-2.5 animate-pulse rounded-full bg-gold" />
        <span className="text-xs font-bold tracking-wider text-gold uppercase">En curso</span>
        {match.startedAt && (
          <span className="ml-auto text-sm opacity-85">
            <ElapsedSince startedAt={match.startedAt.toISOString()} />
          </span>
        )}
      </span>
      <Link
        href={matchUrl}
        className="font-heading text-2xl leading-tight font-bold after:absolute after:inset-0 after:rounded-2xl"
      >
        <span className="sr-only">En curso: </span>
        {match.game.name}
      </Link>
      <span className="flex items-center gap-2">
        <span className="flex flex-wrap gap-1.5">
          {match.participants.map((participant) => (
            <span
              key={participant.playerId}
              title={participant.name}
              className={cn(
                "flex h-7 items-center rounded-full px-2.5 text-xs font-bold",
                participant.playerId === match.turnPlayerId
                  ? "bg-gold text-gold-foreground"
                  : "bg-white/15",
              )}
            >
              <span aria-hidden>{initials(participant.name)}</span>
              <span className="sr-only">{participant.name}</span>
            </span>
          ))}
        </span>
        <span className="text-sm opacity-85">
          {turn ? `Le toca a ${turn.name}` : playersText(match)}
        </span>
      </span>
      {match.canManage && (
        <Link
          href={`${matchUrl}/finalizar`}
          className="relative z-10 mt-0.5 flex h-12 items-center justify-center gap-2 rounded-xl bg-gold text-base font-bold text-gold-foreground"
        >
          <Flag aria-hidden className="size-5" />
          Finalizar y cargar posiciones
        </Link>
      )}
    </article>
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

/**
 * "+ Nueva partida" (boceto 2a del Sprint 2 y "Partidas, la primera vez" del
 * Sprint 3): dorado si no hay ninguna partida en curso; con borde si la hay, para
 * que lo dorado sea "Finalizar" en la tarjeta azul.
 */
export function NewMatchLink({ groupId, secondary }: { groupId: string; secondary?: boolean }) {
  return (
    <Link
      href={`/grupos/${groupId}/partidas/nueva`}
      className={
        secondary
          ? "flex h-12 items-center justify-center gap-2 rounded-xl border border-primary/25 bg-card text-base font-bold text-primary hover:bg-muted"
          : "flex h-12 items-center justify-center gap-2 rounded-xl bg-gold text-base font-bold text-gold-foreground shadow-sm"
      }
    >
      <Plus aria-hidden className="size-5" />
      Nueva partida
    </Link>
  );
}

/**
 * "Cargar una partida ya jugada" (HU-20), debajo de "Nueva partida" en Partidas y
 * en el inicio. Un botón de texto, para no competir con "Nueva partida", pero en
 * azul y en negrita (Santi pidió que no quede gris, el 2026-12-16).
 */
export function PlayedMatchLink({ groupId }: { groupId: string }) {
  return (
    <Link
      href={`/grupos/${groupId}/partidas/ya-jugada`}
      className="-mt-1.5 flex h-11 items-center justify-center gap-2 rounded-xl text-[15px] font-bold text-primary hover:bg-muted"
    >
      <History aria-hidden className="size-5" />
      Cargar una partida ya jugada
    </Link>
  );
}
