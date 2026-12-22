import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { TopBarFrame } from "@/components/top-bar";
import { Wordmark } from "@/components/wordmark";
import { getCurrentUser, getMyAvatarUrl, needsWelcome } from "@/modules/identidad";
import { APP_NAME } from "@/shared/app-info";
import { finishWelcomeAction } from "./actions";
import { WelcomeForm } from "./welcome-form";

export const metadata: Metadata = { title: "Bienvenida" };

// Depende de la sesión y puede terminar en una redirección: se arma entera, como `/`.
export const instant = false;

/**
 * La bienvenida de la primera vez (pedido de Santi el 2026-12-22): `/` trae acá a
 * quien todavía no eligió su nombre. Sin sesión, o si ya pasó, vuelve a `/`.
 * Va sin barras, como la invitación: todavía no está en ningún grupo.
 */
export default async function WelcomePage() {
  const user = await getCurrentUser();
  if (!user || !(await needsWelcome())) redirect("/");
  const avatarUrl = await getMyAvatarUrl();

  return (
    <div className="flex flex-1 flex-col">
      <TopBarFrame>
        <p className="flex min-h-12 flex-1 items-center justify-center text-2xl">
          <Wordmark />
          <span className="sr-only">{APP_NAME}</span>
        </p>
      </TopBarFrame>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-4 py-5">
        <WelcomeForm accountName={user.name} avatarUrl={avatarUrl} action={finishWelcomeAction} />
      </main>
    </div>
  );
}
