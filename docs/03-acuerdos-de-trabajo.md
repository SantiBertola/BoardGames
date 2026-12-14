# Acuerdos de trabajo

> Estado: v2, sin preguntas abiertas. Falta la revisión de Santi.

Cómo trabajamos Santi (desarrollo) y Claude (PO, arquitectura y revisión de código). Son acuerdos vivos: si en una retro algo no funciona, se cambia acá.

## Sprints
- **Duración:** **1 semana, fija.** Con un solo desarrollador, los sprints cortos dan feedback rápido y permiten ajustar seguido.
- **Día de inicio / cierre:** de **lunes a domingo**. El domingo se hacen la review y la retro, y el lunes arranca el siguiente con la planning. No depende de las juntadas: el objetivo es avanzar lo más posible.
- **Excepción:** el **Sprint 1 va del viernes 11 al domingo 20 de diciembre** (10 días), porque el Sprint 0 se cerró antes y esa semana hay dos finales. Desde el lunes 21 se vuelve a lunes–domingo.
- **Disponibilidad:** es **variable** (facultad, finales). En cada planning se dice cuánto tiempo hay esa semana y se elige el trabajo en función de eso. Si una semana hay poco tiempo, el sprint es más chico, pero no se saltea.
- **Unidad de estimación:** **story points** con la escala 1, 2, 3, 5, 8. Una historia de más de 8 puntos es demasiado grande y se divide. Los puntos miden tamaño y complejidad, no horas. Después de 2 o 3 sprints vamos a saber cuántos puntos entran por semana (la **velocidad**) y planificar con ese dato.
## Ceremonias

| Ceremonia | Cuándo | Qué hacemos | Dónde queda registrado |
|---|---|---|---|
| Planning | Lunes | Definimos el **objetivo del sprint**, elegimos historias del backlog que cumplan la DoR y las estimamos | `docs/sprints/sprint-NN.md` + tablero de GitHub |
| "Daily" | Cada vez que te sentás a programar | Me contás dónde quedaste, qué vas a hacer y si algo te traba. Yo miro el tablero y el código | No hace falta registrarla; el tablero refleja el estado |
| Review | Domingo | Probamos lo hecho **en la app desplegada**, desde el celular. El feedback que dé el grupo cuando la use en las juntadas se anota acá y se convierte en historias nuevas | Sección "Review" del documento del sprint |
| Retro | Domingo, después de la review | Qué salió bien, qué mejorar y 1 o 2 acciones concretas para el próximo sprint | Sección "Retro" del documento del sprint |

## Cómo construimos cada pantalla
Acordado en la retro del Sprint 2 (2026-12-14):
- Antes de construir cualquier parte de la página, Claude muestra **bocetos con dos o tres opciones** (en HTML, para ver en el celular). Santi elige y recién ahí se programa.
- Claude no cambia lo que no se pidió. Si cree que algo más quedaría mejor, lo propone antes, y cada PR dice qué cambia a la vista.
- **Santi escribe código:** desde el Sprint 3, en cada historia hay una parte chica para Santi (Claude se la explica y después la revisa en el PR).

## Definition of Ready (DoR)
Una historia puede entrar a un sprint cuando:
- [ ] Está escrita como historia de usuario ("Como… quiero… para…").
- [ ] Tiene **criterios de aceptación** en formato Dado / Cuando / Entonces, incluidos los casos de error.
- [ ] Está **estimada** y tiene 8 puntos o menos.
- [ ] No depende de algo que todavía no está hecho, o eso entra en el mismo sprint.
- [ ] Si tiene pantalla, hay un boceto con **dos o tres opciones** y Santi eligió una (acordado en la retro del Sprint 2).

## Definition of Done (DoD)
Una historia está terminada cuando:
- [ ] Cumple todos sus criterios de aceptación.
- [ ] El código está en un **Pull Request revisado** por Claude.
- [ ] Las reglas de negocio nuevas tienen **tests unitarios**.
- [ ] El **CI está en verde**: lint, chequeo de tipos y tests.
- [ ] Está **mergeada en `main` y desplegada** en producción.
- [ ] Se probó en la app desplegada **desde el celular**.
- [ ] Si cambió una decisión o una regla, se actualizó la documentación (modelo de dominio o un ADR nuevo).
- [ ] El issue está cerrado.

