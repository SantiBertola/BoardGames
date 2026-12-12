import Link from "next/link";
import { ChevronLeft } from "lucide-react";

/** Barra de arriba de las pantallas de grupos: volver y el título. */
export function TopBar({ title, backHref = "/" }: { title: string; backHref?: string }) {
  return (
    <header className="flex items-center gap-1 border-b border-border px-2 py-2">
      <Link
        href={backHref}
        aria-label="Volver"
        className="flex size-12 items-center justify-center rounded-lg hover:bg-muted"
      >
        <ChevronLeft className="size-6" />
      </Link>
      <h1 className="truncate text-xl font-semibold">{title}</h1>
    </header>
  );
}
