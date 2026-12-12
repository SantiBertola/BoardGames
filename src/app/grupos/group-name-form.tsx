"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { FormError, FormField } from "@/components/form-field";
import type { GroupNameState } from "./actions";

type Props = {
  action: (previous: GroupNameState, formData: FormData) => Promise<GroupNameState>;
  maxLength: number;
  defaultName?: string;
  hint?: string;
  submitLabel: string;
  pendingLabel: string;
};

/** El formulario del nombre del grupo: sirve para crearlo (HU-04) y para renombrarlo (HU-32). */
export function GroupNameForm({
  action,
  maxLength,
  defaultName,
  hint,
  submitLabel,
  pendingLabel,
}: Props) {
  const [state, formAction, pending] = useActionState(action, null);

  return (
    // noValidate: los errores los muestra la app, en español y con el mismo estilo.
    <form action={formAction} noValidate className="flex flex-1 flex-col gap-4">
      <FormField
        name="name"
        label="Nombre del grupo"
        placeholder="Los de los jueves"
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
