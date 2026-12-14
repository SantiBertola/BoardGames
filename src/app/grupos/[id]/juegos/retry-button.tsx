"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

/** "Reintentar" del aviso de BGG (boceto 4c): vuelve a pedirle la página al servidor. */
export function RetryButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      onClick={() => startTransition(() => router.refresh())}
      disabled={pending}
      className="min-h-12 shrink-0 px-1 text-sm font-bold text-primary disabled:opacity-60"
    >
      {pending ? "Reintentando…" : "Reintentar"}
    </button>
  );
}
