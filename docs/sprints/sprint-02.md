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
- [x] Seguir con "Qué aprendemos acá" en cada PR (hecho en todos los PRs del sprint).
- [x] En cada planning, Claude dice cuántos puntos le da a cada historia, con una justificación breve, y Santi decide. (Hecho en esta planning: ver "Por qué estos puntajes".)
- [x] Cada sesión de Claude trabaja en su propia carpeta (worktree) y con su propio puerto.
- [ ] Santi ve más código desde las historias de partidas (Sprint 3): escribe una parte chica y Claude la revisa.

## Riesgos
- **El diseño lleva más de lo pensado:** si se estira, la HU-10 pasa al Sprint 3 y el sprint cierra con el diseño y la HU-30.
- **La API de BGG:** es la primera vez que la usamos. Puede tardar, responder "intentá más tarde" o limitar los pedidos. Hay que leer su documentación antes de programar y probar con respuestas guardadas.
- **Poco tiempo a fin de semana:** el final del viernes 18.

## Review
> Cerrado el 2026-12-14, a pedido de Santi. Lo que se hizo en el sprint quedó en producción (https://casi-gano.vercel.app) y Santi lo probó en el iPhone.

**Objetivo cumplido:** la navegación está definida y ya se pueden cargar los juegos. Además, se hizo todo lo de "si sobra tiempo".

| Historia | Puntos | PR |
|---|---|---|
| HU-30 · Cambiar entre mis grupos | 2 | #63 y #64 |
| HU-10 · Buscar un juego y agregarlo desde BGG | 5 | #67 |
| HU-11 · Ver la ficha de un juego (si sobraba tiempo, sumada el 2026-12-14) | 2 | #68 |
| HU-12 · Asignar la categoría de un juego (si sobraba tiempo) | 3 | #68 |
| **Total** | **12** (7 comprometidos) | |

- **Tarea de diseño:** bocetos aprobados el 2026-12-14 (PR #62). Para las fotos y el filtro de Juegos hubo una segunda tanda de bocetos (`docs/bocetos/sprint-02-juegos.html`).
- **Extras que no eran historias, pedidos por Santi al probar:**
  - Editar los nombres en una ventanita, no en la fila (PR #66).
  - La foto de la ficha sin fondo gris (PR #70) y el link "Juegos" a la vista (PR #71).
  - La descripción de BGG en la ficha, con "Leer más" (PR #72). BGG la da solo en inglés: las de los 6 juegos que había las tradujo Claude a mano, y las nuevas llegan en inglés.
  - En el iPhone la página se corría (sin la barra de arriba, con la de abajo flotando). Se arregló con `min-h-dvh` (PR #72) y Santi lo confirmó en su iPhone. En Android no se probó con un teléfono real.
- **Decisiones de producto que salieron en el camino:**
  - `/` con la sesión iniciada lleva directo al último grupo usado. Dentro del grupo hay una barra arriba y otra abajo.
  - Puede haber varias partidas en curso, pero un jugador no puede estar en dos a la vez (HU-13).
  - El catálogo es compartido, arranca vacío y cualquier miembro agrega juegos.
  - La categoría sale de BGG y no se cambia: cada partida elige su modo al armarla, con la categoría del juego marcada (HU-13).
  - La grilla de Juegos en mosaico queda **a prueba hasta que opine el grupo**.
  - Nueva **HU-34 · Los juegos de mi grupo** (3 pts, #73): cada grupo ve su lista y cualquier miembro puede sacar juegos. Va primera en el Sprint 3.
- **Sobre la velocidad:** otra vez se hizo todo en los primeros dos días (12 puntos, contra 11 del Sprint 1), con Claude programando y Santi probando. Los extras que salieron al probar en el celular llevaron casi tanto tiempo como las historias, y no suman puntos.
  - **Decidido en la retro (2026-12-14): 8 puntos de referencia para el Sprint 3.** Las historias de partidas son las más grandes del backlog, Santi empieza a escribir código y la semana del 21 tiene fiestas.

## Retro
> Hecha el 2026-12-14. Lo de Santi va primero; el resto es de Claude y Santi lo validó.

### ¿Qué salió bien?
- Santi: "Me gustó la parte de los bocetos y que siempre me des dos o tres opciones". Quiere que se haga lo mismo cada vez que se construya una parte de la página.
- Hacer bocetos antes del código evitó rehacer pantallas. Cuando las fotos y el filtro de Juegos no convencían, Santi pidió ver un boceto antes de cambiar el código, y salió en una sola vuelta.
- Probar en el celular encontró problemas que los tests no veían: la página corrida en el iPhone, el link "Juegos" tapado por la barra y las fotos recortadas en la ficha.
- La API de BGG anduvo bien desde el principio: el BGG de mentira de los E2E permitió probar las búsquedas, los juegos cooperativos y el caso en que BGG no responde, sin depender de BGG.

### ¿Qué se puede mejorar?
- Santi: quiere empezar a escribir código desde ahora.
- **Claude cambió algo que no se había pedido:** puso un fondo gris detrás de la foto de la ficha cuando el pedido era el mosaico del catálogo. Hubo que deshacerlo (PR #70).
- **La pantalla de Juegos llevó muchas vueltas** (tapas con fondo difuminado, filtro en mosaicos, después en píldora), y todavía queda a prueba.
- **La base de datos de desarrollo es la de producción:** la migración, la carga de descripciones y las traducciones se hicieron directo sobre los datos reales. Esta vez salió bien, pero un error ahí afecta a la app publicada.
- **Hubo cortes de red** (Neon y GitHub): uno se vio como un error de la página y confundió.
- **No hay forma de probar en un iPhone desde la compu:** el problema de la página corrida solo se vio en el teléfono de Santi.

### Acciones para el próximo sprint
- [ ] **Bocetos con dos o tres opciones** antes de construir cualquier parte de la página (pedido de Santi). Santi elige y recién ahí se programa. Queda en los acuerdos de trabajo.
- [ ] Cada PR dice qué cambia a la vista, y Claude no toca lo que no se pidió. Si cree que algo más quedaría mejor, lo propone antes.
- [ ] **Santi escribe código desde el Sprint 3.** En cada historia, Claude separa una parte chica para Santi (por ejemplo, el cálculo de puntos con empates y sus tests), le explica qué hacer y después la revisa en el PR.
- [ ] **Base de datos aparte para desarrollo** (decidido por Santi el 2026-12-14), al empezar el Sprint 3 y antes de la primera migración:
  - Neon permite crear una "rama" de la base: una copia de producción que se hace en segundos y que después cambia por su cuenta. `.env.local` apunta a esa rama, así las pruebas, las migraciones y los datos de prueba no tocan producción.
  - Santi crea la rama en la consola de Neon y pega sus direcciones en `.env.local` (Claude no maneja claves).
  - Como Vercel no corre las migraciones, hay que decidir cómo se migra producción: a mano con `prisma migrate deploy` al mergear, o en el build de Vercel. Claude lo propone en la planning.
- [ ] Crear los tags y releases que faltan: `v0.1.0` (Sprint 1) y `v0.2.0` (Sprint 2). Está en los acuerdos de trabajo y no se hizo en ninguno de los dos.
- [ ] Pedirle a alguien del grupo que pruebe en Android.
- [ ] Preguntarle al grupo qué opina del mosaico de Juegos.
