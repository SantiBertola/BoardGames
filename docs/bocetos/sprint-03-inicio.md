# Bocetos · El inicio nuevo, con el campeón de la juntada

> Estado: **aprobados por Santi el 2026-12-18** (el día de la juntada: A; el grupo sin partidas: A). Siguen `docs/identidad-visual.md`: azul pizarra y dorado, Fraunces y Figtree, sin emojis y botones de 48 px.

**Ver los bocetos:** abrir [`sprint-03-inicio.html`](sprint-03-inicio.html) en el navegador. El ejemplo es la juntada del martes 22 a las 23:10, con nombres de prueba: ya terminaron un Catan (ganó Lu), un Splendor (ganó Tomi) y un Harmonies (ganó Lu), y hay un Catan en curso.

Es el punto 2 de "Lo que se suma hasta el lunes 21" (`docs/sprints/sprint-03.md`, 3 pts). Santi dijo que el inicio "quedó muy vacío": con partidas jugadas sigue mostrando "Agregá los juegos que juegan" y "Sumá a los jugadores", también a los miembros (punto 9 de `docs/sprints/sprint-03-prueba-de-usuario.md`). El boceto del Sprint 2 ya decía que el inicio iba a tener la tabla corta y las últimas partidas; se suma el campeón, la idea de "La noche de juegos" de `docs/01-alcance-mvp.md` (prioridad alta). Lee datos que ya existen, salvo el paso "Agregá los juegos", que lleva una columna nueva en `games` (ver la sección 1).

## Pantallas

| # | Momento | Ruta | Opciones |
|---|---|---|---|
| 1 | Un grupo sin partidas | `/grupos/[id]` | A · los pasos para la primera juntada (elegida); B · la bienvenida y C · la vista previa (descartadas) |
| 2 | Un grupo que ya jugó, pero hoy no | `/grupos/[id]` | una sola |
| 3 | El día de la juntada | `/grupos/[id]` | A · la tarjeta del campeón (elegida); B · una franja arriba de todo y C · el marcador del día (descartadas) |
| 4 | Empate y miembros | `/grupos/[id]` | con la A |

## Qué es el campeón de la juntada
- **Nombre: "Campeón de la juntada"** (no "de la noche"): Santi no quería atarlo a la noche, porque un grupo se puede juntar a la tarde. "Juntada" es como habla el grupo y no dice a qué hora. Lo propuso Claude y Santi lo aprobó (2026-12-18).
- **La juntada es un día con dos o más partidas terminadas.** El día corta a las 6 de la mañana: un Catan que termina a la 1:30 cuenta para el martes (decidido por Santi el 2026-12-18). Con una sola partida en el día no hay juntada ni tarjeta: esa partida aparece en "Hoy" con su ganador. Así un día con una partida suelta no se vuelve "juntada" y la tarjeta no repite al ganador de esa partida (era la duda de Santi; propuesta de Claude, resuelve también desde cuándo aparece).
- **Campeón:** el que más partidas ganó ese día. Ganar es terminar 1.º, también empatado, como en la tabla.
- **Empate en victorias:** gana el que sumó más puntos de tabla ese día. Si también empatan, **comparten el título** ("Lu y Tomi"; decidido por Santi el 2026-12-18).
- **"Va ganando la juntada" mientras se juega** (pedido de Santi el 2026-12-18): mientras haya una partida en curso o armada sin terminar, la tarjeta dice "Va ganando la juntada". Cuando no queda ninguna abierta, "Campeón de la juntada". Si arman otra, vuelve a "Va ganando".
- **Qué cuenta:** las competitivas (y, cuando existan, por equipos) finalizadas y no borradas, también las cargadas después con "Cargar una partida ya jugada" con la fecha de ese día. Las cooperativas y las canceladas no.
- **Al día siguiente:** una línea "La última juntada: jueves 17 · Campeón: Fede · 2 victorias en 4 partidas", con la última juntada (el último día con dos o más partidas). Tocándola se va a Partidas, a ese día.

## 1 · Un grupo sin partidas (Santi eligió la A el 2026-12-18)
Santi no quiere el "Todavía no hay partidas" con los dos pasos sueltos de hoy. En las tres opciones, los pasos desaparecen cuando el grupo termina su primera partida, y el miembro no ve lo que no puede hacer.
- **A · Los pasos para la primera juntada** (elegida): arriba "Nueva partida" en dorado y "Cargar una partida ya jugada". Debajo, una tarjeta **"Preparen la primera juntada"**, "1 de 3 listo" con una barrita dorada, y tres pasos que se tildan solos cuando se hacen (tachados y con tilde verde): "Sumá a los jugadores" (con "4 jugadores"), "Invitá a tus amigos" ("Para que vean las partidas desde su celu") y "Agregá los juegos que juegan". El miembro ve "Todavía no hay partidas", "Cuando un administrador arme la primera, la vas a ver acá." y "Mirá los juegos del grupo".
- **B · La bienvenida:** una tarjeta azul grande con el ícono, "Todavía no jugaron ninguna partida", el lema "Acá no hay amigos.", "Acá van a aparecer el campeón de cada juntada, la tabla y las últimas partidas." y "Nueva partida" adentro. Debajo, tres botoncitos: Jugadores, Invitar y Juegos. El miembro ve la misma tarjeta sin botones.
- **C · La vista previa:** "Nueva partida" y, debajo, las secciones del inicio vacías y punteadas: "Campeón de la juntada" ("El día que jueguen dos partidas o más, acá va el que más ganó."), "Tabla" ("Se arma sola cuando terminen la primera partida.") y "Últimas partidas". El miembro, igual sin "Nueva partida".

