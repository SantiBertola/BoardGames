import { cn } from "@/lib/utils";

/**
 * Lo que se ve mientras llegan los datos de una pestaña (boceto A, "Esqueleto",
 * elegido por Santi el 2026-12-17, docs/bocetos/sprint-03-cargando-y-porcentaje.md):
 * bloques grises con la forma de la pantalla que viene, que laten suave. Antes la
 * pantalla quedaba en blanco entre 0,6 y 0,9 s y parecía que no había andado.
 *
 * Son de servidor y sin datos: Next los manda enseguida, antes que la pantalla.
 */
function Bone({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse rounded-2xl bg-border", className)} />;
}

/** Para los lectores de pantalla: un aviso en lugar de los bloques. */
function Loading({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" aria-label="Cargando" className="flex flex-col gap-4">
      {children}
    </div>
  );
}

/** Inicio: "Nueva partida", el campeón o la última juntada, y la tabla corta. */
export function HomeSkeleton() {
  return (
    <Loading>
      <Bone className="h-14 rounded-xl" />
      <Bone className="mx-auto h-5 w-56 rounded-full" />
      <Bone className="h-32" />
      <Bone className="h-44" />
    </Loading>
  );
}

/** Partidas: "Nueva partida", el día y las tarjetas del historial. */
export function MatchesSkeleton() {
  return (
    <Loading>
      <Bone className="h-14 rounded-xl" />
      <Bone className="mx-auto h-5 w-48 rounded-full" />
      <Bone className="h-12" />
      <Bone className="h-20" />
      <Bone className="h-20" />
      <Bone className="h-20" />
    </Loading>
  );
}

/** Tabla: el título, el filtro, el podio de escalones y las filas. */
export function StandingsSkeleton() {
  return (
    <Loading>
      <Bone className="h-9 w-28 rounded-xl" />
      <Bone className="h-8 rounded-full" />
      <div className="flex items-end justify-center gap-2 pt-6">
        <Bone className="h-28 w-24" />
        <Bone className="h-36 w-24" />
        <Bone className="h-24 w-24" />
      </div>
      <Bone className="h-12" />
      <Bone className="h-12" />
      <Bone className="h-12" />
    </Loading>
  );
}
