import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/identidad";
import { MAX_GROUP_NAME_LENGTH } from "@/modules/grupos";
import { TopBar } from "../top-bar";
import { CreateGroupForm } from "./create-group-form";

export const metadata: Metadata = { title: "Nuevo grupo" };

/** Crear grupo (HU-04, boceto 4 de docs/bocetos/sprint-01.md). */
export default function NewGroupPage() {
  return (
    <div className="flex flex-1 flex-col">
      <TopBar title="Nuevo grupo" />
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col px-6 py-6">
        <Suspense fallback={null}>
          <SignedInOnly>
            <CreateGroupForm maxLength={MAX_GROUP_NAME_LENGTH} />
          </SignedInOnly>
        </Suspense>
      </main>
    </div>
  );
}

/** Sin sesión no se puede crear un grupo: manda a ingresar. */
async function SignedInOnly({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/ingresar");
  return children;
}
