import type { Metadata } from "next";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Ingresar" };

export default function SignInPage() {
  return (
    <>
      <h1 className="mb-6 text-xl font-semibold">Ingresar</h1>
      <SignInForm />
    </>
  );
}
