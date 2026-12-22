"use client";

import Link from "next/link";
import { useSelectedLayoutSegments } from "next/navigation";
import { Dices, House, Package, Trophy, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { LiveMatchCard } from "./live-match-card";

/**
 * Las cinco secciones del grupo, abajo, al alcance del pulgar (boceto 2b).
 * `segment` es la parte de la dirección después de `/grupos/[id]` (null = Inicio).
 */
const SECTIONS = [
  { segment: null, label: "Inicio", Icon: House },
  { segment: "partidas", label: "Partidas", Icon: Dices },
  { segment: "tabla", label: "Tabla", Icon: Trophy },
  { segment: "juegos", label: "Juegos", Icon: Package },
  { segment: "integrantes", label: "Grupo", Icon: Users },
] as const;

/**
 * Las pantallas de un solo paso, con sus botones abajo, van sin la barra (como en
 * los bocetos del Sprint 3): armar una partida, "¿Quién arranca?", finalizar y
 * cargar una partida ya jugada (HU-20), y "Ordenar los juegos" (HU-34).
 */
function isFocusedTask(segments: string[]): boolean {
  const [section, page, subpage] = segments;
  return (
    (section === "partidas" &&
      (page === "nueva" ||
        page === "ya-jugada" ||
        subpage === "orden" ||
        subpage === "finalizar")) ||
    (section === "juegos" && page === "ordenar")
  );
}

export function BottomNav({ groupId }: { groupId: string }) {
  const segments = useSelectedLayoutSegments();
  if (isFocusedTask(segments)) return null;
  const current = segments[0] ?? null;
  // La tarjeta de la partida en curso, salvo en Inicio y Partidas, que ya tienen la
  // tarjeta azul, y dentro de la partida (boceto 1 · C de sprint-03-prueba-22).
  const showLiveMatch = current !== null && current !== "partidas";

  return (
    <div className="sticky bottom-0 z-20">
      {showLiveMatch && <LiveMatchCard groupId={groupId} path={segments.join("/")} />}
      <nav
        aria-label="Secciones del grupo"
        className="border-t border-border bg-card pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="mx-auto flex w-full max-w-md px-0.5 pt-1 pb-2">
          {SECTIONS.map(({ segment, label, Icon }) => {
            const active = segment === current;
            return (
              <li key={label} className="flex-1">
                <Link
                  href={segment ? `/grupos/${groupId}/${segment}` : `/grupos/${groupId}`}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-13 flex-col items-center justify-center gap-0.5 text-xs font-medium text-muted-foreground",
                    active && "font-bold text-primary",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-7.5 w-13 items-center justify-center rounded-full",
                      active && "bg-secondary",
                    )}
                  >
                    <Icon aria-hidden className="size-5.5" />
                  </span>
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
