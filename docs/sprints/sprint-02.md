# Sprint 2

- **Fechas:** 2026-12-13 – 2026-12-20. Arranca el domingo 13 porque la planning se hizo ese día y hay tiempo para empezar con el diseño. Desde el lunes 21 se vuelve a lunes–domingo (ver acuerdos de trabajo).
- **Objetivo:** **tener la navegación de CasiGano definida y poder cargar los juegos que jugamos, para arrancar con las partidas en el Sprint 3.**
- **Disponibilidad:** media. Santi no rinde el final del lunes 14, así que hoy (13) y mañana (14) hay más tiempo. El final del viernes 18 sigue en pie (confirmado el 2026-12-14), así que el jueves 17 y el viernes 18 hay poco tiempo.
- **Referencia de puntos:** 8 puntos de historias más la tarea de diseño, que no suma puntos (decidido en la retro del Sprint 1).

## Primero: la tarea de diseño
Va antes que cualquier historia (decidido por Santi el 2026-12-11). No suma puntos, pero lleva tiempo de verdad.

- **Qué cubre:** el inicio con la sesión iniciada, el inicio del grupo, cómo se navega dentro del grupo, dónde va la cuenta y cómo se cambia de grupo (HU-30).
- **Entregable:** bocetos en `docs/bocetos/sprint-02.html` (para ver en el celular) y `docs/bocetos/sprint-02.md` (decisiones), según `docs/identidad-visual.md`.
- **Terminada cuando:** Santi aprueba los bocetos. Recién ahí se programan pantallas nuevas.
- **Hecha:** bocetos aprobados por Santi el 2026-12-14. Salieron dos decisiones que cambian lo ya hecho: los nombres del grupo y de los invitados se editan en la misma lista (sin página aparte), y la lista de jugadores se muda a la pestaña "Grupo". Las dos entran en la HU-30, que mueve esas pantallas. También se decidió que puede haber varias partidas en curso, sin jugadores repetidos (quedó en la HU-13).

## Historias

### Comprometidas
| Historia | Puntos | Issue |
|---|---|---|
| HU-30 · Cambiar entre mis grupos | 2 | [#32](https://github.com/SantiBertola/BoardGames/issues/32) |
| HU-10 · Buscar un juego y agregarlo desde BGG | 5 | [#12](https://github.com/SantiBertola/BoardGames/issues/12) |
| **Total comprometido** | **7** | |

### Si sobra tiempo
| Historia | Puntos | Issue |
|---|---|---|
| HU-12 · Asignar la categoría de un juego | 3 | [#14](https://github.com/SantiBertola/BoardGames/issues/14) |
| HU-11 · Ver la ficha de un juego (sumada el 2026-12-14) | 2 | [#13](https://github.com/SantiBertola/BoardGames/issues/13) |

Con la HU-10 en producción, Santi preguntó qué pasa al tocar un juego. Se sumó la HU-11 y se hacen juntas con la HU-12 (5 puntos): la ficha es donde se ve y se cambia la categoría. Decisiones de Santi (2026-12-14): el catálogo se ve como una grilla de tapas con un filtro por categoría, y la ficha es una página propia. La categoría sale de BGG y no se cambia: cada partida elige su modo al armarla (HU-13), con la categoría del juego marcada.

### Por qué estos puntajes
- **HU-30 (2):** es llevar a código lo que salga del diseño: un selector de grupo y recordar el último que se usó. Las tablas ya existen y casi no hay incertidumbre.
- **HU-10 (5):** es la primera API externa (la de BGG devuelve XML), con un módulo nuevo (`catalogo`), una tabla nueva, la regla de no duplicar juegos y qué pasa si BGG no responde. Es la que más incertidumbre tiene.
- **HU-12 (3):** hay que sacar de BGG si un juego es cooperativo o por equipos, y una regla con varios casos (no se cambia la categoría si el juego ya tiene partidas).
- **HU-11 (2):** es una pantalla nueva con datos que ya guardamos; lo único nuevo es la página y el link a BGG.

### Por qué este camino
Santi eligió ir hacia las partidas (camino A) en vez de sumar a los amigos (HU-05, HU-06 y HU-09). Para armar una partida (HU-13) hace falta tener juegos, así que el catálogo va antes. Mientras tanto, el administrador ya puede cargar partidas con jugadores invitados, y las invitaciones pueden esperar un sprint.

**El catálogo arranca vacío** y se llena a medida que los grupos agregan juegos desde BGG. Es compartido entre todos los grupos. No se copia la base de BGG: son cientos de miles de juegos y la licencia de la API es para consultar, no para clonar. **No se precargan juegos** (decidido por Santi el 2026-12-14): cuando la HU-10 esté en producción, Santi agrega sus 10 o 15 juegos desde la app en pocos minutos, sin código extra.

## Plan técnico
Orden sugerido, de a una cosa por vez:
1. **Diseño:** bocetos del inicio, el grupo, la navegación, la cuenta y el cambio de grupo. Iterar con Santi hasta que los apruebe.
2. **HU-30:** aplicar la navegación aprobada a las pantallas que ya existen (`/` y `/grupos/[id]`) y sumar el cambio de grupo. Guardar el último grupo usado (en una cookie o en el usuario, se decide con los bocetos). Tests E2E del cambio de grupo.
3. **HU-10:** módulo `src/modules/catalogo` con el modelo `Game` (ID de BGG único, nombre, imagen, año, mínimo y máximo de jugadores, duración) y su migración. Un cliente de la API de BGG que corre solo en el servidor, con el token de `.env.local` (`BGG_API_TOKEN`), que busca por nombre y trae el detalle. Si BGG falla o tarda, mensaje claro y el catálogo propio sigue funcionando. Tests unitarios de la lectura del XML (con respuestas guardadas, sin llamar a BGG) y E2E con BGG interceptado, como se hizo con Google.
4. **HU-12** (si sobra tiempo): completar la categoría con lo que informa BGG; por defecto, "competitivo".

## Acciones de la retro del Sprint 1
- [x] Arreglar el test intermitente de `e2e/google.spec.ts` (PR #59).
- [ ] Seguir con "Qué aprendemos acá" en cada PR.
- [ ] En cada planning, Claude dice cuántos puntos le da a cada historia, con una justificación breve, y Santi decide. (Hecho en esta planning: ver "Por qué estos puntajes".)
- [ ] Cada sesión de Claude trabaja en su propia carpeta (worktree) y con su propio puerto.
- [ ] Santi ve más código desde las historias de partidas (Sprint 3): escribe una parte chica y Claude la revisa.

## Riesgos
- **El diseño lleva más de lo pensado:** si se estira, la HU-10 pasa al Sprint 3 y el sprint cierra con el diseño y la HU-30.
- **La API de BGG:** es la primera vez que la usamos. Puede tardar, responder "intentá más tarde" o limitar los pedidos. Hay que leer su documentación antes de programar y probar con respuestas guardadas.
- **Poco tiempo a fin de semana:** el final del viernes 18.
