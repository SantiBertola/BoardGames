# CasiGano — contexto para Claude

App para registrar partidas de juegos de mesa entre grupos de amigos (victorias, juegos jugados, estadísticas). Hoy: Santi y sus amigos. A futuro: cualquier grupo.

**Nombre:** **CasiGano**, con el slogan *"Acá no hay amigos."* Lo eligió el grupo el 2026-12-10 (issue #35). En URLs y nombres técnicos: `casigano`. Están centralizados en `src/shared/app-info.ts`. Los nombres técnicos (repo `BoardGames`, paquete `boardgames`, proyecto `board-games` en Vercel y `BoardGames` en Google Cloud) quedan como están.

## Cómo trabajamos
- Santi desarrolla; Claude acompaña como PO / arquitecto / reviewer.
- Documentos: Santi escribe lo que tiene claro y Claude completa el resto como borrador, **respetando el texto de Santi**. Las dudas y cosas a definir van como `(❓ …)` dentro del documento (resaltadas en amarillo en el Word) **y también en el chat**. Santi revisa y valida todo.
- Metodología: sprints (Scrum adaptado a 1 dev + Claude). Fuente de verdad: este repo (docs + ADRs) y GitHub Issues/Projects.
- Idioma: español rioplatense.
- Los documentos se editan en Word (`word/`). El `.md` correspondiente en `docs/` es la versión oficial y versionada: Claude lo mantiene sincronizado. Los Word de sprints y bocetos se regeneran desde el `.md` con el formato de los existentes (estilos Title/Heading1/Heading2, listas, ☐/☑, tablas con encabezado DCE6F1, (❓ …) en amarillo); en los documentos largos (modelo, backlog) se insertan solo los párrafos nuevos, para no tocar el resto.

## Estado actual
- **Sprint 2 en curso** (2026-12-13 al 20, ver `docs/sprints/sprint-02.md`). Objetivo: tener la navegación definida y poder cargar los juegos, para arrancar con las partidas en el Sprint 3. Referencia: 8 puntos más el diseño.
  - **Tarea de diseño hecha:** bocetos aprobados por Santi el 2026-12-14 en `docs/bocetos/sprint-02.*`. Decisiones clave: `/` con sesión te lleva directo al último grupo usado (guardado en una cookie), sin "home" general; dentro del grupo, barra de arriba (nombre del grupo, que abre la hoja "Tus grupos", y tu inicial, que abre `/cuenta`) y barra de abajo con Inicio, Partidas, Tabla, Juegos y Grupo (Partidas y Tabla con "Muy pronto" hasta que existan); los jugadores pasan a `/grupos/[id]/integrantes`; los nombres del grupo y de los invitados se editan en la misma lista (desaparecen las páginas `/editar`); "Cerrar sesión" pasa a `/cuenta`.
  - **Comprometidas:** HU-30 · Cambiar entre mis grupos (2 pts, #32), que implementa la navegación de los bocetos, y HU-10 · Buscar un juego y agregarlo desde BGG (5 pts, #12). Si sobra tiempo: HU-12 (3 pts, #14). **Próximo paso: la HU-10.**
  - **HU-30 lista** (PR #63): `/` con sesión redirige al último grupo (cookie `casigano-ultimo-grupo`, la escribe el navegador desde `remember-last-group.tsx`; la regla está en `src/modules/grupos/domain/last-group.ts`) o al primero de tu lista; sin grupos, "Armá tu grupo de juego". El marco del grupo está en `src/app/grupos/[id]/layout.tsx` (chequea la membresía una vez, barra de arriba con la hoja "Tus grupos" y barra de abajo). Secciones: `/grupos/[id]` (inicio), `/partidas`, `/tabla` y `/juegos` ("Muy pronto": la HU-10 reemplaza `juegos/page.tsx`) e `/integrantes` (jugadores, vos primero), con edición en el lugar (`src/app/grupos/inline-name-editor.tsx`). Ajustes pedidos por Santi el 2026-12-14 al probarla (PR siguiente): el nombre del grupo se edita desde la hoja "Tus grupos" (no en Grupo), sin la etiqueta "Sos administrador" e inicio con "N jugadores" (sin "por ahora"). `/cuenta` tiene nombre, email y "Cerrar sesión". `getCurrentUser`, `getMyGroup` y `listMyGroups` usan `cache` de React.
  - **E2E en otro puerto:** `E2E_PORT=3217 npm run test:e2e` con un `npm run dev -- --port 3217` levantado con `BETTER_AUTH_URL=http://localhost:3217` (si no, fallan los tests de Google) y con `BGG_API_URL=http://localhost:3218/xmlapi2` (el puerto siguiente: ahí Playwright levanta el BGG de mentira, `e2e/fake-bgg-server.mts`). `devIndicators: false` en `next.config.ts`, porque el circulito de Next tapaba la barra de abajo.
  - **Partidas simultáneas (decidido el 2026-12-14):** puede haber varias partidas en curso, pero un jugador no puede estar en dos a la vez. Está en el modelo de dominio y en la HU-13.
  - **Catálogo:** arranca vacío, es compartido entre grupos y se llena desde BGG. Si BGG no responde, aviso discreto de una línea.
  - Santi rinde el viernes 18: el jueves 17 y el viernes 18 hay poco tiempo. No se precargan juegos.
- **Sprint 1 cerrado** el 2026-12-11, con retro hecha el 2026-12-13 (ver `docs/sprints/sprint-01.md`). Se hizo todo: HU-01, HU-02, HU-04, HU-32, HU-08 y HU-33 (11 puntos, 7 comprometidos). Sprint 0 cerrado: visión, alcance, modelo de dominio, ADRs 0001-0004, backlog y setup técnico.
  - **HU-01 lista** (PR #43): registro e ingreso con email y contraseña con Better Auth, módulo `src/modules/identidad`, pantallas en `src/app/(cuenta)`.
  - **Identidad visual lista** (PRs #44 a #46): ícono del dado con corona, azul pizarra + dorado, Fraunces (títulos) + Figtree (texto), wordmark en `src/components/wordmark.tsx`. Ver `docs/identidad-visual.md`. Sin emojis en la interfaz.
  - **HU-02 lista** (PR #48): ingresar y registrarse con Google (Better Auth `socialProviders.google`). Sin `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` el botón no aparece; el CI usa un cliente de mentira y el E2E intercepta el pedido a Google. Probado en local y en producción. Las previews de Vercel no pueden usar Google (su dirección no está en los redirect URIs).
  - **Vincular cuentas (ADR-0005):** Google no se vincula con una cuenta de email y contraseña sin email verificado (protección por defecto de Better Auth); la app avisa que ingrese con la contraseña. Se completa con la **HU-31 · Verificar mi email** (issue #49, Backlog, 3 pts): se puede usar la app sin verificar, con un aviso.
  - **HU-04 lista** (PR #53): crear un grupo. Modelo `Group`, `Membership` (rol `ADMIN`/`MEMBER`) y `Player` (`userId` opcional = invitado), módulo `src/modules/grupos`, pantallas `/` (sin grupos: "Armá tu grupo de juego"; con grupos: "Tus grupos"), `/grupos/nuevo` y `/grupos/[id]`. Página "no encontrado" en español.
  - **HU-32 lista** (issue #52, en el mismo PR #53): cambiarle el nombre a un grupo, solo administradores (`/grupos/[id]/editar`). Salió al probar la HU-04.
  - **HU-08 lista** (PR #55): agregar jugadores invitados (sin cuenta) desde `/grupos/[id]`, solo administradores. Nombres repetidos: no cuentan mayúsculas, espacios de más ni acentos ("Inés" = "Ines"), decidido por Santi; el nombre se muestra tal cual. Dominio en `src/modules/grupos/domain/player.ts`.
  - **HU-33 lista** (issue #56, en el mismo PR #55): cambiarle el nombre a un invitado (`/grupos/[id]/jugadores/[playerId]/editar`). A los jugadores con cuenta no. Sacar a un invitado es "desactivar", en la HU-09.
  - **Next deja las páginas anteriores ocultas en el DOM (`<Activity>`):** los ids de los campos salen de `useId` (en `FormField`), y en los E2E se buscan los campos con `getByRole` (ignora lo oculto), no con `getByLabel`. El E2E de Google que fallaba de vez en cuando por eso se arregló en el PR #59.
  - **Borrar un grupo** quedó en "Futuro" con prioridad alta (oculto y recuperable): Santi pidió que no quede para muy lejos.
- **Migraciones:** Vercel no corre `prisma migrate` en el deploy. La base de `.env.local` es la misma que usa producción, así que `npm run db:migrate` en local ya migra producción (por eso, las migraciones tienen que ser compatibles con el código que está en producción). Después de migrar, hay que reiniciar el `npm run dev`: guarda el cliente de Prisma viejo en memoria y falla con las tablas nuevas.
- **Carpeta del proyecto:** desde el 2026-12-11 es `E:\dev\BoardGames` (el disco C está casi lleno). La caché de npm está en `E:\dev-cache\npm`. Los navegadores de Playwright quedan en C: con un enlace a E, Chromium no arranca.
- **Acciones de las retros:** en cada pieza de código que Claude crea, explicarle a Santi qué hace, por qué así y cómo probarla (sección "Qué aprendemos acá" en cada PR). En cada planning, Claude da los puntos de cada historia con una justificación breve y Santi decide. Desde las historias de partidas (Sprint 3), Santi escribe una parte chica del código (por ejemplo, el cálculo de puntos con empates) y Claude la revisa. Cada sesión de Claude trabaja en su propio worktree y con su propio puerto. **Para mostrarle algo a Santi, se pasa al puerto 3000** (el único registrado en Google, así puede entrar con Google de verdad) y se apaga al terminar; si el 3000 está ocupado por otra sesión, se le avisa y no se apaga el servidor ajeno (decidido el 2026-12-14).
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
