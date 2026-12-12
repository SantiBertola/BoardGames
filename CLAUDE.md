# CasiGano — contexto para Claude

App para registrar partidas de juegos de mesa entre grupos de amigos (victorias, juegos jugados, estadísticas). Hoy: Santi y sus amigos. A futuro: cualquier grupo.

**Nombre:** **CasiGano**, con el slogan *"Acá no hay amigos."* Lo eligió el grupo el 2026-12-10 (issue #35). En URLs y nombres técnicos: `casigano`. Están centralizados en `src/shared/app-info.ts`. Los nombres técnicos (repo `BoardGames`, paquete `boardgames`, proyecto `board-games` en Vercel y `BoardGames` en Google Cloud) quedan como están.

## Cómo trabajamos
- Santi desarrolla; Claude acompaña como PO / arquitecto / reviewer.
- Documentos: Santi escribe lo que tiene claro y Claude completa el resto como borrador, **respetando el texto de Santi**. Las dudas y cosas a definir van como `(❓ …)` dentro del documento (resaltadas en amarillo en el Word) **y también en el chat**. Santi revisa y valida todo.
- Metodología: sprints (Scrum adaptado a 1 dev + Claude). Fuente de verdad: este repo (docs + ADRs) y GitHub Issues/Projects.
- Idioma: español rioplatense.
- Los documentos se editan en Word (`word/`). El `.md` correspondiente en `docs/` es la versión oficial y versionada: Claude lo mantiene sincronizado.

## Estado actual
- **Sprint 1 cerrado** el 2026-12-11 (estaba planificado hasta el 20; ver `docs/sprints/sprint-01.md`, con review y un borrador de retro para que Santi complete). Se hizo todo: HU-01, HU-02, HU-04, HU-32, HU-08 y HU-33 (11 puntos, 7 comprometidos). Sprint 0 cerrado: visión, alcance, modelo de dominio, ADRs 0001-0004, backlog y setup técnico.
- **Próxima sesión: planning del Sprint 2**, que arranca con la tarea de diseño (ver más abajo). Antes, Santi completa la retro del Sprint 1.
  - **HU-01 lista** (PR #43): registro e ingreso con email y contraseña con Better Auth, módulo `src/modules/identidad`, pantallas en `src/app/(cuenta)`.
  - **Identidad visual lista** (PRs #44 a #46): ícono del dado con corona, azul pizarra + dorado, Fraunces (títulos) + Figtree (texto), wordmark en `src/components/wordmark.tsx`. Ver `docs/identidad-visual.md`. Sin emojis en la interfaz.
  - **HU-02 lista** (PR #48): ingresar y registrarse con Google (Better Auth `socialProviders.google`). Sin `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` el botón no aparece; el CI usa un cliente de mentira y el E2E intercepta el pedido a Google. Probado en local y en producción. Las previews de Vercel no pueden usar Google (su dirección no está en los redirect URIs).
  - **Vincular cuentas (ADR-0005):** Google no se vincula con una cuenta de email y contraseña sin email verificado (protección por defecto de Better Auth); la app avisa que ingrese con la contraseña. Se completa con la **HU-31 · Verificar mi email** (issue #49, Backlog, 3 pts): se puede usar la app sin verificar, con un aviso.
  - **HU-04 lista** (PR #53): crear un grupo. Modelo `Group`, `Membership` (rol `ADMIN`/`MEMBER`) y `Player` (`userId` opcional = invitado), módulo `src/modules/grupos`, pantallas `/` (sin grupos: "Armá tu grupo de juego"; con grupos: "Tus grupos"), `/grupos/nuevo` y `/grupos/[id]`. Página "no encontrado" en español.
  - **HU-32 lista** (issue #52, en el mismo PR #53): cambiarle el nombre a un grupo, solo administradores (`/grupos/[id]/editar`). Salió al probar la HU-04.
  - **HU-08 lista** (PR #55): agregar jugadores invitados (sin cuenta) desde `/grupos/[id]`, solo administradores. Nombres repetidos: no cuentan mayúsculas, espacios de más ni acentos ("Inés" = "Ines"), decidido por Santi; el nombre se muestra tal cual. Dominio en `src/modules/grupos/domain/player.ts`.
  - **HU-33 lista** (issue #56, en el mismo PR #55): cambiarle el nombre a un invitado (`/grupos/[id]/jugadores/[playerId]/editar`). A los jugadores con cuenta no. Sacar a un invitado es "desactivar", en la HU-09.
  - **Next deja las páginas anteriores ocultas en el DOM (`<Activity>`):** los ids de los campos salen de `useId` (en `FormField`), y en los E2E se buscan los campos con `getByRole` (ignora lo oculto), no con `getByLabel`. Hay un E2E intermitente en `e2e/google.spec.ts` (pendiente): el bloque de Google está en un `<Suspense>` y, durante el cambio, el separador "o con tu email" aparece dos veces (una oculta); `getByText` las cuenta a las dos.
  - **Borrar un grupo** quedó en "Futuro" con prioridad alta (oculto y recuperable): Santi pidió que no quede para muy lejos.
- **Sprint 2: arranca sí o sí con la tarea de diseño** (lo decidió Santi el 2026-12-11): el inicio con sesión, el inicio del grupo, la navegación, la cuenta y el cambio de grupo (HU-30), con bocetos en `docs/bocetos/sprint-02.*` aprobados antes de las partidas. Hasta entonces, esas pantallas son provisorias.
- **Migraciones:** Vercel no corre `prisma migrate` en el deploy. La base de `.env.local` es la misma que usa producción, así que `npm run db:migrate` en local ya migra producción (por eso, las migraciones tienen que ser compatibles con el código que está en producción). Después de migrar, hay que reiniciar el `npm run dev`: guarda el cliente de Prisma viejo en memoria y falla con las tablas nuevas.
- **Carpeta del proyecto:** desde el 2026-12-11 es `E:\dev\BoardGames` (el disco C está casi lleno). La caché de npm está en `E:\dev-cache\npm`. Los navegadores de Playwright quedan en C: con un enlace a E, Chromium no arranca.
- **Acción de la retro:** en cada pieza de código que Claude crea, explicarle a Santi qué hace, por qué así y cómo probarla (sección "Qué aprendemos acá" en cada PR).
- Stack (ADR-0001 a 0004): Next.js full-stack + TypeScript, Tailwind + shadcn/ui, PostgreSQL en Neon con Prisma, Better Auth (Google + email/contraseña) + Resend, Vitest + Playwright, deploy en Vercel. Monolito modular con módulos identidad, grupos, catalogo, partidas y estadisticas.
- La app es gratuita (la licencia de la API de BGG es solo no comercial). App aprobada en BGG; el token va en `.env.local` como `BGG_API_TOKEN` (nunca en el repo ni en el chat).
- Código: Next.js 16 (App Router, `src/`). Antes de escribir código de Next, leer `AGENTS.md` y la guía en `node_modules/next/dist/docs/` (la versión tiene cambios respecto de versiones anteriores).
- App publicada: https://casi-gano.vercel.app (proyecto `board-games` en Vercel; la dirección `board-games-three-rho.vercel.app` redirige a esta).
- Base de datos: Prisma 7 (`prisma.config.ts`, cliente generado en `src/generated/prisma`, no versionado). `DATABASE_URL` = conexión directa (migraciones); `DATABASE_URL_POOLED` = con pooling (la app, vía `src/shared/db.ts`). `/api/health` verifica la conexión.
- Antes de cada PR correr: `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e` (es lo mismo que corre el CI). UI: componentes de shadcn/ui en `src/components/ui` (se agregan con `npx shadcn@latest add <componente>`); tests E2E en `e2e/`.

## Ideas de dominio ya charladas (a validar en el modelo de dominio)
- Partida → Participaciones (posición/puntaje/resultado por jugador), no "partida → ganador". Contemplar empates, equipos, cooperativos.
- Separar Jugador de Usuario (jugadores invitados sin cuenta, que después se pueden vincular).
- Todo cuelga de un Grupo desde el día 1 (multi-grupo).
- Web mobile-first (posible PWA).

## Mapa de documentos
- `docs/00-vision.md` · `docs/01-alcance-mvp.md` · `docs/02-modelo-de-dominio.md` · `docs/03-acuerdos-de-trabajo.md` · `docs/04-backlog-mvp.md`
- Tablero: https://github.com/users/SantiBertola/projects/1 · `main` está protegida: todo entra por PR con squash merge.
- `docs/adr/` — decisiones de arquitectura
- `docs/sprints/` — planning, review y retro de cada sprint
- `docs/bocetos/` — bocetos de pantallas por sprint (HTML para ver + `.md` con las decisiones)
- `docs/identidad-visual.md` — ícono, colores (azul pizarra `#25375E` + dorado `#FFD60A`) y tipografía
