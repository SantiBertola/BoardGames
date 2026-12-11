"use server";

import { redirect } from "next/navigation";
import {
  type FormResult,
  type RegistrationInput,
  type SignInInput,
  googleSignInOrigin,
  registerWithEmail,
  signInWithEmail,
  signOut,
  startGoogleSignIn,
} from "@/modules/identidad";

/**
 * Server Actions: funciones que corren en el servidor y se llaman desde los
 * formularios. No tienen lógica propia: leen el formulario y llaman al módulo.
 */

/** Estado del formulario: el resultado y lo que escribió la persona (sin la contraseña). */
export type FormState<T> = (FormResult<T> & { values?: Partial<T> }) | null;

const text = (formData: FormData, field: string) => String(formData.get(field) ?? "");

export async function registerAction(
  _previous: FormState<RegistrationInput>,
  formData: FormData,
): Promise<FormState<RegistrationInput>> {
  const input = {
    name: text(formData, "name"),
    email: text(formData, "email"),
    password: text(formData, "password"),
  };
  const result = await registerWithEmail(input);
  if (result.ok) redirect("/");
  return { ...result, values: { name: input.name, email: input.email } };
}

export async function signInAction(
  _previous: FormState<SignInInput>,
  formData: FormData,
): Promise<FormState<SignInInput>> {
  const input = { email: text(formData, "email"), password: text(formData, "password") };
  const result = await signInWithEmail(input);
  if (result.ok) redirect("/");
  return { ...result, values: { email: input.email } };
}

/** "Continuar con Google": manda a la persona a Google (HU-02). */
export async function googleSignInAction(formData: FormData): Promise<void> {
  const url = await startGoogleSignIn(googleSignInOrigin(formData.get("origin")));
  redirect(url);
}

export async function signOutAction(): Promise<void> {
  await signOut();
  redirect("/ingresar");
}
