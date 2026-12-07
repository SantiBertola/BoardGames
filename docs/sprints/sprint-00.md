# Sprint 0

- **Fechas:** 2026-11-27 – a definir
- **Objetivo:** Tener definida la visión, el alcance del MVP, el backlog inicial y el stack, con el entorno funcionando y un "hola mundo" desplegado.

## Entregables

### Definición
- [x] Visión del producto (`docs/00-vision.md`)
- [x] Alcance del MVP (`docs/01-alcance-mvp.md`)
- [x] Modelo de dominio (`docs/02-modelo-de-dominio.md` + `docs/diagramas/modelo-de-dominio.drawio`)
- [x] ADR-0001 a ADR-0004 aceptados
- [ ] Acuerdos de trabajo (`docs/03-acuerdos-de-trabajo.md`)

### Cuentas y servicios (los hace Santi, con guía)
- [x] Repo en GitHub: [SantiBertola/BoardGames](https://github.com/SantiBertola/BoardGames), público, commits con el email anónimo de GitHub
- [ ] Registrar la aplicación en BGG y obtener el token. Pedido enviado el 2026-12-07 (aplicación 14044), **pendiente de aprobación**
- [ ] Cuentas en Vercel y Neon
- [ ] Proyecto en Google Cloud para el login con Google
- [ ] Cuenta en Resend para los mails

### Setup técnico
- [x] Tablero en GitHub Projects: [BoardGames - Tablero](https://github.com/users/SantiBertola/projects/1), con las columnas Backlog, Listo, En progreso, En revisión y Hecho, y los campos Sprint (iteraciones semanales) y Puntos
- [x] Protección de la rama `main` (ruleset "Proteger main"): PR obligatorio, historial lineal, sin force push ni borrado; solo squash merge y borrado automático de ramas mergeadas
- [ ] Proyecto Next.js creado con la estructura de módulos (ADR-0002)
- [ ] CI con GitHub Actions: lint, chequeo de tipos y tests en cada PR
- [ ] Prueba de la API de BGG: buscar "Catan" y traer sus datos
- [ ] "Hola mundo" desplegado en Vercel, conectado a Neon

### Backlog
- [x] Backlog del MVP escrito y aprobado (`docs/04-backlog-mvp.md`): 30 historias, 83 puntos
- [ ] Historias del MVP cargadas como Issues, con criterios de aceptación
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
