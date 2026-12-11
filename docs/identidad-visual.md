# Identidad visual de CasiGano

> Estado: **definida** por Santi el 2026-12-11. Se exploraron opciones con IAs de imágenes (Recraft) y con propuestas armadas por Claude; Santi eligió la final.

## Ícono
![Ícono de CasiGano](../public/brand/casigano-icon.svg)

**Un dado con una corona dorada que se le resbala.** Estabas por ganar y no: el "casi" del nombre y el *Acá no hay amigos* del slogan, en un dibujo.

- Fondo **azul pizarra**, dado blanco con los puntos del mismo azul, corona en dorado brillante con reflejos y un destello.
- Es un dibujo vectorial (SVG): se ve nítido en cualquier tamaño, desde la pestaña del navegador hasta la pantalla de inicio del celular.
- Se descartaron: un solo dado o dos dados con un punto dorado, el dado en 3D (pierde detalle en tamaño chico), el índigo, el petróleo y el carbón (casi negro: se perdía en pantallas oscuras).

## Colores

| Uso | Color | Código |
|---|---|---|
| Principal: botones, links, barra del navegador | Azul pizarra | `#25375E` |
| Destacado: ganador, podio, logros | Dorado | `#FFD60A` |
| Texto | Azul casi negro | `#141C2E` |
| Fondo de la app | Blanco frío | `#F8F9FC` |
| Fondos suaves (secundario) | Azul muy claro | `#E8ECF5` |

**Regla del dorado:** se usa como **fondo** (con texto oscuro `#3D2E00` encima), nunca como color de texto sobre blanco, porque casi no se lee.

## Dónde vive en el código
- `scripts/generate-icons.mjs`: el dibujo maestro. Si se cambia el ícono, se edita ahí y se corre `node scripts/generate-icons.mjs`, que regenera todos los archivos.
- `src/app/icon.svg`, `src/app/favicon.ico` y `src/app/apple-icon.png`: los íconos del navegador y del iPhone (Next los detecta solo).
- `public/brand/`: el logo para las pantallas y los íconos de la PWA (192, 512 y "maskable", con más margen porque Android los recorta en círculo).
- `src/app/manifest.ts`: lo que necesita el celular para instalar la app.
- `src/app/globals.css`: los colores del tema. Los componentes de shadcn/ui los toman de ahí, así que cambiar un color se hace en un solo lugar. El dorado se usa con las clases `bg-gold` y `text-gold-foreground`.

## Pendiente
- Modo oscuro: por ahora la app es solo clara.
