"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Dices } from "lucide-react";
import type { LiveMatchCard as Card } from "@/modules/partidas";
import { cn } from "@/lib/utils";
import { ElapsedMinutes } from "./partidas/match-clock";

/** Cada cuánto se vuelve a preguntar, mientras la pantalla está a la vista. */
const REFRESH_MS = 20_000;

/**
 * El aviso de la partida en curso en las otras pestañas (boceto 1 · C de
 * `docs/bocetos/sprint-03-prueba-22.*`, elegido por Santi el 2026-12-22): una
 * tarjeta azul arriba de la barra de abajo, como el reproductor chico de Spotify,
 * con la caja del juego, "Le toca a Lu · 32 min" (o "Te toca a vos" en dorado) y
 * "Ver". Con varias en curso y ninguna tuya, "2 partidas en curso" lleva a Partidas.
 *
 * La pide al servidor cada vez que cambiás de pestaña (`path`), cada 20 s y al
 * volver a la app: el marco del grupo no se vuelve a dibujar al navegar.
 */
export function LiveMatchCard({ groupId, path }: { groupId: string; path: string }) {
  const [card, setCard] = useState<Card | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (document.visibilityState !== "visible" || !navigator.onLine) return;
      try {
        const response = await fetch(`/api/grupos/${groupId}/partida-en-curso`, {
          cache: "no-store",
        });
        if (!response.ok) return;
        const next = (await response.json()) as Card | null;
        if (!cancelled) setCard(next);
      } catch {
        // Sin conexión: queda lo último que se vio.
      }
    };
    load();
    const timer = setInterval(load, REFRESH_MS);
    document.addEventListener("visibilitychange", load);
    return () => {
      cancelled = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
    };
  }, [groupId, path]);

  if (!card) return null;
  const href =
    card.kind === "match"
      ? `/grupos/${groupId}/partidas/${card.matchId}`
      : `/grupos/${groupId}/partidas`;

  return (
    <div className="pointer-events-none mx-auto w-full max-w-md px-2 pb-2">
      <Link
        href={href}
        className="pointer-events-auto flex items-center gap-2.5 rounded-2xl bg-primary py-2 pr-2 pl-2.5 text-primary-foreground shadow-[0_8px_20px_rgba(20,28,46,0.35)]"
      >
        {card.kind === "match" && card.imageUrl ? (
          <Image
            src={card.imageUrl}
            alt=""
            width={38}
            height={38}
            sizes="38px"
            className="size-9.5 flex-none rounded-lg bg-white object-contain"
          />
        ) : (
          <span
            aria-hidden
            className="flex size-9.5 flex-none items-center justify-center rounded-lg bg-white/15"
          >
            <Dices className="size-5" />
          </span>
        )}
        {card.kind === "match" ? (
          <span className="flex min-w-0 flex-1 flex-col">
            <b className="truncate text-sm">{card.gameName} · en curso</b>
            <span className="flex min-w-0 items-center gap-1.5 text-xs">
              <LiveDot />
              <span className="truncate">
                <span className={cn(card.myTurn ? "font-bold text-gold" : "opacity-85")}>
                  {card.myTurn
                    ? "Te toca a vos"
                    : card.turnName
                      ? `Le toca a ${card.turnName}`
                      : `${card.players} jugadores`}
                </span>
                {card.startedAt && (
                  <span className="opacity-85">
                    {" · "}
                    <ElapsedMinutes startedAt={card.startedAt} />
                  </span>
                )}
              </span>
            </span>
          </span>
        ) : (
          <span className="flex min-w-0 flex-1 items-center gap-1.5">
            <LiveDot />
            <b className="truncate text-sm">{card.count} partidas en curso</b>
          </span>
        )}
        <span className="flex h-9.5 flex-none items-center gap-0.5 rounded-[10px] bg-gold pr-2 pl-3 text-sm font-bold text-gold-foreground">
          Ver
          <ChevronRight aria-hidden className="size-4" />
        </span>
      </Link>
    </div>
  );
}

function LiveDot() {
  return <span aria-hidden className="size-2 flex-none animate-pulse rounded-full bg-gold" />;
}
