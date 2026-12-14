"use client";

import { useEffect } from "react";

/**
 * Guarda este grupo como el último que usaste (HU-30), cada vez que entrás a una
 * pantalla del grupo, vengas de donde vengas: un link, la hoja "Tus grupos" o la
 * barra de abajo. No dibuja nada.
 *
 * La cookie la escribe el navegador y no el servidor: Next no deja guardar cookies
 * mientras arma una página, y hacerlo con una Server Action costaría un viaje más
 * al servidor en cada entrada. `cookie` llega armada desde el servidor
 * (`lastGroupCookie` del módulo grupos), así la regla queda en un solo lugar.
 */
export function RememberLastGroup({ cookie }: { cookie: string }) {
  useEffect(() => {
    document.cookie = cookie;
  }, [cookie]);
  return null;
}
