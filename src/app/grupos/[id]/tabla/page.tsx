import type { Metadata } from "next";
import { Trophy } from "lucide-react";
import { ComingSoon } from "../coming-soon";

export const metadata: Metadata = { title: "Tabla" };

/** Tabla: "Muy pronto" (boceto 2e) hasta la tabla de posiciones (HU-24). */
export default function StandingsPage() {
  return (
    <ComingSoon
      icon={<Trophy aria-hidden className="size-11 text-primary" />}
      text="Acá vas a ver la tabla de posiciones del grupo, cuando haya partidas. Estamos en eso."
      action={{ section: "juegos", label: "Agregar los juegos" }}
    />
  );
}
