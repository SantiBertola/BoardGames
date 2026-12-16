# Bocetos · Sprint 3: la tabla de posiciones

> Estado: **aprobados por Santi el 2026-12-16.** Siguen `docs/identidad-visual.md`: azul pizarra y dorado, Fraunces y Figtree, sin emojis y botones de 48 px.

**Ver los bocetos:** abrir [`sprint-03-tabla.html`](sprint-03-tabla.html) en el navegador. El ejemplo es el grupo después de la juntada del martes 22, con nombres de prueba.

## Pantallas

| # | Pantalla | Ruta | Historias | Opciones |
|---|---|---|---|---|
| 1 | La tabla | `/grupos/[id]/tabla` | HU-24 | A · la tabla clásica, B · con el podio, C · tarjetas |
| 2 | Sin partidas terminadas | `/grupos/[id]/tabla` | HU-24 | una sola |

Reemplaza al "Muy pronto" de la pestaña Tabla. Es la primera historia de "si sobra tiempo" del Sprint 3 (issue #26, 3 pts).

## Lo que eligió Santi (2026-12-16)
1. **B · Con el podio:** arriba el podio de escalones con los tres primeros y sus puntos, y abajo la tabla desde el 4.º.
2. **Victoria = terminar 1.º, también empatado:** dos empatados primeros suman una victoria cada uno. Es raro, porque casi todos los juegos tienen su propio desempate.
3. **Los que todavía no jugaron no tienen fila:** van en una línea al pie, "Todavía no jugaron: Lu y Caro". Santi preguntó cómo aparecerían y Claude propuso esa línea; si no le gusta, pasan a ser filas con 0 al final.
4. **Un invitado desactivado con partidas jugadas sigue en la tabla:** sus puntos los ganó jugando.
5. **El filtro por juego (HU-25) se ve apagado**, como lugar reservado.
6. **Empate en el podio:** los dos van en el escalón alto, como en el detalle de una partida.

## Lo que ya está decidido
Sale del backlog (HU-24) y del modelo de dominio ("Puntos de tabla"):
- **Qué cuenta:** solo las partidas **competitivas** y, cuando existan, **por equipos**, **finalizadas y no borradas**. Las cooperativas no suman puntos de tabla, y las canceladas no cuentan.
- **Cada jugador** muestra puntos de tabla, victorias y partidas jugadas, y se ordena por puntos.
- **Desempate:** con los mismos puntos va primero el que tiene más victorias. Si también empatan, va primero el que jugó menos partidas. En el ejemplo, Tomi va antes que Juli.
- **Los puntos de tabla ya quedan guardados en cada partida** al finalizar (`calculateStandingPoints`): la tabla los suma, no los recalcula.

## Lo mismo en las tres opciones
- Tu fila se marca en amarillo suave, para encontrarte rápido.
- El primero va en dorado y con corona.
- Abajo, cuántas partidas cuentan y la regla del desempate, en letra chica.
- El filtro por juego es la **HU-25** (2 pts, no está en el sprint): se dibuja apagado, como lugar reservado.
- Sin partidas terminadas: "Todavía no hay posiciones", "La tabla se arma sola cuando terminen la primera partida" y "Nueva partida" en dorado, solo para administradores.

## Las opciones
- **A · La tabla clásica:** como la de un torneo, con puesto, jugador, PJ, G y Pts. Entra todo el grupo sin bajar, aun con 8 o 10 jugadores.
- **B · Con el podio** (la que recomienda Claude): arriba el podio de escalones que Santi eligió para el detalle de una partida, con los tres primeros y sus puntos, y abajo la tabla desde el 4.º.
  - Es la más festiva para la juntada y repite un dibujo que ya conocen.
  - Cuesta lo mismo que A, porque el podio ya existe.
- **C · Tarjetas:** una por jugador, con los puntos grandes y una barrita de victorias sobre partidas jugadas. Se lee fácil, pero con muchos jugadores hay que bajar.

## Fuera de estos bocetos
- Filtrar por juego (HU-25), los cooperativos (HU-26), los juegos más jugados (HU-27) y las estadísticas de un jugador (HU-28).
- Porcentaje de victorias y ranking tipo ELO: fuera del MVP (`docs/01-alcance-mvp.md`).
