"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { FormError, FormField } from "@/components/form-field";
import { createGroupAction } from "../actions";

export function CreateGroupForm({ maxLength }: { maxLength: number }) {
  const [state, formAction, pending] = useActionState(createGroupAction, null);
  const failed = state && !state.ok ? state : undefined;

  return (
    // noValidate: los errores los muestra la app, en español y con el mismo estilo.
    <form action={formAction} noValidate className="flex flex-1 flex-col gap-4">
      <FormField
        name="name"
        label="Nombre del grupo"
        placeholder="Los de los jueves"
        autoComplete="off"
        maxLength={maxLength}
        defaultValue={state?.values?.name}
        error={failed?.fieldErrors?.name}
      />
      <p className="text-sm text-muted-foreground">
        Vas a quedar como administrador y con tu jugador ya creado.
      </p>
      <FormError message={failed?.formError} />
      <Button type="submit" size="lg" className="mt-auto h-12 text-base" disabled={pending}>
        {pending ? "Creando grupo…" : "Crear grupo"}
      </Button>
    </form>
  );
}
