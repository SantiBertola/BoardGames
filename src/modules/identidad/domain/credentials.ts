/**
 * Reglas de los datos para registrarse e ingresar (HU-01).
 *
 * TypeScript puro: sin base de datos, sin Next ni React. Por eso se testea
 * fácil y rápido (ver credentials.test.ts).
 */

export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;
export const MAX_NAME_LENGTH = 50;

export type RegistrationInput = { name: string; email: string; password: string };
export type SignInInput = { email: string; password: string };

/** Errores por campo, listos para mostrar debajo de cada input. */
export type FieldErrors<T> = Partial<Record<keyof T, string>>;

export type Validation<T> = { ok: true; value: T } | { ok: false; errors: FieldErrors<T> };

// Simple a propósito: algo@algo.algo, sin espacios. La validación real del
// email es que la persona pueda recibir mails (verificación, Sprint 2).
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Normaliza el email: sin espacios alrededor y en minúsculas. */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function emailError(email: string): string | undefined {
  if (email === "") return "Ingresá tu email.";
  if (!EMAIL_PATTERN.test(email)) return "Ese email no parece válido.";
  return undefined;
}

export function validateRegistration(input: RegistrationInput): Validation<RegistrationInput> {
  const name = input.name.trim().replace(/\s+/g, " ");
  const email = normalizeEmail(input.email);
  const { password } = input;
  const errors: FieldErrors<RegistrationInput> = {};

  if (name === "") errors.name = "Ingresá tu nombre.";
  else if (name.length > MAX_NAME_LENGTH)
    errors.name = `El nombre puede tener hasta ${MAX_NAME_LENGTH} caracteres.`;

  const emailProblem = emailError(email);
  if (emailProblem) errors.email = emailProblem;

  if (password.length < MIN_PASSWORD_LENGTH)
    errors.password = `La contraseña tiene que tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`;
  else if (password.length > MAX_PASSWORD_LENGTH)
    errors.password = `La contraseña puede tener hasta ${MAX_PASSWORD_LENGTH} caracteres.`;

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { name, email, password } };
}

export function validateSignIn(input: SignInInput): Validation<SignInInput> {
  const email = normalizeEmail(input.email);
  const errors: FieldErrors<SignInInput> = {};

  const emailProblem = emailError(email);
  if (emailProblem) errors.email = emailProblem;
  if (input.password === "") errors.password = "Ingresá tu contraseña.";

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { email, password: input.password } };
}

export type NameValidation = { ok: true; value: string } | { ok: false; error: string };

/**
 * El nombre que elegís en la bienvenida de la primera vez ("¿Con qué nombre
 * jugás?"): sin espacios de más, obligatorio y con el mismo largo que al crear la
 * cuenta. Es el que después llevás a los grupos que armás.
 */
export function validateDisplayName(name: string): NameValidation {
  const value = name.trim().replace(/\s+/g, " ");
  if (value === "") return { ok: false, error: "Poné cómo te llamás." };
  if (value.length > MAX_NAME_LENGTH)
    return { ok: false, error: `El nombre puede tener hasta ${MAX_NAME_LENGTH} caracteres.` };
  return { ok: true, value };
}
