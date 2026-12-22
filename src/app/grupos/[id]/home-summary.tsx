"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Crown } from "lucide-react";
import {
  type Gathering,
  type GatheringStanding,
  gameDay,
  gatheringOn,
  lastGatheringBefore,
  middayOf,
} from "@/modules/estadisticas/browser";
import { AvatarFace } from "@/components/avatar-face";
import { initials } from "@/shared/initials";
import { useInBrowser } from "./partidas/match-clock";

/** Una partida terminada, lista para el inicio (las fechas, en texto ISO). */
export type HomeMatch = {
  id: string;
  gameName: string;
  imageUrl: string | null;
  /** "Lu" o "Lu y Tomi". */
  winners: string;
  /** Cuándo terminó o, si se cargó después (HU-20), su fecha. */
  at: string;
  mode: string;
  participants: {
    playerId: string;
    name: string;
    position: number | null;
    standingPoints: number | null;
  }[];
};

/**
 * Lo de abajo de "Nueva partida" en el inicio de un grupo que ya jugó (bocetos
 * `docs/bocetos/sprint-03-inicio.*`, aprobados por Santi el 2026-12-18).
 * - Día de juntada (dos o más partidas hoy): la tarjeta del campeón, "Hoy" y la
 *   tabla corta.
 * - Otro día: "La última juntada", la tabla corta y "Últimas partidas" (o "Hoy",
 *   si hoy se jugó una sola).
 *
 * Es de cliente porque "hoy" depende de la zona horaria del celular. La tabla
 * corta llega armada del servidor (`table`).
 */
export function HomeSummary({
  groupId,
  matches,
  playing,
  table,
}: {
  groupId: string;
  matches: HomeMatch[];
  /** Si hay una partida en curso o armada: entonces "Va ganando la juntada". */
  playing: boolean;
  table: React.ReactNode;
}) {
  const inBrowser = useInBrowser();
  if (!inBrowser) return null;

  const results = matches.map((match) => ({ ...match, at: new Date(match.at) }));
  const today = gameDay(new Date());
  const names = new Map(
    matches.flatMap((match) => match.participants.map((p) => [p.playerId, p.name] as const)),
  );
  const todays = matches.filter((match, index) => gameDay(results[index].at) === today);
  const gathering = gatheringOn(results, today);

  if (gathering) {
    return (
      <>
        <ChampionCard gathering={gathering} names={names} playing={playing} />
        <MatchList groupId={groupId} title="Hoy" matches={todays.slice(0, 4)} />
        {table}
      </>
    );
  }

  const last = lastGatheringBefore(results, today);
  return (
    <>
      {last && <LastGathering groupId={groupId} gathering={last} names={names} />}
      {table}
      {todays.length > 0 ? (
        <MatchList groupId={groupId} title="Hoy" matches={todays} />
      ) : (
        <MatchList
          groupId={groupId}
          title="Últimas partidas"
          matches={matches.slice(0, 3)}
          withDay
        />
      )}
    </>
  );
}

const victories = (wins: number) => (wins === 1 ? "1 victoria" : `${wins} victorias`);
const matchesText = (count: number) => (count === 1 ? "1 partida" : `${count} partidas`);

function joinNames(list: readonly string[]): string {
  if (list.length <= 1) return list.join("");
  return `${list.slice(0, -1).join(", ")} y ${list[list.length - 1]}`;
}

/** "2 victorias en 3 partidas" o, si comparten el título, "2 victorias cada uno en 4 partidas". */
function championDetail(gathering: Gathering): string {
  const [first] = gathering.champions;
  if (gathering.champions.length > 1) {
    return `${victories(first.wins)} cada uno en ${matchesText(gathering.matches)}`;
  }
  return `${victories(first.wins)} en ${matchesText(first.played)}`;
}

/**
 * Uno de los demás que jugaron la juntada (boceto 2 · A de `sprint-03-prueba-22`,
 * elegido por Santi el 2026-12-22): su cara (foto o meeple), el nombre y "1 de 3".
 * Si ganó alguna, el número de victorias en dorado en la esquina; si no, la cara
 * un poco apagada. Entran cinco por renglón, y entran todos.
 */
function OtherFace({ row, name }: { row: GatheringStanding; name: string }) {
  return (
    <li className="flex min-w-0 flex-col items-center gap-0.5">
      <span className="relative">
        <span
          aria-hidden
          className={`flex size-[38px] items-center justify-center overflow-hidden rounded-full bg-primary text-xs font-bold text-primary-foreground ${row.wins === 0 ? "opacity-55" : ""}`}
        >
          <AvatarFace playerId={row.playerId}>{initials(name)}</AvatarFace>
        </span>
        {row.wins > 0 && (
          <span
            aria-hidden
            className="absolute -top-1 -right-1.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full border-[1.5px] border-white bg-gold px-[3px] text-[10px] font-bold text-gold-foreground"
          >
            {row.wins}
          </span>
        )}
      </span>
      <b className="max-w-full truncate text-[11px]">{name}</b>
      <span className="text-[11px] text-muted-foreground">
        <span aria-hidden>
          {row.wins} de {row.played}
        </span>
        <span className="sr-only">
          {victories(row.wins)} en {matchesText(row.played)}
        </span>
      </span>
    </li>
  );
}

