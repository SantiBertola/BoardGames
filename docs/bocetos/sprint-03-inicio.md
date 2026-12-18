# Bocetos · El inicio nuevo, con el campeón de la noche

> Estado: **para que elija Santi.** Siguen `docs/identidad-visual.md`: azul pizarra y dorado, Fraunces y Figtree, sin emojis y botones de 48 px.

**Ver los bocetos:** abrir [`sprint-03-inicio.html`](sprint-03-inicio.html) en el navegador. El ejemplo es la juntada del martes 22 a las 23:10, con nombres de prueba: ya terminaron un Catan (ganó Lu), un Splendor (ganó Tomi) y un Harmonies (ganó Lu), y hay un Catan en curso.

Es el punto 2 de "Lo que se suma hasta el lunes 21" (`docs/sprints/sprint-03.md`, 3 pts). Santi dijo que el inicio "quedó muy vacío": con partidas jugadas sigue mostrando "Agregá los juegos que juegan" y "Sumá a los jugadores", también a los miembros (punto 9 de `docs/sprints/sprint-03-prueba-de-usuario.md`). El boceto del Sprint 2 ya decía que el inicio iba a tener la tabla corta y las últimas partidas; se suma el campeón de la noche, la idea de "La noche de juegos" de `docs/01-alcance-mvp.md` (prioridad alta). Solo lee datos que ya existen: sin migración.

## Pantallas

| # | Momento | Ruta | Opciones |
|---|---|---|---|
| 1 | Un grupo sin partidas | `/grupos/[id]` | una sola (administrador y miembro) |
| 2 | Un grupo que ya jugó, pero hoy no | `/grupos/[id]` | una sola |
| 3 | La noche de la juntada | `/grupos/[id]` | A · la tarjeta del campeón, B · una franja arriba de todo, C · el marcador de la noche |
| 4 | Empate y miembros | `/grupos/[id]` | con la opción A |

## Qué es el campeón de la noche (propuesta, igual en las tres opciones)
- **La noche:** las partidas finalizadas de hoy, en la zona horaria del celular. **El día corta a las 6 de la mañana:** un Catan que termina a la 1:30 cuenta para la noche del martes. (❓ ¿Corte a las 6 de la mañana, o el día de reloj, que parte la juntada en dos a la medianoche?)
- **Campeón:** el que más partidas ganó esa noche. Ganar es terminar 1.º, también empatado, como en la tabla (decidido el 2026-12-16).
- **Empate en victorias:** gana el que sumó más puntos de tabla esa noche. Si también empatan, **comparten el título** ("Lu y Tomi"). (❓ ¿Comparten, o preferís otro desempate, como el que jugó menos partidas, igual que en la tabla?)
- **Desde cuándo:** desde la primera partida terminada de la noche. Con una sola partida, su ganador es el campeón: "1 victoria en 1 partida". (❓ ¿Se muestra con una sola partida, o recién desde la segunda?)
- **Qué cuenta:** las competitivas (y, cuando existan, por equipos) finalizadas y no borradas, también las cargadas después con "Cargar una partida ya jugada" con la fecha de hoy. Las cooperativas y las canceladas no.
- **El título dice "Campeón de la noche" desde la primera partida**, aunque la noche siga. (❓ ¿O "Va ganando la noche" mientras sea hoy, y "Campeón" recién al día siguiente?)
- **Al día siguiente:** el inicio muestra una línea "La última noche: jueves 17 · Campeón: Fede · 2 victorias en 4 partidas", hasta la próxima noche con partidas. Tocándola se va a Partidas, al día de esa noche. (❓ ¿Una noche es cualquier día con partidas, aunque sea una sola? Hoy no hay forma de marcar "esto fue una juntada".)

## 1 · Un grupo sin partidas (igual en las tres)
- **Administrador:** como hoy. "Todavía no hay partidas", "Armá la primera: elegí quiénes juegan y a qué.", "Nueva partida" en dorado, "Cargar una partida ya jugada" y, debajo, los dos pasos: "Agregá los juegos que juegan" y "Sumá a los jugadores" (con "1 jugador").
- **Miembro:** "Todavía no hay partidas" y "Cuando un administrador arme la primera, la vas a ver acá.", **sin los dos pasos**, porque no puede sumar jugadores (hoy los ve).
- **Los dos pasos desaparecen cuando el grupo termina su primera partida.** (❓ ¿Te parece bien que desaparezcan del todo? Agregar juegos sigue en la pestaña Juegos y sumar jugadores en Grupo.)

