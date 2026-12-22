"use client";

import { useSyncExternalStore } from "react";

/**
 * El reloj de las partidas en curso. Es de cliente por dos motivos: se mueve
 * solo, cada segundo, y la hora se muestra en la zona horaria del celular de
 * quien mira (el servidor de Vercel está en otra).
 *
 * Todos los relojes de la pantalla comparten un solo `setInterval`: `now` es la
 * hora actual, y `useSyncExternalStore` avisa a cada reloj cuando cambia. En el
 * servidor `now` es 0, y el reloj se dibuja recién en el navegador.
 */
let now = 0;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!timer) {
    now = Date.now();
    timer = setInterval(() => {
      now = Date.now();
      listeners.forEach((notify) => notify());
    }, 1000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

function useNow(): number {
  return useSyncExternalStore(
    subscribe,
    () => now,
    () => 0,
  );
}

const pad = (n: number) => String(n).padStart(2, "0");

/** 1:12:45, o 12:45 si todavía no pasó una hora. */
function formatElapsed(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

/** El reloj grande de la partida en curso (boceto "En curso · B"). */
export function MatchClock({ startedAt, className }: { startedAt: string; className?: string }) {
  const current = useNow();
  return (
    <time
      dateTime={startedAt}
      aria-label="Tiempo de juego"
      className={className}
      suppressHydrationWarning
    >
      {current ? formatElapsed(current - Date.parse(startedAt)) : " "}
    </time>
  );
}

/** "desde las 21:40", en la hora del celular. */
export function StartTime({ startedAt }: { startedAt: string }) {
  const current = useNow();
  if (!current) return null;
  const time = new Date(startedAt).toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return <> · desde las {time}</>;
}

/** "hace 40 min", para la tarjeta azul del inicio. */
export function ElapsedSince({ startedAt }: { startedAt: string }) {
  const current = useNow();
  if (!current) return null;
  const minutes = Math.floor((current - Date.parse(startedAt)) / 60_000);
  if (minutes < 1) return <>recién</>;
  if (minutes < 60) return <>hace {minutes} min</>;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return <>{m ? `hace ${h} h ${m} min` : `hace ${h} h`}</>;
}

/** "32 min" o "1 h 12 min", para la tarjeta flotante de la partida en curso. */
export function ElapsedMinutes({ startedAt }: { startedAt: string }) {
  const current = useNow();
  if (!current) return null;
  const minutes = Math.max(0, Math.floor((current - Date.parse(startedAt)) / 60_000));
  if (minutes < 60) return <>{minutes} min</>;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return <>{m ? `${h} h ${m} min` : `${h} h`}</>;
}

const subscribeNothing = () => () => {};

/** True recién en el navegador: las fechas se dibujan en la zona horaria del celular. */
export function useInBrowser(): boolean {
  return useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
}

/** "22:55", en la hora del celular. */
export function formatTime(date: Date | string): string {
  return new Date(date).toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

/** "Martes 22 de diciembre" (con el año si no es este), en la fecha del celular. */
export function formatDay(date: Date | string): string {
  const day = new Date(date);
  const text = day.toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    ...(day.getFullYear() === new Date().getFullYear() ? {} : { year: "numeric" }),
  });
  return text.charAt(0).toUpperCase() + text.slice(1).replace(",", "");
}

/** Una hora ("22:55"), dibujada en el navegador. */
export function LocalTime({ date }: { date: string }) {
  return useInBrowser() ? <>{formatTime(date)}</> : null;
}

/** Un día ("Martes 22 de diciembre"), dibujado en el navegador. */
export function LocalDay({ date }: { date: string }) {
  return useInBrowser() ? <>{formatDay(date)}</> : null;
}
