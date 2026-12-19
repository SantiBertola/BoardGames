"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LoaderCircle, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

/** Cuánto se espera después de la última letra antes de buscar. */
const DEBOUNCE_MS = 450;

/**
 * El buscador de la pestaña Juegos (boceto 4b). Lo escrito va a la dirección
 * (`?q=catan`) y el servidor arma los resultados: así el token de BGG nunca sale
 * del servidor, y la búsqueda sobrevive a recargar la página o a volver atrás.
 *
 * No busca con cada letra: espera a que dejes de escribir (o a que toques "Buscar"
 * en el teclado), para no pedirle de más a BGG, que tiene límites.
 */
export function GameSearchInput() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const [value, setValue] = useState(query);
  // Las búsquedas que salieron de esta caja y todavía no volvieron. Cuando BGG
  // tarda, la dirección se pone al día con una búsqueda vieja ("U") mientras ya
  // escribiste más ("Uno"): esas no tienen que pisar la caja (pasaba en el celu:
  // se borraban letras mientras escribías).
  const [sent, setSent] = useState<string[]>([]);
  // Si la búsqueda cambia desde afuera (por ejemplo, tocando "Probá con Catan" o
  // volviendo atrás), la caja muestra lo nuevo. Si es lo mismo que ya está
  // escrito, o una búsqueda que salió de acá, no la toca.
  const [previousQuery, setPreviousQuery] = useState(query);
  if (query !== previousQuery) {
    setPreviousQuery(query);
    const mine = sent.indexOf(query);
    if (mine >= 0) {
      // Esta y las anteriores ya volvieron.
      setSent(sent.slice(mine + 1));
    } else if (value.trim() !== query) {
      setValue(query);
    }
  }
  const [pending, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function search(query: string) {
    clearTimeout(timer.current);
    const trimmed = query.trim();
    if (trimmed === (searchParams.get("q") ?? "")) return;
    // Se conserva el resto de la dirección (por ejemplo, el filtro por categoría).
    const params = new URLSearchParams(searchParams);
    if (trimmed) params.set("q", trimmed);
    else params.delete("q");
    const url = params.size > 0 ? `${pathname}?${params}` : pathname;
    setSent((previous) => [...previous, trimmed]);
    // En una transición: mientras llega lo nuevo, queda a la vista lo anterior y la ruedita.
    startTransition(() => router.replace(url, { scroll: false }));
  }

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        search(value);
      }}
      className="relative"
    >
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        type="search"
        name="q"
        aria-label="Buscar un juego"
        placeholder="Buscar un juego"
        autoComplete="off"
        enterKeyHint="search"
        value={value}
        onChange={(event) => {
          const next = event.target.value;
          setValue(next);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => search(next), DEBOUNCE_MS);
        }}
        className="h-12 rounded-xl bg-card pr-11 pl-11 text-base md:text-base"
      />
      {pending && (
        <LoaderCircle
          aria-label="Buscando"
          className="absolute top-1/2 right-3.5 size-5 -translate-y-1/2 animate-spin text-muted-foreground"
        />
      )}
    </form>
  );
}

/** Lo que se ve mientras carga el buscador: la misma caja, quieta. */
export function GameSearchInputFallback() {
  return (
    <div className="relative">
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        type="search"
        aria-label="Buscar un juego"
        placeholder="Buscar un juego"
        disabled
        className="h-12 rounded-xl bg-card pl-11 text-base md:text-base"
      />
    </div>
  );
}
