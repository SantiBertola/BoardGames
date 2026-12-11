import type { Metadata } from "next";
import { MIN_PASSWORD_LENGTH } from "@/modules/identidad";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Crear cuenta" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="mb-6 text-xl font-semibold">Crear cuenta</h1>
      <RegisterForm minPasswordLength={MIN_PASSWORD_LENGTH} />
    </>
  );
}
