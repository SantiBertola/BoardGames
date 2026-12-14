import { PoweredByBgg } from "./game-ui";

/**
 * Todo lo de Juegos (la grilla, la búsqueda y la ficha) muestra datos de BGG: el
 * logo "Powered by BGG" (condición de uso de su API) va siempre al fondo, pegado
 * a la barra de abajo, haya juegos o no (pedido por Santi el 2026-12-14).
 * `mt-auto` lo empuja al final del `<main>`, que ocupa todo el alto disponible.
 */
export default function GamesLayout({ children }: LayoutProps<"/grupos/[id]/juegos">) {
  return (
    <>
      {children}
      <footer className="mt-auto flex items-center justify-center gap-1.5 pt-4 text-xs text-muted-foreground">
        Datos de juegos: <PoweredByBgg />
      </footer>
    </>
  );
}