## 2 · Un grupo que ya jugó, pero hoy no (igual en las tres)
De arriba hacia abajo:
1. Las partidas en curso o armadas, si hay (la tarjeta azul de hoy, sin cambios).
2. "Nueva partida" (dorado, o con borde si hay una en curso) y "Cargar una partida ya jugada", solo para administradores, como hoy.
3. **"La última noche":** una línea con corona, "La última noche: jueves 17" y "Campeón: Fede · 2 victorias en 4 partidas".
4. **La tabla corta:** "Tabla" y "Ver completa ›", los tres primeros con su puesto y sus puntos (el 1.º en dorado) y, si no estás entre ellos, **tu fila** en amarillo suave ("5 · Vos (Santi) · 8 pts"), como en la Tabla. (❓ Tu fila no estaba en el boceto del Sprint 2: ¿la sumamos?)
5. **Las últimas partidas:** "Últimas partidas" y "Ver todas ›", las tres últimas con la foto, el juego, la corona con el ganador y el día. Cada una abre su detalle.

**Sin bajar** entran "Nueva partida", la última noche y la tabla corta; las últimas partidas, al bajar.

## 3 · La noche de la juntada (acá cambian las opciones)
- **A · La tarjeta del campeón** (la que recomienda Claude): respeta el orden aprobado en el Sprint 2 (la partida en curso primero). Debajo de "Nueva partida", una tarjeta amarillo suave con borde dorado: "CAMPEÓN DE LA NOCHE" con la corona, la inicial con aro dorado, el nombre grande en Fraunces ("Lu"), "2 victorias en 3 partidas" y, en una línea, los que lo siguen ("Tomi 1 victoria · Santi 0 de 2"). Debajo, **"Hoy"**: las partidas terminadas de la noche, de la más nueva a la más vieja, con el ganador; reemplaza a "Últimas partidas" esa noche. Al bajar, la tabla corta general. La línea "La última noche" no aparece (la noche es hoy).
  - **Sin bajar**, aun con una partida en curso: la tarjeta azul, "Nueva partida", "Cargar una partida ya jugada", el campeón entero y el comienzo de "Hoy".
- **B · Una franja arriba de todo:** un renglón dorado "Campeón de la noche: Lu · 2 victorias ›" arriba incluso de la partida en curso. Es lo primero que se ve, pero cambia lo aprobado en el Sprint 2 y compite en dorado con "Finalizar y cargar posiciones".
- **C · El marcador de la noche:** en lugar de la tarjeta, una tabla "La noche · 3 partidas" con todos los que jugaron hoy, sus victorias y sus puntos de tabla de la noche; el primero con corona dorada, tu fila en amarillo suave. Cada uno se encuentra, pero el campeón se luce menos y queda casi igual a la tabla general.

**Por qué A:** el campeón es lo que el grupo va a querer mirar entre partida y partida, así que tiene que verse sin bajar; A lo logra sin mover la partida en curso del primer lugar (lo que hay que hacer va primero, como se aprobó) y sin un segundo dorado fuerte que compita con "Finalizar". Además, la misma tarjeta sirve para el empate y para el miembro, y "Hoy" reemplaza a "Últimas partidas" sin sumar otra sección.

## 4 · Empate y miembros (con A)
- **Empate:** "Lu y Tomi", con las dos iniciales encimadas, y "2 victorias cada uno en 4 partidas".
- **Miembro en la noche:** sin "Nueva partida" ni "Cargar una partida ya jugada" (como hoy): el campeón sube y entran también las partidas de hoy y el comienzo de la tabla.

## Lo que no cambia
- La tarjeta azul de la partida en curso, "Nueva partida", "Cargar una partida ya jugada" y el aviso de bienvenida (`?bienvenida`) quedan como están.
- Las barras de arriba y de abajo.
- El esqueleto mientras carga se ajusta a las secciones nuevas.

## Lo que eligió Santi
(❓ Falta que elija una opción para la noche de la juntada (A, B o C) y que responda las dudas de arriba.)
