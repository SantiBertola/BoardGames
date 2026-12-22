"use client";

import { useEffect } from "react";

/**
 * Mientras "Finalizar" está a la vista, la partida queda marcada como "cargando
 * los resultados" a tu nombre: los otros celus ven "Santi está cargando los
 * resultados…" y no anotan nada mientras tanto (pedido de Santi el 2026-12-22).
 * Al salir (volver, ir a otra sección o finalizar) se saca. Si se cierra el celu
 * sin salir, la marca deja de contar sola a los 10 minutos (`FINISHING_MINUTES`).
 *
 * Next deja las pantallas visitadas ocultas (`<Activity>`): al ocultarse, React
 * corre la limpieza del efecto, así que irse de acá también la saca. `keepalive`
 * hace que el aviso salga aunque se esté cerrando la página.
 */
export function FinishingMark({ url }: { url: string }) {
  useEffect(() => {
    send(url, "POST");
    return () => {
      send(url, "DELETE");
    };
  }, [url]);
  return null;
}

/**
 * Los avisos salen de a uno, en orden: si entrás y salís enseguida (o React, en
 * desarrollo, corre el efecto dos veces), el servidor tiene que recibir el último
 * al final, o la marca quedaría al revés.
 */
let queue: Promise<unknown> = Promise.resolve();

function send(url: string, method: "POST" | "DELETE") {
  queue = queue.then(() => fetch(url, { method, keepalive: true }).catch(() => {}));
}
