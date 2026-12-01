# BoardGames — contexto para Claude

App para registrar partidas de juegos de mesa entre grupos de amigos (victorias, juegos jugados, estadísticas). Hoy: Santi y sus amigos. A futuro: cualquier grupo.

## Cómo trabajamos
- Santi desarrolla; Claude acompaña como PO / arquitecto / reviewer.
- Documentos: Santi escribe lo que tiene claro y Claude completa el resto como borrador, **respetando el texto de Santi**. Las dudas y cosas a definir van como `(❓ …)` dentro del documento (resaltadas en amarillo en el Word) **y también en el chat**. Santi revisa y valida todo.
- Metodología: sprints (Scrum adaptado a 1 dev + Claude). Fuente de verdad: este repo (docs + ADRs) y GitHub Issues/Projects.
- Idioma: español rioplatense.
- Los documentos se editan en Word (`word/`). El `.md` correspondiente en `docs/` es la versión oficial y versionada: Claude lo mantiene sincronizado.

## Estado actual
- Sprint 0 en curso (ver `docs/sprints/sprint-00.md`).
- Stack: a definir en `docs/adr/0001-stack-tecnologico.md` (opciones en debate: Next.js full-stack vs. React/Next + Spring Boot).

## Ideas de dominio ya charladas (a validar en el modelo de dominio)
- Partida → Participaciones (posición/puntaje/resultado por jugador), no "partida → ganador". Contemplar empates, equipos, cooperativos.
- Separar Jugador de Usuario (jugadores invitados sin cuenta, que después se pueden vincular).
- Todo cuelga de un Grupo desde el día 1 (multi-grupo).
- Web mobile-first (posible PWA).

## Mapa de documentos
- `docs/00-vision.md` · `docs/01-alcance-mvp.md` · `docs/02-modelo-de-dominio.md` · `docs/03-acuerdos-de-trabajo.md`
- `docs/adr/` — decisiones de arquitectura
- `docs/sprints/` — planning, review y retro de cada sprint
