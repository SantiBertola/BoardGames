"use client";

import { useActionState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormError, FormField } from "@/components/form-field";
import type { AddPlayerState } from "../../actions";

type Props = {
  action: (previous: AddPlayerState, formData: FormData) => Promise<AddPlayerState>;
  maxLength: number;
};

/**
 * Agregar un jugador invitado (HU-08), debajo de la lista de jugadores (boceto 2c).
 * Solo se muestra a los administradores.
 */
export function AddPlayerForm({ action, maxLength }: Props) {
  const [state, formAction, pending] = useActionState(action, null);

  return (
    // React vacía el formulario al terminar la acción: si salió bien, el campo
    // queda vacío; si hubo un error, vuelve a mostrar lo que se había escrito.
    <form action={formAction} noValidate className="flex flex-col gap-3">
      <FormField
        name="name"
        label="Agregar jugador sin cuenta"
        placeholder="Nombre"
        autoComplete="off"
        maxLength={maxLength}
        defaultValue={state?.values.name}
        error={state?.fieldErrors?.name}
        addon={
          <Button type="submit" className="h-12 px-4 text-base" disabled={pending}>
            <Plus aria-hidden className="size-5" />
            {pending ? "Agregando…" : "Agregar"}
          </Button>
        }
      />
      <FormError message={state?.formError} />
    </form>
  );
}
