import type { Metadata } from "next";
import { GoogleSection } from "../google-section";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Ingresar" };

export default function SignInPage({ searchParams }: PageProps<"/ingresar">) {
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Ingresar</h1>
      <GoogleSection origin="/ingresar" searchParams={searchParams} />
      <SignInForm />
    </>
  );
}
