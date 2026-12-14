"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";

/**
 * "Muy pronto" (boceto 2e): las secciones que todavía no existen se ven desde ya
 * en la barra de abajo, así no cambia de forma cuando lleguen, y ofrecen algo
 * para hacer mientras tanto.
 *
 * Es de cliente para leer el id del grupo de la dirección (`useParams`): así la
 * pantalla no espera al servidor y aparece al instante al tocar la pestaña.
 */
export function ComingSoon({
  icon,
  text,
  action,
}: {
  /** El ícono de la sección, ya dibujado (a un componente de cliente no se le puede pasar una función). */
  icon: React.ReactNode;
  text: string;
  /** A qué sección del mismo grupo lleva el botón, por ejemplo "juegos". */
  action: { section: string; label: string };
}) {
  const { id } = useParams<{ id: string }>();
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-3 px-2 text-center">
      {icon}
      <h2 className="text-2xl font-bold">Muy pronto</h2>
      <p className="text-muted-foreground">{text}</p>
      <Link
        href={`/grupos/${id}/${action.section}`}
        className={buttonVariants({
          variant: "outline",
          className:
            "mt-1 h-12 border-primary/30 bg-card px-5 text-base font-semibold text-primary",
        })}
      >
        {action.label}
      </Link>
    </section>
  );
}
