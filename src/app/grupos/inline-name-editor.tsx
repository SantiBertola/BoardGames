"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { NameFormState } from "./actions";

type Props = {
  /** El nombre de hoy: es lo que aparece escrito al tocar "Editar". */
  name: string;
  action: (previous: NameFormState, formData: FormData) => Promise<NameFormState>;
  maxLength: number;
  /** Nombre del campo para lectores de pantalla, por ejemplo "Nombre del grupo". */
  fieldLabel: string;
  /** Nombre del botón "Editar" para lectores de pantalla, por ejemplo "Editar a Tomi". */
  editLabel: string;
  /** Lo que se ve en la fila cuando no se está editando (avatar, nombre, etiquetas). */
  children: React.ReactNode;
};

/**
 * Editar un nombre ahí mismo, sin ir a otra página (boceto 2d): sirve para el
 * nombre del grupo (HU-32, en la hoja "Tus grupos") y el de los invitados
 * (HU-33, en la lista de jugadores).
 *
 * Tocás "Editar" y la fila se convierte en el campo, con el nombre ya escrito y el
 * teclado abierto. Enter o "Guardar" guardan; Escape o "Cancelar" vuelven atrás
 * sin cambios. Los errores (como un nombre repetido) aparecen debajo del campo.
 */
export function InlineNameEditor({ editLabel, children, ...formProps }: Props) {
  const [editing, setEditing] = useState(false);
  const editButton = useRef<HTMLButtonElement>(null);

  // Al terminar (guardando o cancelando), el foco vuelve al botón "Editar":
  // así quien usa el teclado o un lector de pantalla no queda perdido.
  function finish() {
    setEditing(false);
    requestAnimationFrame(() => editButton.current?.focus());
  }

  if (editing) return <EditForm {...formProps} onDone={finish} />;

  return (
    <div className="flex min-h-14 items-center gap-3 px-4 py-1">
      {children}
      <Button
        ref={editButton}
        type="button"
        variant="ghost"
        aria-label={editLabel}
        className="-mr-2 h-12 px-3 text-base font-semibold text-primary"
        onClick={() => setEditing(true)}
      >
        Editar
      </Button>
    </div>
  );
}

/**
 * El formulario se arma cada vez que tocás "Editar" y se desarma al terminar:
 * así arranca siempre limpio, sin el error de la vez anterior.
 */
function EditForm({
  name,
  action,
  maxLength,
  fieldLabel,
  onDone,
}: Omit<Props, "editLabel" | "children"> & { onDone: () => void }) {
  const [state, formAction, pending] = useActionState(
    async (previous: NameFormState, formData: FormData) => {
      const next = await action(previous, formData);
      if (next?.saved) onDone();
      return next;
    },
    null,
  );
  const id = useId();
  const errorId = `${id}-error`;
  const input = useRef<HTMLInputElement>(null);

  // Al abrirse, el teclado aparece solo (autoFocus) y el cursor queda al final
  // del nombre, listo para corregirlo. Solo la primera vez: después, el cursor
  // queda donde lo ponga la persona.
  useEffect(() => {
    const field = input.current;
    if (field) field.setSelectionRange(field.value.length, field.value.length);
  }, []);
  const error = state?.fieldErrors?.name ?? state?.formError;

  return (
    <form
      action={formAction}
      noValidate
      className="flex flex-col gap-2 bg-secondary px-3 py-3"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          // Que el Escape cancele solo la edición: si el campo está adentro de la
          // hoja "Tus grupos", la hoja queda abierta.
          event.stopPropagation();
          onDone();
        }
      }}
    >
      <Input
        name="name"
        aria-label={fieldLabel}
        autoComplete="off"
        ref={input}
        autoFocus
        maxLength={maxLength}
        defaultValue={state?.values.name ?? name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="h-12 bg-card text-base"
      />
      {error && (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          className="h-12 px-4 text-base font-semibold text-primary"
          onClick={onDone}
        >
          Cancelar
        </Button>
        <Button type="submit" className="h-12 px-5 text-base font-semibold" disabled={pending}>
          {pending ? "Guardando…" : "Guardar"}
        </Button>
      </div>
    </form>
  );
}
