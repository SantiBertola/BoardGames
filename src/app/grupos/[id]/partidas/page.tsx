import type { Metadata } from "next";
import { Dices } from "lucide-react";
import { ComingSoon } from "../coming-soon";

export const metadata: Metadata = { title: "Partidas" };

/** Partidas: "Muy pronto" (boceto 2e) hasta las historias de partidas (Sprint 3). */
export default function MatchesPage() {
  return (
    <ComingSoon
      icon={<Dices aria-hidden className="size-11 text-primary" />}
      text="Acá vas a cargar las partidas y ver quién va ganando. Estamos en eso."
      action={{ section: "juegos", label: "Agregar los juegos" }}
    />
  );
}
