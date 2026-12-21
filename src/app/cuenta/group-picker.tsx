"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, Users } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const matchesText = (count: number) => (count === 1 ? "1 partida" : `${count} partidas`);

/** Una opción de la hoja: un grupo, o todos (`id` "todos"). */
export type GroupOption = {
  id: string;
  name: string;
  played: number;
  /** Tu puesto en la tabla de ese grupo (en "Todos mis grupos" no hay). */
  position: number | null;
};

/**
 * El selector de "Vos" (pedido de Santi el 2026-12-21): como "Todos los juegos"
 * en la Tabla, un botón con el grupo elegido y tu puesto ("Aca no hay amigos ·
 * 1.º") que abre la hoja "Mis grupos", con "Todos mis grupos" primero y después
 * cada grupo, con cuántas partidas jugaste en cada uno. El elegido va en azul
 * pizarra con el tilde dorado (elegido por Santi ese día) y queda en la dirección
 * (`?grupo=<id>` o `?grupo=todos`).
 */
export function MyGroupPicker({
  options,
  selectedId,
}: {
  options: GroupOption[];
  selectedId: string;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.id === selectedId) ?? options[0];

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label={`Mis grupos: ${selected.name}`}
        className="flex h-11 w-full flex-none items-center gap-2 rounded-xl border border-border bg-card px-3 text-left text-sm font-bold text-primary"
      >
        <Users aria-hidden className="size-5 flex-none" />
        <span className="flex-1 truncate">
          {selected.name}
          {selected.position ? ` · ${selected.position}.º` : ""}
        </span>
        <ChevronDown aria-hidden className="size-5 flex-none" />
      </SheetTrigger>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="mx-auto max-h-[85dvh] max-w-md gap-1 rounded-t-3xl border-0 bg-background px-4 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
      >
        <span aria-hidden className="mx-auto mt-0.5 mb-1.5 h-1.5 w-10 rounded-full bg-border" />
        <SheetTitle className="mb-1 text-lg font-bold">Mis grupos</SheetTitle>
        <ul className="flex flex-col gap-1 overflow-y-auto">
          {options.map((option) => {
            const current = option.id === selected.id;
            return (
              <li key={option.id}>
                <Link
                  href={`/cuenta?grupo=${option.id}`}
                  replace
                  scroll={false}
                  onClick={() => setOpen(false)}
                  aria-current={current ? "true" : undefined}
                  className={cn(
                    "flex min-h-[52px] items-center gap-2.5 rounded-xl px-3 py-1 text-[15px] font-semibold",
                    current && "bg-primary text-primary-foreground",
                  )}
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate">{option.name}</span>
                    <small
                      className={cn(
                        "text-xs font-medium",
                        current ? "text-primary-foreground/75" : "text-muted-foreground",
                      )}
                    >
                      {matchesText(option.played)}
                    </small>
                  </span>
                  <Check
                    aria-hidden
                    className={cn("size-5 flex-none text-gold", !current && "invisible")}
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </SheetContent>
    </Sheet>
  );
}
