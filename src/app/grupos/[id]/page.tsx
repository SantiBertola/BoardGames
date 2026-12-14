import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Package, Users } from "lucide-react";
import { getMyGroup } from "@/modules/grupos";

export const metadata: Metadata = { title: "Inicio del grupo" };

/**
 * Inicio del grupo, hoy sin partidas (boceto 2b): qué hacer primero mientras
 * tanto. Cuando existan las partidas (Sprint 3), acá van la partida en curso,
 * "Nueva partida", la tabla corta y las últimas partidas (boceto 2a).
 */
export default function GroupHomePage({ params }: PageProps<"/grupos/[id]">) {
  return (
    <Suspense fallback={null}>
      <GroupHome params={params} />
    </Suspense>
  );
}

async function GroupHome({ params }: Pick<PageProps<"/grupos/[id]">, "params">) {
  const { id } = await params;
  // El layout ya chequeó que seas miembro; esta consulta se reusa (`cache`).
  const group = await getMyGroup(id);
  if (!group) notFound();
  const players = group.players.length;

  return (
    <>
      <section className="flex flex-col gap-2.5 rounded-2xl border border-border bg-card px-4 py-5 text-center">
        <h2 className="text-2xl font-bold">Todavía no hay partidas</h2>
        <p className="text-muted-foreground">
          Muy pronto vas a poder cargarlas. Mientras tanto, armá el grupo.
        </p>
      </section>
      <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        <NextStep
          href={`/grupos/${group.id}/juegos`}
          icon={<Package aria-hidden className="size-5.5 text-primary" />}
          title="Agregá los juegos que juegan"
          detail="Los buscamos en BGG"
        />
        <NextStep
          href={`/grupos/${group.id}/integrantes`}
          icon={<Users aria-hidden className="size-5.5 text-primary" />}
          title="Sumá a los jugadores"
          detail={players === 1 ? "1 jugador por ahora" : `${players} jugadores por ahora`}
        />
      </ul>
    </>
  );
}

function NextStep({
  href,
  icon,
  title,
  detail,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  detail: string;
}) {
  return (
    <li>
      <Link href={href} className="flex min-h-16 items-center gap-3 px-4 py-2 hover:bg-muted">
        {icon}
        <span className="flex flex-1 flex-col">
          <span className="font-semibold">{title}</span>
          <span className="text-sm text-muted-foreground">{detail}</span>
        </span>
        <ChevronRight aria-hidden className="size-5 text-muted-foreground" />
      </Link>
    </li>
  );
}
