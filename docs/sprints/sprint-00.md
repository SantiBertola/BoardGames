# Sprint 0

- **Fechas:** 2026-11-27 – 2026-12-11 (cerrado antes del domingo 13 porque se cumplió el objetivo)
- **Objetivo:** Tener definida la visión, el alcance del MVP, el backlog inicial y el stack, con el entorno funcionando y un "hola mundo" desplegado.

## Entregables

### Definición
- [x] Visión del producto (`docs/00-vision.md`)
- [x] Alcance del MVP (`docs/01-alcance-mvp.md`)
- [x] Modelo de dominio (`docs/02-modelo-de-dominio.md` + `docs/diagramas/modelo-de-dominio.drawio`)
- [x] ADR-0001 a ADR-0004 aceptados
- [x] Acuerdos de trabajo (`docs/03-acuerdos-de-trabajo.md`)

### Cuentas y servicios (los hace Santi, con guía)
- [x] Repo en GitHub: [SantiBertola/BoardGames](https://github.com/SantiBertola/BoardGames), público, commits con el email anónimo de GitHub
- [x] Registrar la aplicación en BGG: pedido enviado el 2026-12-07 (aplicación 14044) y **aprobado** como no comercial, sin costo. Condición: mostrar el logo "Powered by BGG" en la app
- [x] Token de BGG generado y guardado en `.env.local` (nunca en el repo); probado buscando "Catan"
- [x] Cuenta y proyecto en Neon (PostgreSQL, región São Paulo)
- [x] Cuenta en Vercel y proyecto `board-games` conectado al repo: cada merge a `main` se publica solo y cada PR tiene su versión de prueba (protegida)
- [x] Proyecto en Google Cloud (`BoardGames`) con la pantalla de consentimiento en modo prueba y el cliente OAuth "BoardGames web" (claves en `.env.local` y en Vercel)
- [ ] Cuenta en Resend para los mails → **pasa al Sprint 2**, cuando se haga la recuperación de contraseña (HU-03)

### Setup técnico
- [x] Tablero en GitHub Projects: [BoardGames - Tablero](https://github.com/users/SantiBertola/projects/1), con las columnas Backlog, Listo, En progreso, En revisión y Hecho, y los campos Sprint (iteraciones semanales) y Puntos
- [x] Protección de la rama `main` (ruleset "Proteger main"): PR obligatorio, historial lineal, sin force push ni borrado; solo squash merge y borrado automático de ramas mergeadas
- [x] Proyecto Next.js 16 creado con TypeScript, Tailwind y la estructura de módulos (ADR-0002), con regla de ESLint que protege la API pública de cada módulo
- [x] Vitest y Prettier configurados
- [x] shadcn/ui configurado (componentes en `src/components/ui`)
- [x] Playwright configurado: tests E2E en celular y escritorio, corriendo en el CI
- [x] CI con GitHub Actions: formato, lint, chequeo de tipos, tests y build en cada PR
- [x] Prueba de la API de BGG: buscar "Catan" y traer sus datos
- [x] Prisma 7 conectado a Neon, con endpoint `/api/health` que verifica la base
- [x] "Hola mundo" desplegado en Vercel: https://casi-gano.vercel.app (la dirección original, board-games-three-rho.vercel.app, redirige a esta). `/api/health` OK contra Neon

### Producto
- [x] Nombre definido con el grupo: **CasiGano**, con el slogan *"Acá no hay amigos."* ([#35](https://github.com/SantiBertola/BoardGames/issues/35))

### Backlog
- [x] Backlog del MVP escrito y aprobado (`docs/04-backlog-mvp.md`): 30 historias, 83 puntos
- [x] Historias del MVP cargadas como Issues (#3 a #32), con criterios de aceptación y etiquetas por épica
- [x] Bocetos de las pantallas del Sprint 1 aprobados (`docs/bocetos/sprint-01.md`)
- [x] Historias del Sprint 1 estimadas y en "Listo" (planning del 2026-12-11, ver `sprint-01.md`)

## Review
**Objetivo cumplido.** Se completó todo lo planificado salvo la cuenta de Resend, que se pasó a propósito al Sprint 2 porque recién ahí se usa.

- **Definición:** visión, alcance del MVP, modelo de dominio (con diagrama), acuerdos de trabajo y ADR-0001 a 0004.
- **Producto:** la app tiene nombre, **CasiGano** · *"Acá no hay amigos."*, elegido con el grupo.
- **Backlog:** 30 historias (83 puntos) cargadas en el tablero, con bocetos aprobados para las del Sprint 1.
- **Técnico:** Next.js 16 con la estructura de módulos, CI completo (formato, lint, tipos, tests unitarios y E2E en celular y escritorio, build), Prisma 7 + Neon, deploy automático en Vercel y login con Google configurado.
- **App publicada:** https://casi-gano.vercel.app, con `/api/health` OK contra la base.
- **Extras que no estaban planificados:** shadcn/ui, Playwright, bocetos y dirección propia en Vercel.

## Retro
### ¿Qué salió bien?
- **La dinámica de trabajo** (Santi): Santi decide y valida, Claude propone, arma y explica. Las dudas en `(❓ …)` y los Word para revisar funcionaron.
- Se avanzó más rápido de lo planificado: el sprint se cerró dos días antes.
- La trazabilidad: cada decisión quedó en un documento, ADR, issue o PR.

### ¿Qué se puede mejorar?
- **Ahora que viene código, entender qué se crea y cómo funciona** (Santi), no solo verlo mergeado.
- Claude tomó como definitiva una decisión que todavía era provisoria (el nombre, PR #39). Antes de dar algo por cerrado, confirmarlo.
- El panel del navegador perdió las sesiones (GitHub, Vercel, Google) y frenó el trabajo un par de veces.

### Acciones para el próximo sprint
- [ ] **Claude explica cada pieza de código que crea:** qué hace, por qué así y cómo probarla. En cada PR, una sección "Qué aprendemos acá".
- [ ] **Confirmar antes de cerrar:** si una decisión no está explícitamente cerrada, se marca como provisoria.
