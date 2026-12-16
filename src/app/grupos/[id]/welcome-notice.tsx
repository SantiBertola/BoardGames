"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { PartyPopper } from "lucide-react";

/**
 * "¡Listo, Tomi! Ya estás en el grupo." (HU-06, boceto "Al terminar"): el aviso
 * amarillo que ve quien se acaba de unir con un link. Se va solo a los pocos
 * segundos y saca `?bienvenida` de la dirección, para que no vuelva a aparecer
 * al recargar.
 */
export function WelcomeNotice({ name, matches }: { name: string; matches: number }) {
  const [visible, setVisible] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      router.replace(pathname, { scroll: false });
    }, 8000);
    return () => clearTimeout(timer);
  }, [router, pathname]);

  if (!visible) return null;
  return (
    <div
      role="status"
      className="flex items-center gap-3 rounded-2xl border border-gold bg-gold/20 px-4 py-3"
    >
      <PartyPopper aria-hidden className="size-6 flex-none text-primary" />
      <span className="flex flex-col">
        <span className="font-bold">¡Listo, {name}! Ya estás en el grupo.</span>
        {matches > 0 && (
          <span className="text-sm text-muted-foreground">
            {matches === 1 ? "Tu partida sigue acá." : `Tus ${matches} partidas siguen acá.`}
          </span>
        )}
      </span>
    </div>
  );
}
