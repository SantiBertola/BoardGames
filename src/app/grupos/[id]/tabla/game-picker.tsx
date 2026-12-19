"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, Dices } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { StandingsGame } from "@/modules/estadisticas";
import { cn } from "@/lib/utils";
import { GameThumbnail } from "../juegos/game-ui";

const matchesText = (count: number) => (count === 1 ? "1 partida" : `${count} partidas`);

/**
 * El selector de juego de la Tabla (HU-25, boceto B de
 * docs/bocetos/sprint-03-tabla-por-juego.md, elegido por Santi el 2026-12-19):
 * un botón con el juego elegido ("Todos los juegos" con el dado, o la caja del
 * juego) que abre la hoja "Ver la tabla de", con cada juego, su caja y cuántas
 * partidas tiene. El elegido lleva el tilde; tocar una fila cambia la tabla y
 * cierra la hoja. Cada fila es un link: el juego queda en la dirección
 * (`?juego=<id>`), junto con el orden.
 */
export function GamePicker({
  games,
  selected,
  allMatches,
  hrefFor,
}: {
  games: StandingsGame[];
  selected: StandingsGame | null;
  /** Cuántas partidas cuentan entre todos los juegos. */
  allMatches: number;
  /** La dirección de la tabla con cada juego (null = todos), ya con el orden. */
  hrefFor: Record<string, string>;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label={`Ver la tabla de: ${selected?.name ?? "Todos los juegos"}`}
        className="flex h-11 w-full flex-none items-center gap-2 rounded-xl border border-border bg-card px-3 text-left text-sm font-bold text-primary"
      >
        {selected ? (
          <GameThumbnail
            name={selected.name}
            url={selected.thumbnailUrl}
            className="size-[22px] rounded-[5px] text-[9px]"
          />
        ) : (
          <Dices aria-hidden className="size-5 flex-none" />
        )}
        <span className="flex-1 truncate">{selected?.name ?? "Todos los juegos"}</span>
        <ChevronDown aria-hidden className="size-5 flex-none" />
      </SheetTrigger>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="mx-auto max-h-[85dvh] max-w-md gap-1 rounded-t-3xl border-0 bg-background px-4 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
      >
        <span aria-hidden className="mx-auto mt-0.5 mb-1.5 h-1.5 w-10 rounded-full bg-border" />
        <SheetTitle className="mb-1 text-lg font-bold">Ver la tabla de</SheetTitle>
        <ul className="flex flex-col divide-y divide-secondary overflow-y-auto">
          <PickerRow
            href={hrefFor[""]}
            current={selected === null}
            onPick={() => setOpen(false)}
            icon={
              <span className="flex size-[30px] flex-none items-center justify-center">
                <Dices aria-hidden className="size-6 text-foreground" />
              </span>
            }
            name="Todos los juegos"
            detail={matchesText(allMatches)}
          />
          {games.map((game) => (
            <PickerRow
              key={game.id}
              href={hrefFor[game.id]}
              current={selected?.id === game.id}
              onPick={() => setOpen(false)}
              icon={
                <GameThumbnail
                  name={game.name}
                  url={game.thumbnailUrl}
                  className="size-[30px] rounded-md text-[10px]"
                />
              }
              name={game.name}
              detail={matchesText(game.matches)}
            />
          ))}
        </ul>
      </SheetContent>
    </Sheet>
  );
}

function PickerRow({
  href,
  current,
  onPick,
  icon,
  name,
  detail,
}: {
  href: string;
  current: boolean;
  onPick: () => void;
  icon: React.ReactNode;
  name: string;
  detail: string;
}) {
  return (
    <li>
      <Link
        href={href}
        replace
        scroll={false}
        onClick={onPick}
        aria-current={current ? "true" : undefined}
        className="flex min-h-[52px] items-center gap-2.5 py-1 text-[15px] font-semibold"
      >
        {icon}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate">{name}</span>
          <small className="text-xs font-medium text-muted-foreground">{detail}</small>
        </span>
        <Check
          aria-hidden
          className={cn("size-5 flex-none text-primary", !current && "invisible")}
        />
      </Link>
    </li>
  );
}
