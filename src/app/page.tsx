import { Suspense } from "react";
import Link from "next/link";
import { AppLogo } from "@/components/app-logo";
import { Wordmark } from "@/components/wordmark";
import { Button, buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "@/modules/identidad";
import { APP_NAME, APP_TAGLINE } from "@/shared/app-info";
import { signOutAction } from "./(cuenta)/actions";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <main className="flex w-full max-w-md flex-col items-center gap-6 text-center">
        <AppLogo size={104} className="rounded-[22%] shadow-lg shadow-primary/25" />
        <h1 className="text-5xl">
          <Wordmark />
          <span className="sr-only">{APP_NAME}</span>
        </h1>
        <p className="font-heading text-lg font-medium text-muted-foreground italic">
          {APP_TAGLINE}
        </p>
        {/* Lo de arriba es igual para todos y se sirve al instante. Lo que depende
            de la sesión se lee en cada visita y llega un momento después. */}
        <Suspense fallback={<div className="h-24" />}>
          <SessionArea />
        </Suspense>
      </main>
      <footer className="mt-16 text-xs text-muted-foreground">
        Datos de juegos:{" "}
        <a
          href="https://boardgamegeek.com"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          Powered by BGG
        </a>
      </footer>
    </div>
  );
}

async function SessionArea() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex w-full flex-col gap-3">
        <Link
          href="/ingresar"
          className={buttonVariants({ size: "lg", className: "h-12 text-base" })}
        >
          Ingresar
        </Link>
        <Link
          href="/registrarme"
          className={buttonVariants({
            variant: "outline",
            size: "lg",
            className: "h-12 border-primary/25 bg-card text-base",
          })}
        >
          Crear cuenta
        </Link>
      </div>
    );
  }

  // Por ahora, solo el saludo. La pantalla "Sin grupo todavía" llega con la HU-04.
  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-lg">
        Hola, <span className="font-semibold">{user.name}</span>.
      </p>
      <form action={signOutAction}>
        <Button type="submit" variant="outline">
          Cerrar sesión
        </Button>
      </form>
    </div>
  );
}
