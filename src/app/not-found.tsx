import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

/** Página "no encontrado" de toda la app (por ejemplo, un grupo que no es tuyo). */
export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <h1 className="text-2xl font-semibold">No encontramos esta página</h1>
      <p className="text-muted-foreground">Puede que el link esté mal o que no tengas acceso.</p>
      <Link href="/" className={buttonVariants({ size: "lg", className: "h-12 px-6 text-base" })}>
        Ir al inicio
      </Link>
    </main>
  );
}
