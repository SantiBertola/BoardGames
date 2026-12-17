"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { NameFormState } from "./actions";
import { CONNECTION_ERROR, withConnectionError } from "@/app/connection";

type Props = {
  /** El nombre de hoy: es lo que aparece escrito al abrir la ventana. */
  name: string;
  action: (previous: NameFormState, formData: FormData) => Promise<NameFormState>;
  maxLength: number;
  /** Título de la ventana, por ejemplo "Cambiarle el nombre a Tomi". */
  title: string;
  /** Nombre del campo para lectores de pantalla, por ejemplo "Nombre del grupo". */
  fieldLabel: string;
  /** Nombre del botón "Editar" para lectores de pantalla, por ejemplo "Editar a Tomi". */
  editLabel: string;
  /** Lo que se ve en la fila (avatar, nombre, etiquetas). */
  children: React.ReactNode;
};

/**
 * Cambiar un nombre sin ir a otra página: sirve para el nombre del grupo (HU-32,
 * en la hoja "Tus grupos") y el de los invitados (HU-33, en la lista de jugadores).
 *
 * La fila queda como está y "Editar" abre una ventanita arriba de todo, con un
 * título que dice qué estás cambiando. Va arriba y no en el medio para que el
 * teclado del celular no la tape. Enter o "Guardar" guardan; Escape, la ✕ o
 * tocar afuera cierran sin cambios. Los errores (como un nombre repetido)
 * aparecen debajo del campo.
 */
export function NameEditor({ editLabel, children, ...formProps }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-14 items-center gap-3 px-4 py-1">
      {children}
      <Button
        type="button"
        variant="ghost"
        aria-label={editLabel}
        className="-mr-2 h-12 px-3 text-base font-semibold text-primary"
        onClick={() => setOpen(true)}
      >
        Editar
      </Button>
      {/* Al cerrarse, la ventana devuelve el foco al botón "Editar" sola. */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="top-[12dvh] translate-y-0 gap-4 p-5 sm:max-w-sm">
          {/* El formulario se arma cada vez que se abre: arranca limpio, sin el error de antes. */}
          <EditForm {...formProps} onSaved={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function EditForm({
  name,
  action,
  maxLength,
  title,
  fieldLabel,
  onSaved,
}: Omit<Props, "editLabel" | "children"> & { onSaved: () => void }) {
  const [state, formAction, pending] = useActionState(
    async (previous: NameFormState, formData: FormData) => {
      const next = await withConnectionError(action, (_previous, data: FormData) => ({
        formError: CONNECTION_ERROR,
        values: { name: String(data.get("name") ?? "") },
      }))(previous, formData);
      if (next?.saved) onSaved();
      return next;
    },
    null,
  );
  const id = useId();
  const errorId = `${id}-error`;
  const input = useRef<HTMLInputElement>(null);

  // La ventana pone el foco en el campo (abre el teclado); acá dejamos el cursor
  // al final del nombre, listo para corregirlo. Solo la primera vez.
  useEffect(() => {
    const field = input.current;
    if (field) field.setSelectionRange(field.value.length, field.value.length);
  }, []);
  const error = state?.fieldErrors?.name ?? state?.formError;

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      <DialogTitle className="pr-8 text-lg font-bold">{title}</DialogTitle>
      <div className="flex flex-col gap-2">
        <Input
          name="name"
          aria-label={fieldLabel}
          autoComplete="off"
          enterKeyHint="done"
          ref={input}
          maxLength={maxLength}
          defaultValue={state?.values.name ?? name}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="h-12 text-base"
        />
        {error && (
          <p id={errorId} className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
      <Button type="submit" className="h-12 w-full text-base font-semibold" disabled={pending}>
        {pending ? "Guardando…" : "Guardar"}
      </Button>
    </form>
  );
}
