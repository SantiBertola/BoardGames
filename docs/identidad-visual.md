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

## Tipografía
- **Títulos y el nombre: [Fraunces](https://fonts.google.com/specimen/Fraunces).** Serif con curvas marcadas y un toque retro, como la caja de un juego de mesa con historia. Es lo que hace que la app no parezca un template. La eligió Santi entre 13 opciones; antes se probó Bricolage Grotesque y no gustó.
- **Todo lo demás: [Figtree](https://fonts.google.com/specimen/Figtree).** Es redonda y amable, y se lee muy bien en el celular.
- Las dos son gratis (Google Fonts) y Next las sirve desde la misma app, sin pedirle nada a Google cuando alguien entra.
- Reemplazan a Geist, la que trae Next por defecto, que es la que usan miles de apps generadas.

## Nombre como logo
"Casi" en peso medio, **"Gano"** en negrita y un subrayado dorado que **no llega a cubrir toda la palabra**: casi ganaste. Está en `src/components/wordmark.tsx`. El slogan va en itálica, en la misma tipografía de los títulos.

## Detalles de pantalla
- Inputs con texto de 16 px: menos que eso, el iPhone hace zoom solo al tocar el campo.
- Botones principales de 48 px de alto, cómodos para el dedo.
- Sin emojis en la interfaz: la personalidad la dan el ícono, la tipografía y los textos.

## Dónde vive en el código
- `scripts/generate-icons.mjs`: el dibujo maestro. Si se cambia el ícono, se edita ahí y se corre `node scripts/generate-icons.mjs`, que regenera todos los archivos.
- `src/app/icon.svg`, `src/app/favicon.ico` y `src/app/apple-icon.png`: los íconos del navegador y del iPhone (Next los detecta solo).
- `public/brand/`: el logo para las pantallas y los íconos de la PWA (192, 512 y "maskable", con más margen porque Android los recorta en círculo).
- `src/app/manifest.ts`: lo que necesita el celular para instalar la app.
- `src/app/layout.tsx`: carga las dos tipografías.
- `src/app/globals.css`: los colores del tema. Los componentes de shadcn/ui los toman de ahí, así que cambiar un color se hace en un solo lugar. El dorado se usa con las clases `bg-gold` y `text-gold-foreground`.

## Pendiente
- Modo oscuro: por ahora la app es solo clara.