/**
 * La tarjeta del campeón (boceto "El día de la juntada · A"): "Va ganando la
 * juntada" mientras haya una partida sin terminar, "Campeón de la juntada" cuando
 * no queda ninguna. Si comparten el título, van los dos.
 */
function ChampionCard({
  gathering,
  names,
  playing,
}: {
  gathering: Gathering;
  names: Map<string, string>;
  playing: boolean;
}) {
  const champions = gathering.champions.map((row) => names.get(row.playerId) ?? "Jugador");
  return (
    <section
      aria-label={playing ? "Va ganando la juntada" : "Campeón de la juntada"}
      className="flex flex-col gap-2.5 rounded-2xl border-[1.5px] border-gold bg-gold/15 px-4 py-3.5"
    >
      <span className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#7A6400] uppercase">
        <Crown aria-hidden className="size-4 fill-gold text-[#C9A400]" />
        {playing ? "Va ganando la juntada" : "Campeón de la juntada"}
      </span>
      <span className="flex items-center gap-3">
        <span className="flex flex-none">
          {champions.slice(0, 2).map((name, index) => (
            <span
              key={name + index}
              aria-hidden
              className={`relative flex size-12 items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground ring-3 ring-gold ${index > 0 ? "-ml-3" : ""}`}
            >
              <AvatarFace playerId={gathering.champions[index]?.playerId}>
                {initials(name)}
              </AvatarFace>
            </span>
          ))}
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="font-heading text-[28px] leading-tight font-bold break-words">
            {joinNames(champions)}
          </span>
          <span className="text-sm text-muted-foreground">{championDetail(gathering)}</span>
        </span>
      </span>
      {gathering.others.length > 0 && (
        <ul
          aria-label="Los demás que jugaron"
          className="grid grid-cols-5 gap-x-1 gap-y-2 border-t border-gold/40 pt-2.5"
        >
          {gathering.others.map((row) => (
            <OtherFace key={row.playerId} row={row} name={names.get(row.playerId) ?? "Jugador"} />
          ))}
        </ul>
      )}
    </section>
  );
}

/** "jueves 17", en la fecha del celular. */
function shortDay(day: string) {
  return middayOf(day).toLocaleDateString("es-AR", { weekday: "long", day: "numeric" });
}

/** "La última juntada: jueves 17 · Campeón: Fede · 2 victorias en 4 partidas". Lleva a Partidas. */
function LastGathering({
  groupId,
  gathering,
  names,
}: {
  groupId: string;
  gathering: Gathering;
  names: Map<string, string>;
}) {
  const champions = joinNames(
    gathering.champions.map((row) => names.get(row.playerId) ?? "Jugador"),
  );
  return (
    <Link
      href={`/grupos/${groupId}/partidas`}
      className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 hover:bg-muted"
    >
      <Crown aria-hidden className="size-5 flex-none fill-gold text-[#C9A400]" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-bold">La última juntada: {shortDay(gathering.day)}</span>
        <span className="text-[13px] text-muted-foreground">
          Campeón: {champions} · {championDetail(gathering)}
        </span>
      </span>
      <ChevronRight aria-hidden className="size-5 flex-none text-muted-foreground" />
    </Link>
  );
}

/** "Hoy" o "Últimas partidas": cada una con su ganador, y "Ver todas" lleva a Partidas. */
function MatchList({
  groupId,
  title,
  matches,
  withDay = false,
}: {
  groupId: string;
  title: string;
  matches: HomeMatch[];
  withDay?: boolean;
}) {
  return (
    <section
      aria-label={title}
      className="overflow-hidden rounded-2xl border border-border bg-card"
    >
      <div className="flex items-baseline justify-between px-4 pt-3 pb-1">
        <h2 className="text-lg font-bold">{title}</h2>
        <Link href={`/grupos/${groupId}/partidas`} className="text-sm font-bold text-primary">
          Ver todas ›
        </Link>
      </div>
      <ul className="flex flex-col divide-y divide-border">
        {matches.map((match) => (
          <li key={match.id}>
            <Link
              href={`/grupos/${groupId}/partidas/${match.id}`}
              className="flex min-h-14 items-center gap-3 px-4 py-2 hover:bg-muted"
            >
              {match.imageUrl ? (
                <Image
                  src={match.imageUrl}
                  alt=""
                  width={36}
                  height={36}
                  sizes="36px"
                  className="size-9 flex-none object-contain"
                />
              ) : (
                <span aria-hidden className="size-9 flex-none rounded-md bg-secondary" />
              )}
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-semibold">{match.gameName}</span>
                <span className="flex items-center gap-1 text-[13px] text-muted-foreground">
                  {match.winners && (
                    <>
                      <Crown aria-hidden className="size-3.5 flex-none text-[#C9A400]" />
                      <span className="sr-only">Ganó </span>
                    </>
                  )}
                  <span className="truncate">
                    {[match.winners, withDay && shortDay(gameDay(new Date(match.at)))]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
              </span>
              <ChevronRight aria-hidden className="size-5 flex-none text-muted-foreground" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
