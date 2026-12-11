import type { Metadata } from "next";
import { MIN_PASSWORD_LENGTH } from "@/modules/identidad";
import { GoogleSection } from "../google-section";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Crear cuenta" };

export default function RegisterPage({ searchParams }: PageProps<"/registrarme">) {
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Crear cuenta</h1>
      <GoogleSection origin="/registrarme" searchParams={searchParams} />
      <RegisterForm minPasswordLength={MIN_PASSWORD_LENGTH} />
    </>
  );
}
