import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { initials } from "@/shared/initials";

/**
 * La franja de arriba de todas las pantallas con la sesión iniciada: fija arriba,
 * con el contenido en la misma columna centrada que el resto.
 */
export function TopBarFrame({ children }: { children: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background">
      <div className="mx-auto flex min-h-15 w-full max-w-md items-center gap-1.5 py-1.5 pr-2 pl-3">
        {children}
      </div>
    </header>
  );
}

/**
 * Barra de las pantallas de un solo paso (crear grupo, tu cuenta): volver y el
 * título. Es la única que lleva la flecha de volver (docs/bocetos/sprint-02.md).
 */
export function BackTopBar({ title, backHref = "/" }: { title: string; backHref?: string }) {
  return (
    <TopBarFrame>
      <Link
        href={backHref}
        aria-label="Volver"
        className="-ml-2 flex size-12 flex-none items-center justify-center rounded-lg hover:bg-muted"
      >
        <ChevronLeft aria-hidden className="size-6" />
      </Link>
      <h1 className="truncate text-xl font-bold">{title}</h1>
    </TopBarFrame>
  );
}

/** El círculo con las iniciales de una persona. */
export function Avatar({
  name,
  tone = "primary",
  className,
}: {
  name: string;
  /** "primary" para personas con cuenta; "soft" para los invitados. */
  tone?: "primary" | "soft";
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-10 flex-none items-center justify-center rounded-full text-sm font-bold",
        tone === "primary" ? "bg-primary text-primary-foreground" : "bg-secondary text-primary",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}

/** Tu inicial, arriba a la derecha: abre tu cuenta (boceto 5a). */
export function AccountLink({ userName }: { userName: string }) {
  return (
    <Link
      href="/cuenta"
      aria-label="Tu cuenta"
      className="flex size-12 flex-none items-center justify-center rounded-lg hover:bg-muted"
    >
      <Avatar name={userName} />
    </Link>
  );
}
