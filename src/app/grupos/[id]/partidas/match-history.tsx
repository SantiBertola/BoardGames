"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ChevronDown, ChevronRight, Crown } from "lucide-react";
import { formatDay, formatTime, useInBrowser } from "./match-clock";

/** Una partida del historial, lista para dibujar (las fechas, en texto ISO). */
export type HistoryItem = {
  id: string;
  gameName: string;
  imageUrl: string | null;
  winners: string;
  players: string;
  /** Cuándo terminó o, si se cargó después (HU-20), su fecha. */
  at: string;
  /** Si `at` tiene hora: las cargadas después no la tienen. */
  withTime: boolean;
  duration: string | null;
};

/**
 * El historial (boceto 4 · A, por día, el que eligió Santi): las partidas
 * finalizadas agrupadas por fecha. Cada día se abre y se cierra tocándolo; el
 * más nuevo viene abierto. Dentro, las tarjetas con la hora en que terminó; las
 * cargadas después (HU-20), sin hora y al final de su día (Santi, 2026-12-16).
 *
 * Es de cliente porque el día depende de la zona horaria del celular: una
 * partida que terminó a las 23:30 en Argentina, en el servidor ya es otro día.
 */
export function MatchHistory({ groupId, items }: { groupId: string; items: HistoryItem[] }) {
  const inBrowser = useInBrowser();
  const [toggled, setToggled] = useState<string[]>([]);
  if (!inBrowser) return null;

  const days: { key: string; label: string; items: HistoryItem[] }[] = [];
  for (const item of items) {
    const label = formatDay(item.at);
    const last = days[days.length - 1];
    if (last?.label === label) last.items.push(item);
    else days.push({ key: label, label, items: [item] });
  }

  return (
    <section aria-label="Historial" className="flex flex-col gap-3">
      {days.map((day, index) => {
        // El más nuevo viene abierto; tocar un día lo cambia.
        const open = (index === 0) !== toggled.includes(day.key);
        const count = day.items.length === 1 ? "1 partida" : `${day.items.length} partidas`;
        return (
          <div key={day.key} className="flex flex-col gap-2">
            <button
              type="button"
              aria-expanded={open}
              onClick={() =>
                setToggled((current) =>
                  current.includes(day.key)
                    ? current.filter((key) => key !== day.key)
                    : [...current, day.key],
                )
              }
              className="flex h-12 items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-bold text-primary"
            >
              {open ? (
                <ChevronDown aria-hidden className="size-5" />
              ) : (
                <ChevronRight aria-hidden className="size-5" />
              )}
              {day.label}
              <span className="ml-auto font-medium text-muted-foreground">{count}</span>
            </button>
            {open && (
              <ul className="flex flex-col gap-2 border-l-[3px] border-secondary pl-1.5">
                {[
                  ...day.items.filter((item) => item.withTime),
                  ...day.items.filter((item) => !item.withTime),
                ].map((item) => (
                  <li key={item.id}>
                    <HistoryCard groupId={groupId} item={item} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </section>
  );
}

function HistoryCard({ groupId, item }: { groupId: string; item: HistoryItem }) {
  return (
    <Link
      href={`/grupos/${groupId}/partidas/${item.id}`}
      className="flex items-center gap-2.5 rounded-xl border border-border bg-card p-2.5 transition-transform active:scale-[0.99]"
    >
      {item.imageUrl ? (
        <Image
          src={item.imageUrl}
          alt=""
          width={52}
          height={52}
          sizes="52px"
          className="size-13 flex-none object-contain"
        />
      ) : (
        <span aria-hidden className="size-13 flex-none rounded-lg bg-secondary" />
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[15px] font-bold">{item.gameName}</span>
        {item.winners && (
          <span className="flex items-center gap-1 text-[13px] font-semibold">
            <Crown aria-hidden className="size-4 flex-none text-[#C9A400]" />
            <span className="sr-only">Ganó </span>
            <span className="truncate">{item.winners}</span>
          </span>
        )}
        <span className="truncate text-[13px] text-muted-foreground">
          {[item.withTime && formatTime(item.at), item.duration, item.players]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </span>
      <ChevronRight aria-hidden className="size-5 flex-none text-muted-foreground" />
    </Link>
  );
}
