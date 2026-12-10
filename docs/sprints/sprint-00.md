# Sprint 0

- **Fechas:** 2026-11-27 – a definir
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
- [ ] Cuenta en Resend para los mails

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
- [x] "Hola mundo" desplegado en Vercel: https://board-games-three-rho.vercel.app (con `/api/health` OK contra Neon en la versión de prueba del PR #34)

### Producto
- [x] Nombre provisorio aplicado: **¿Quién Ganó?**, con el slogan *"Acá no hay amigos."* (se confirma antes de terminar el Sprint 1) ([#35](https://github.com/SantiBertola/BoardGames/issues/35))

### Backlog
- [x] Backlog del MVP escrito y aprobado (`docs/04-backlog-mvp.md`): 30 historias, 83 puntos
- [x] Historias del MVP cargadas como Issues (#3 a #32), con criterios de aceptación y etiquetas por épica
- [x] Bocetos de las pantallas del Sprint 1 aprobados (`docs/bocetos/sprint-01.md`)
- [ ] Historias del Sprint 1 estimadas y en "Listo"

## Review
<!-- Al cierre: ¿qué se completó? ¿qué no y por qué? -->

## Retro
### ¿Qué salió bien?
-
### ¿Qué se puede mejorar?
-
### Acciones para el próximo sprint
- [ ]
