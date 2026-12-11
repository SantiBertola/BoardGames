import type { MetadataRoute } from "next";
import { APP_DESCRIPTION, APP_NAME } from "@/shared/app-info";

/**
 * Manifest de la PWA: lo que el celular necesita para instalar CasiGano
 * como si fuera una app (nombre, ícono y colores). Next lo sirve en /manifest.webmanifest.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: APP_NAME,
    short_name: APP_NAME,
    description: APP_DESCRIPTION,
    lang: "es",
    start_url: "/",
    display: "standalone",
    background_color: "#f8f9fc",
    theme_color: "#25375e",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      // "maskable": Android lo recorta en círculo o en gota; tiene más margen.
      {
        src: "/brand/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
