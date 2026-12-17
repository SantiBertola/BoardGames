"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button, buttonVariants } from "@/components/ui/button";

/**
 * Pantalla de error de toda la app, en castellano y con el estilo de "No
 * encontramos esta página". Antes aparecía la de Next, en inglés ("This page
 * couldn't load"), y quedaba trabada aunque volviera la red (prueba de usuario
 * del 2026-12-17). "Reintentar" vuelve a pedir la pantalla sin recargar todo.
 */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <h1 className="text-2xl font-semibold">Algo salió mal</h1>
      <p className="text-muted-foreground">
        Puede ser la conexión. Fijate que tengas internet y probá de nuevo.
      </p>
      <div className="flex w-full max-w-xs flex-col gap-2">
        <Button size="lg" className="h-12 text-base" onClick={() => retry()}>
          Reintentar
        </Button>
        <Link
          href="/"
          className={buttonVariants({
            size: "lg",
            variant: "outline",
            className: "h-12 text-base",
          })}
        >
          Ir al inicio
        </Link>
      </div>
    </main>
  );
}
