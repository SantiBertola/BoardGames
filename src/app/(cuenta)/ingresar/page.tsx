import type { Metadata } from "next";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Ingresar" };

export default function SignInPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Ingresar</h1>
      <SignInForm />
    </>
  );
}
