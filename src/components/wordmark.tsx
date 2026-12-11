import { cn } from "@/lib/utils";

/**
 * El nombre escrito como logo: "Casi" liviano y "Gano" fuerte, con un subrayado dorado
 * que no llega a cubrir toda la palabra. Casi ganaste. (docs/identidad-visual.md)
 *
 * Es solo visual (aria-hidden): quien lo use pone al lado el nombre para lectores de pantalla.
 */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("font-heading leading-none tracking-tight", className)}>
      <span className="font-medium">Casi</span>
      <span className="relative font-extrabold">
        Gano
        <span className="absolute -bottom-[0.12em] left-0 h-[0.14em] w-[82%] rounded-full bg-gold" />
      </span>
    </span>
  );
}
