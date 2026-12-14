import type { Metadata } from "next";
import { Package } from "lucide-react";
import { ComingSoon } from "../coming-soon";

export const metadata: Metadata = { title: "Juegos" };

/** Juegos: "Muy pronto" (boceto 2e) hasta que llegue el catálogo con BGG (HU-10). */
export default function GamesPage() {
  return (
    <ComingSoon
      icon={<Package aria-hidden className="size-11 text-primary" />}
      text="Acá vas a buscar los juegos que juegan y agregarlos desde BoardGameGeek. Estamos en eso."
      action={{ section: "integrantes", label: "Sumar a los jugadores" }}
    />
  );
}
