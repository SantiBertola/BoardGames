import Link from "next/link";
import { Crown } from "lucide-react";
import { AvatarFace } from "@/components/avatar-face";
import { cn } from "@/lib/utils";
import type { MatchParticipant, MatchView } from "@/modules/partidas";

/**
 * Las piezas del resultado de una partida finalizada (HU-23): el podio, la lista
 * con posiciones y puntos, y la duración. Las usan el detalle y el historial.
 */

/** "1 h 15 min", "45 min". */
export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** Los minutos que duró una partida, o null si no se sabe. */
export function durationMinutes(match: Pick<MatchView, "startedAt" | "finishedAt">) {
  if (!match.startedAt || !match.finishedAt) return null;
  return Math.max(0, Math.round((match.finishedAt.getTime() - match.startedAt.getTime()) / 60_000));
}

/** "Santi, Tomi y Juli". */
export function joinNames(names: readonly string[]): string {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} y ${names[names.length - 1]}`;
}

/** Los que ganaron (los que terminaron 1.º: con empate, más de uno). */
export function winnersOf(participants: readonly MatchParticipant[]): string {
  return joinNames(participants.filter((p) => p.position === 1).map((p) => p.name));
}

/** Si comparte la posición con otro. */
const isTied = (participants: readonly MatchParticipant[], participant: MatchParticipant) =>
  participants.some(
    (other) => other.playerId !== participant.playerId && other.position === participant.position,
  );

export function PositionCircle({ position }: { position: number | null }) {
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

/**
 * El podio de escalones (boceto 4 · B, el que eligió Santi): los tres primeros,
 * cada uno parado arriba de su escalón con su inicial; el ganador en el medio, en
 * dorado y con corona. Con empate, comparten la altura del escalón.
 */
/** Uno del podio: el de una partida o el de la tabla (HU-24), que suma "18 pts". */
export type PodiumEntry = {
  playerId: string;
  name: string;
  position: number | null;
  caption?: string;
  /** Si se toca para abrir su perfil (en la Tabla, HU-28). */
  href?: string;
};

export function Podium({ participants }: { participants: readonly PodiumEntry[] }) {
  const top = participants.slice(0, 3);
  const shown = top.length >= 2 ? [top[1], top[0], ...top.slice(2)] : top;
  const step = "flex w-full min-w-0 flex-col items-center gap-1.5";
  const height = (position: number | null) => (position === 1 ? 84 : position === 2 ? 56 : 40);
  return (
    <ol aria-label="Podio" className="flex items-end gap-1.5 px-2 pt-1.5">
      {shown.map((participant) => {
        const winner = participant.position === 1;
        const content = (
          <>
            {winner && <Crown aria-hidden className="size-6 fill-gold text-gold" />}
            <span
              aria-hidden
              className={cn(
                "relative flex items-center justify-center rounded-full bg-primary font-bold text-primary-foreground",
                winner
                  ? "size-[3.25rem] text-xl shadow-[0_0_0_3px_#fff,0_0_0_6px_var(--color-gold)]"
                  : "size-10 text-base shadow-[0_0_0_3px_#fff,0_0_0_5px_#C7CEDB]",
              )}
            >
              <AvatarFace playerId={participant.playerId}>
                {participant.name.charAt(0).toUpperCase()}
              </AvatarFace>
            </span>
            <span className="flex max-w-full flex-col items-center">
              <span className="max-w-full truncate text-sm font-bold">{participant.name}</span>
              {participant.caption && (
                <span className="text-xs text-muted-foreground">{participant.caption}</span>
              )}
            </span>
            <span
              style={{ height: height(participant.position) }}
              className={cn(
                "flex w-full items-start justify-center rounded-t-2xl rounded-b-sm pt-2 font-heading text-2xl font-bold",
                winner
                  ? "bg-gradient-to-b from-[#FFE15C] to-[#F2C230] text-gold-foreground"
                  : "bg-gradient-to-b from-[#E9EDF5] to-[#D6DCE8] text-primary",
              )}
            >
              <span className="sr-only">Posición </span>
              {participant.position}
            </span>
          </>
        );
        return (
          <li key={participant.playerId} className="flex min-w-0 flex-1">
            {/* En la Tabla, tocar a uno abre su perfil (HU-28). */}
            {participant.href ? (
              <Link href={participant.href} className={step}>
                {content}
              </Link>
            ) : (
              <div className={step}>{content}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** El resultado completo: posición, empate, puntos de victoria y de tabla. */
export function ResultList({ participants }: { participants: readonly MatchParticipant[] }) {
  const withPoints = participants.some((p) => p.gameScore !== null || p.standingPoints !== null);
  return (
    <section aria-label="Resultado" className="flex flex-col gap-2">
      <ol className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        {participants.map((participant) => (
          <li key={participant.playerId} className="flex min-h-14 items-center gap-3 px-4">
            <PositionCircle position={participant.position} />
            <span className="min-w-0 truncate font-semibold">{participant.name}</span>
            {isTied(participants, participant) && (
              <span className="text-xs text-muted-foreground">empate</span>
            )}
            <span className="flex-1" />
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
      {withPoints && (
        <p className="text-xs text-muted-foreground">
          PV: puntos de victoria (el puntaje del juego). Los puntos de tabla son los +.
        </p>
      )}
    </section>
  );
}
