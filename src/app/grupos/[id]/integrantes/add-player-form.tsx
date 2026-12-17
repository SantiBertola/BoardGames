"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Check, Plus, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { AddPlayerState } from "../../actions";
import { CONNECTION_ERROR, withConnectionError } from "@/app/connection";

type Props = {
  action: (previous: AddPlayerState, formData: FormData) => Promise<AddPlayerState>;
  maxLength: number;
};

/**
 * "Agregar jugador" (HU-08), debajo de la lista de jugadores: un botón blanco
 * con borde, como en el boceto de la HU-07 (docs/bocetos/sprint-03-administradores.html),
 * que abre una ventanita arriba de todo con el nombre. Antes el campo estaba
 * siempre a la vista (pedido de Santi el 2026-12-17: "está feo").
 *
 * La ventanita no se cierra al agregar: queda vacía y dice a quién agregaste,
 * para cargar varios seguidos (en la juntada, los que no tienen la app). Se
 * cierra con la ✕, Escape o tocando afuera. Solo la ven los administradores.
 */
export function AddPlayerForm(props: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-card text-base font-bold text-primary shadow-sm hover:bg-muted"
      >
        <UserPlus aria-hidden className="size-5" />
        Agregar jugador
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="top-[12dvh] translate-y-0 gap-4 p-5 sm:max-w-sm">
          {/* Se arma cada vez que se abre: arranca limpio, sin el error de antes. */}
          <AddForm {...props} />
        </DialogContent>
      </Dialog>
    </>
  );
}

function AddForm({ action, maxLength }: Props) {
  const [added, setAdded] = useState<string | null>(null);
  // El campo es controlado: React vacía los formularios al terminar la acción,
  // pero eso llega recién con la lista nueva y se comía lo que ya se estaba
  // escribiendo para el siguiente. Así, solo se vacía si se agregó bien y
  // nadie lo cambió mientras tanto.
  const [value, setValue] = useState("");
  const [state, formAction, pending] = useActionState(
    async (previous: AddPlayerState, formData: FormData) => {
      const sent = String(formData.get("name") ?? "");
      const next = await withConnectionError(action, {
        formError: CONNECTION_ERROR,
        values: { name: sent },
      })(previous, formData);
      if (next?.saved) setValue((current) => (current === sent ? "" : current));
      setAdded(next?.saved ? sent.trim().replace(/\s+/g, " ") : null);
      return next;
    },
    null,
  );
  const input = useRef<HTMLInputElement>(null);
  const error = state?.fieldErrors?.name ?? state?.formError;

  // Después de agregar, el foco vuelve al campo (vacío) para seguir con el próximo.
  useEffect(() => {
    if (added) input.current?.focus();
  }, [added]);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-1 pr-8">
        <DialogTitle className="text-lg font-bold">Agregar un jugador sin cuenta</DialogTitle>
        <DialogDescription className="text-sm text-muted-foreground">
          Para los que juegan pero no tienen la app. Si después entran con el link, se quedan con
          sus partidas.
        </DialogDescription>
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <Input
            name="name"
            aria-label="Nombre del jugador"
            placeholder="Nombre"
            autoComplete="off"
            enterKeyHint="done"
            ref={input}
            maxLength={maxLength}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            aria-invalid={error ? true : undefined}
            className="h-12 text-base"
          />
          <Button type="submit" className="h-12 px-4 text-base" disabled={pending}>
            <Plus aria-hidden className="size-5" />
            {pending ? "Agregando…" : "Agregar"}
          </Button>
        </div>
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : (
          added && (
            <p
              role="status"
              className="flex items-center gap-1.5 text-sm font-semibold text-primary"
            >
              <Check aria-hidden className="size-4" />
              Listo, {added} ya está en el grupo. Podés agregar otro.
            </p>
          )
        )}
      </div>
    </form>
  );
}
