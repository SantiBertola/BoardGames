"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { signInAction } from "../actions";
import { FormError, FormField } from "@/components/form-field";

export function SignInForm() {
  const [state, formAction, pending] = useActionState(signInAction, null);
  const errors = state && !state.ok ? state.fieldErrors : undefined;

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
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
        autoComplete="current-password"
        error={errors?.password}
      />
      <FormError message={state && !state.ok ? state.formError : undefined} />
      <Button type="submit" size="lg" className="mt-2 h-12 text-base" disabled={pending}>
        {pending ? "Ingresando…" : "Ingresar"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        ¿No tenés cuenta?{" "}
        <Link href="/registrarme" className="font-medium text-foreground underline">
          Creá una
        </Link>
      </p>
    </form>
  );
}
