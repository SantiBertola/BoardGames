import Link from "next/link";
import { AppLogo } from "@/components/app-logo";
import { Wordmark } from "@/components/wordmark";
import { APP_NAME, APP_TAGLINE } from "@/shared/app-info";

/** Marco común de "Ingresar" y "Crear cuenta" (ver docs/bocetos/sprint-01.md). */
export default function AccountLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex flex-1 flex-col items-center px-6 py-12">
      <Link href="/" className="mb-8 flex flex-col items-center gap-1 text-center">
        <AppLogo size={64} className="mb-2 rounded-[22%]" />
        <Wordmark className="text-3xl" />
        <span className="sr-only">{APP_NAME}</span>
        <span className="mt-1 font-heading text-sm text-muted-foreground italic">
          {APP_TAGLINE}
        </span>
      </Link>
      <main className="w-full max-w-sm">{children}</main>
    </div>
  );
}
