"use client";

import Link from "next/link";
import { useState } from "react";
import { Ellipsis, ListOrdered } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

/**
 * Los tres puntos de la partida en curso (boceto "En curso · B"): una hoja que
 * sube desde abajo. Hoy tiene "Cambiar el orden" (HU-14); "Cancelar partida",
 * con su confirmación, se suma con la HU-18.
 */
export function MatchMenu({ gameName, orderHref }: { gameName: string; orderHref: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label="Más opciones de la partida"
        className="-mt-2 -mr-2 flex size-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
      >
        <Ellipsis aria-hidden className="size-6" />
      </SheetTrigger>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="mx-auto max-w-md gap-3 rounded-t-3xl border-0 bg-background px-4 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
      >
        <span aria-hidden className="mx-auto mt-0.5 mb-1 h-1.5 w-10 rounded-full bg-border" />
        <SheetTitle className="text-lg font-bold">{gameName}</SheetTitle>
        <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          <li>
            <Link
              href={orderHref}
              onClick={() => setOpen(false)}
              className="flex min-h-14 items-center gap-3 px-4 font-semibold hover:bg-muted"
            >
              <ListOrdered aria-hidden className="size-5 text-primary" />
              Cambiar el orden
            </Link>
          </li>
        </ul>
      </SheetContent>
    </Sheet>
  );
}