## Tablero (GitHub Projects)

| Columna | Significado |
|---|---|
| Backlog | Historias e ideas sin priorizar o que todavía no cumplen la DoR |
| Listo | Cumplen la DoR y están priorizadas; candidatas al próximo sprint |
| En progreso | Alguien las está haciendo. **Máximo 1 o 2 a la vez** |
| En revisión | Tienen un PR abierto esperando revisión o CI |
| Hecho | Cumplen la DoD |

El sprint se marca con el campo **Iteración** de GitHub Projects, así el tablero puede filtrarse por sprint.

## Convenciones de git
- **Estrategia de branches:** **GitHub Flow.** `main` siempre funciona y siempre está desplegada. Cada historia se hace en una rama corta que sale de `main` y vuelve por PR. Es la estrategia más simple para una persona con deploy continuo; Git Flow (con `develop`, `release`, etc.) es demasiado para este proyecto.
- **Nombre de branches:** `tipo/numero-de-issue-descripcion-corta`. Ejemplos: `feat/12-crear-grupo`, `fix/30-empate-mal-calculado`, `docs/5-acuerdos-de-trabajo`.
- **Commits:** **Conventional Commits**, con la descripción en español. Ejemplo: `feat(partidas): calcular puntos con empates`.
  - Tipos: `feat` (funcionalidad nueva), `fix` (arreglo), `docs`, `refactor`, `test`, `chore` (mantenimiento), `ci`.
  - El "scope" entre paréntesis es el módulo: `grupos`, `catalogo`, `partidas`, `estadisticas`, `identidad`.
- **Pull Requests:**
  - Uno por historia, con `Closes #numero` en la descripción para que cierre el issue solo.
  - No se mergea sin el CI en verde y sin revisión.
  - Se mergea con **squash**: cada historia queda como un solo commit en `main`, con un historial limpio.
  - `main` queda **protegida**: no se puede pushear directo, solo por PR.
- **Versionado:** **SemVer**. Mientras no esté el MVP completo usamos `0.x` (`v0.1.0` al cerrar el Sprint 1, `v0.2.0` al cerrar el 2…). El MVP completo es la **`v1.0.0`**. Cada cierre de sprint lleva un tag y un release en GitHub con lo que entró.

## Convenciones de código
- **Idioma:** el **código en inglés** y la **interfaz en español**. El código en inglés es el estándar de la industria y suma para el portfolio. Para no perder la relación con los documentos, este es el glosario de traducción:

| Dominio (docs) | Código |
|---|---|
| Usuario | `User` |
| Grupo | `Group` |
| Membresía | `Membership` |
| Rol (administrador / miembro) | `Role` (`ADMIN` / `MEMBER`) |
| Jugador | `Player` |
| Invitación | `Invitation` |
| Juego | `Game` |
| Categoría (competitivo / por equipos / cooperativo) | `GameCategory` (`COMPETITIVE` / `TEAM` / `COOPERATIVE`) |
| Partida | `Match` |
| Estado de la partida | `MatchStatus` (`SETUP` / `IN_PROGRESS` / `FINISHED` / `CANCELLED`) |
| Participación | `Participation` |
| Equipo | `Team` |
| Puntos de tabla | `standingPoints` |
| Puntaje del juego | `gameScore` |
| Registro de cambios | `MatchAuditLog` |
| Tabla de posiciones | `Standings` |

- **Commits, PRs, issues y documentación:** en español.
- **Formato y lint:** Prettier y ESLint, que se corren en el CI. TypeScript en **modo estricto**.
- **Nombres de archivos:** en minúsculas con guiones (`match-service.ts`). Los componentes de React van en PascalCase (`MatchCard.tsx`).