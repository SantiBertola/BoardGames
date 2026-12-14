import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Avatar, BackTopBar } from "@/components/top-bar";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/modules/identidad";
import { signOutAction } from "../(cuenta)/actions";

export const metadata: Metadata = { title: "Tu cuenta" };

/**
 * Tu cuenta (boceto 5a). Es de la persona, no del grupo: se abre tocando tu
 * inicial y no tiene la barra de abajo. Por ahora: tu nombre, tu email y
 * "Cerrar sesión". El aviso de verificar el email (HU-31), cambiar la contraseña
 * (HU-03) y cambiar el nombre llegan con sus historias.
 */
export default function AccountPage() {
  return (
    <div className="flex flex-1 flex-col">
      {/* Volver va a `/`, que te devuelve a tu último grupo. */}
      <BackTopBar title="Tu cuenta" />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 py-6">
        <Suspense fallback={<div className="h-14" />}>
          <Account />
        </Suspense>
      </main>
    </div>
  );
}

async function Account() {
  const user = await getCurrentUser();
  if (!user) redirect("/ingresar");

  return (
    <>
      <section className="flex items-center gap-3">
        <Avatar name={user.name} className="size-14 text-xl" />
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-lg font-semibold">{user.name}</span>
          <span className="truncate text-sm text-muted-foreground">{user.email}</span>
        </div>
      </section>
      <form action={signOutAction} className="mt-auto flex flex-col">
        <Button type="submit" variant="ghost" className="h-12 text-base font-semibold text-primary">
          Cerrar sesión
        </Button>
      </form>
    </>
  );
}