**Por qué A:** el que ve esta pantalla es casi siempre el que acaba de armar el grupo, y lo que necesita es saber qué le falta para jugar la primera. A lo dice en orden y se completa sola; B es más linda pero deja los pasos chiquitos, y C muestra qué va a haber pero no qué hacer.
- **Cuándo se tilda cada paso:** "Sumá a los jugadores", con dos o más jugadores; "Invitá a tus amigos", cuando alguien entra con el link; "Agregá los juegos que juegan", con **el primer juego que agrega ese grupo** (decidido por Santi el 2026-12-18). Hoy la app no guarda qué grupo agregó cada juego (el catálogo es uno solo), así que hace falta una columna nueva en `games` (el grupo que lo agregó, vacía en los que ya están): una migración que solo agrega una columna. Si el grupo juega un juego que ya estaba en CasiGano, el paso queda sin tildar, pero no importa: al terminar la primera partida la tarjeta desaparece entera. Con la HU-34 pasa a ser la lista de juegos del grupo.

## 2 · Un grupo que ya jugó, pero hoy no
De arriba hacia abajo:
1. Las partidas en curso o armadas, si hay (la tarjeta azul de hoy, sin cambios).
2. "Nueva partida" (dorado, o con borde si hay una en curso) y "Cargar una partida ya jugada", solo para administradores, como hoy.
3. **"La última juntada":** una línea con corona, "La última juntada: jueves 17" y "Campeón: Fede · 2 victorias en 4 partidas".
4. **La tabla corta:** "Tabla" y "Ver completa ›", los tres primeros con su puesto y sus puntos (el 1.º en dorado) y, si no estás entre ellos, **tu fila** en amarillo suave ("5 · Vos (Santi) · 8 pts"), como en la Tabla. La tabla corta del Sprint 2 mostraba solo los tres primeros; tu fila la propuso Claude y Santi la aprobó el 2026-12-18.
5. **Las últimas partidas:** "Últimas partidas" y "Ver todas ›", las tres últimas con la foto, el juego, la corona con el ganador y el día. Cada una abre su detalle.

**Sin bajar** entran "Nueva partida", la última juntada y la tabla corta; las últimas partidas, al bajar.

## 3 · El día de la juntada: A · la tarjeta del campeón (elegida)
Respeta el orden aprobado en el Sprint 2 (la partida en curso primero). Debajo de "Nueva partida", una tarjeta amarillo suave con borde dorado: "VA GANANDO LA JUNTADA" (o "CAMPEÓN DE LA JUNTADA") con la corona, la inicial con aro dorado, el nombre grande en Fraunces ("Lu"), "2 victorias en 3 partidas" y, en una línea, los que lo siguen ("Tomi 1 victoria · Santi 0 de 2"). Debajo, **"Hoy"**: las partidas terminadas del día, de la más nueva a la más vieja, con el ganador; ese día reemplaza a "Últimas partidas". Al bajar, la tabla corta general. La línea "La última juntada" no aparece ese día.
- **Sin bajar**, aun con una partida en curso: la tarjeta azul, "Nueva partida", "Cargar una partida ya jugada", la tarjeta del campeón entera y el comienzo de "Hoy".
- **Descartadas:** B · una franja dorada arriba de todo (cambiaba lo aprobado en el Sprint 2 y competía con "Finalizar") y C · el marcador del día (el campeón se lucía menos).

## 4 · Empate y miembros (con la A)
- **Empate:** "Lu y Tomi", con las dos iniciales encimadas, y "2 victorias cada uno en 4 partidas".
- **Miembro mientras se juega:** sin "Nueva partida" ni "Cargar una partida ya jugada" (como hoy): la tarjeta sube y entran también las partidas de hoy y el comienzo de la tabla.

## Lo que no cambia
- La tarjeta azul de la partida en curso, "Nueva partida", "Cargar una partida ya jugada" y el aviso de bienvenida (`?bienvenida`) quedan como están.
- Las barras de arriba y de abajo.
- El esqueleto mientras carga se ajusta a las secciones nuevas.

## Lo que eligió Santi
**2026-12-18:**
1. **El día de la juntada: opción A**, la tarjeta del campeón debajo de "Nueva partida".
2. **No "campeón de la noche":** un grupo se puede juntar a la tarde. Claude propuso "Campeón de la juntada" y Santi lo aprobó.
3. **El día corta a las 6 de la mañana.**
4. **Empatados comparten el título.**
5. **"Va ganando la juntada" mientras se está jugando**, y "Campeón" cuando no queda ninguna partida abierta.
6. **Una sola partida en el día no es juntada:** Santi pidió cómo resolverlo; Claude propuso que la juntada sea un día con dos o más partidas terminadas, y que la tarjeta aparezca desde la segunda.
7. **Los dos pasos de hoy desaparecen cuando el grupo ya jugó**, y Santi pidió otro boceto para el grupo sin partidas.

8. **El grupo sin partidas: opción A**, los pasos para la primera juntada. "Agregá los juegos" se tilda con el primer juego que agrega el grupo (lleva una columna nueva en `games`).
9. **Tu fila en la tabla corta**, si no estás entre los tres primeros.

**2026-12-18, al probarlo:** con una sola partida no aparecía nada y a Santi no le cerró ("¿tengo que esperar a mañana?"). Claude propuso tres caminos: A · automático, pero desde la primera partida; B · un botón "Terminar la juntada" con festejo; C · abrir y cerrar la juntada a mano. **Santi eligió A:** la tarjeta aparece con la primera partida del día ("1 victoria en 1 partida") y la línea "La última juntada" muestra el último día con partidas. Esto reemplaza el punto 6. B queda para después, si extrañan el festejo.
