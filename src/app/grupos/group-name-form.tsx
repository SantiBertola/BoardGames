"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { FormError, FormField } from "@/components/form-field";
import type { GroupNameState } from "./actions";
import { CONNECTION_ERROR, withConnectionError } from "@/app/connection";

type Props = {
  action: (previous: GroupNameState, formData: FormData) => Promise<GroupNameState>;
  maxLength: number;
  label?: string;
  placeholder?: string;
  defaultName?: string;
  hint?: string;
  submitLabel: string;
  pendingLabel: string;
};

/**
 * Un formulario con un solo campo de nombre: sirve para crear el grupo (HU-04),
 * renombrarlo (HU-32) y renombrar a un jugador invitado (HU-33).
 */
export function GroupNameForm({
  action,
  maxLength,
  label = "Nombre del grupo",
  placeholder = "Los de los jueves",
  defaultName,
  hint,
  submitLabel,
  pendingLabel,
}: Props) {
  const [state, formAction, pending] = useActionState(
    withConnectionError(action, (_previous, formData: FormData) => ({
      formError: CONNECTION_ERROR,
      values: { name: String(formData.get("name") ?? "") },
    })),
    null,
  );

  return (
    // noValidate: los errores los muestra la app, en español y con el mismo estilo.
    <form action={formAction} noValidate className="flex flex-1 flex-col gap-4">
      <FormField
        name="name"
        label={label}
        placeholder={placeholder}
        autoComplete="off"
        maxLength={maxLength}
        defaultValue={state?.values.name ?? defaultName}
        error={state?.fieldErrors?.name}
      />
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      <FormError message={state?.formError} />
      <Button type="submit" size="lg" className="mt-auto h-12 text-base" disabled={pending}>
        {pending ? pendingLabel : submitLabel}
      </Button>
    </form>
  );
}
