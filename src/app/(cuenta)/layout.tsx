import Link from "next/link";
import { APP_NAME, APP_TAGLINE } from "@/shared/app-info";

/** Marco común de "Ingresar" y "Crear cuenta" (ver docs/bocetos/sprint-01.md). */
export default function AccountLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex flex-1 flex-col items-center px-6 py-12">
      <Link href="/" className="mb-8 flex flex-col items-center gap-1 text-center">
        <span className="text-4xl" aria-hidden="true">
          🎲
        </span>
        <span className="text-2xl font-bold tracking-tight">{APP_NAME}</span>
        <span className="text-sm text-muted-foreground">{APP_TAGLINE}</span>
      </Link>
      <main className="w-full max-w-sm">{children}</main>
    </div>
  );
}
