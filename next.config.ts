import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // El circulito de Next (solo en desarrollo) tapaba "Inicio" en la barra de abajo
  // del celular. Los errores se siguen mostrando igual.
  devIndicators: false,
  // Las fotos de los juegos vienen de BGG (HU-10 y HU-11). Next las achica al
  // tamaño que hace falta: la original de BGG pesa varios MB.
  images: {
    remotePatterns: [new URL("https://cf.geekdo-images.com/**")],
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
