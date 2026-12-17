"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { registerAction } from "../actions";
import { FormError, FormField } from "@/components/form-field";
import { CONNECTION_ERROR, withConnectionError } from "@/app/connection";

export function RegisterForm({ minPasswordLength }: { minPasswordLength: number }) {
  const [state, formAction, pending] = useActionState(
    withConnectionError(registerAction, (_previous, formData: FormData) => ({
      ok: false as const,
      formError: CONNECTION_ERROR,
      values: {
        name: String(formData.get("name") ?? ""),
        email: String(formData.get("email") ?? ""),
      },
    })),
    null,
  );
  const errors = state && !state.ok ? state.fieldErrors : undefined;

  return (
    // noValidate: los errores los muestra la app, en español y con el mismo estilo.
    <form action={formAction} noValidate className="flex flex-col gap-4">
      <FormField
        name="name"
        label="Nombre"
        autoComplete="name"
        defaultValue={state?.values?.name}
        error={errors?.name}
      />
      <FormField
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        defaultValue={state?.values?.email}
        error={errors?.email}
      />
      <FormField
        name="password"
        label="Contraseña"
        type="password"
        autoComplete="new-password"
        placeholder={`Mínimo ${minPasswordLength} caracteres`}
        error={errors?.password}
      />
      <FormError message={state && !state.ok ? state.formError : undefined} />
      <Button type="submit" size="lg" className="mt-2 h-12 text-base" disabled={pending}>
        {pending ? "Creando cuenta…" : "Crear cuenta"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        ¿Ya tenés cuenta?{" "}
        <Link href="/ingresar" className="font-medium text-foreground underline">
          Ingresá
        </Link>
      </p>
    </form>
  );
}
