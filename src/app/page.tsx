import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { AppLogo } from "@/components/app-logo";
import { Wordmark } from "@/components/wordmark";
import { Button, buttonVariants } from "@/components/ui/button";
import { type GroupSummary, listMyGroups } from "@/modules/grupos";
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

  const groups = await listMyGroups();

  return (
    <div className="flex w-full flex-col gap-6">
      <p className="text-lg">
        Hola, <span className="font-semibold">{user.name}</span>.
      </p>
      {groups.length === 0 ? <NoGroupYet /> : <MyGroups groups={groups} />}
      <form action={signOutAction}>
        <Button type="submit" variant="ghost" className="h-12 px-4 text-base">
          Cerrar sesión
        </Button>
      </form>
    </div>
  );
}

const primaryButton = buttonVariants({ size: "lg", className: "h-12 text-base" });

/** Sin grupo todavía (HU-04, boceto 3 de docs/bocetos/sprint-01.md). */
function NoGroupYet() {
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-primary/15 bg-card p-6">
      <h2 className="text-xl font-semibold">Armá tu grupo de juego</h2>
      <p className="text-muted-foreground">
        Creá un grupo e invitá a tus amigos, o entrá con el link que te pasaron.
      </p>
      <Link href="/grupos/nuevo" className={primaryButton}>
        Crear un grupo
      </Link>
      <p className="text-sm text-muted-foreground">¿Te pasaron un link? Abrilo y te sumás solo.</p>
    </section>
  );
}

function MyGroups({ groups }: { groups: GroupSummary[] }) {
  return (
    <section className="flex flex-col gap-3 text-left">
      <h2 className="text-xl font-semibold">Tus grupos</h2>
      <ul className="flex flex-col gap-2">
        {groups.map((group) => (
          <li key={group.id}>
            <Link
              href={`/grupos/${group.id}`}
              className="flex min-h-14 items-center gap-3 rounded-xl border border-primary/15 bg-card px-4 py-3 hover:bg-muted"
            >
              <span className="flex-1 font-medium">{group.name}</span>
              {group.role === "ADMIN" && (
                <span className="text-sm text-muted-foreground">Administrador</span>
              )}
              <ChevronRight className="size-5 text-muted-foreground" />
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href="/grupos/nuevo"
        className={buttonVariants({
          variant: "outline",
          size: "lg",
          className: "h-12 border-primary/25 bg-card text-base",
        })}
      >
        Crear otro grupo
      </Link>
    </section>
  );
}
