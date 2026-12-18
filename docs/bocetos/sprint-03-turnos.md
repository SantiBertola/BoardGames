# Bocetos · Llevar los turnos, si la partida lo pide

> Estado: **aprobados por Santi el 2026-12-18** (opción A). Siguen `docs/identidad-visual.md`: azul pizarra y dorado, Fraunces y Figtree, sin emojis y botones de 48 px.

**Ver los bocetos:** abrir [`sprint-03-turnos.html`](sprint-03-turnos.html) en el navegador. El ejemplo es un Catan con Santi, Juli y Fede.

Pedido de Santi al probar (2026-12-18): hay juegos sin turnos (todos juegan a la vez, como 7 Wonders o Just One), y ahí "Le toca a…" y "Pasar turno" molestan. Que cada partida elija si lleva los turnos. Entra antes del 22 y antes de la HU-25 (decidido por Santi el 2026-12-18). Unos 2 pts: una columna nueva en `matches` (migración compatible con lo que está en producción: las partidas de hoy siguen con turnos) y el interruptor.

## 1 · Dónde se elige
- **A · En "¿Quién arranca?"** (la que recomienda Claude): un interruptor "Llevar los turnos" debajo de "Sortear quién arranca", **prendido por defecto**, como hoy. Debajo dice "La app muestra a quién le toca y cualquiera lo pasa."; apagado, "Apagado: nadie pasa el turno. Para juegos en los que todos juegan a la vez." También está en "Cambiar el orden" (los tres puntos de la partida en curso), así se puede cambiar con la partida empezada.
- **B · En armar, con el modo:** en "Nueva partida", debajo de "Cómo la juegan", "Con turnos" y "Sin turnos". Se decide todo junto, pero armar ya está justo para entrar sin bajar y queda lejos del orden de la mesa.
- **C · En la partida, con los tres puntos:** no se elige antes; la partida arranca con turnos y los tres puntos suman "Dejar de llevar los turnos" (o "Llevar los turnos"). Se cambia en cualquier momento, pero hay que acordarse cada vez.

**Por qué A:** los turnos son el orden de la mesa en movimiento, y el orden se arma justo en "¿Quién arranca?". Armar no cambia, viene prendido (lo de hoy sigue igual) y se puede cambiar después desde "Cambiar el orden".

## 2 · La partida en curso, con y sin turnos (igual en las tres)
- **Con turnos:** como hoy. El aro dorado en la mesa, "Le toca a Juli" y "Pasar turno".
- **Sin turnos:** la mesa sin el aro dorado y sin la caja "Turno". Quedan el reloj, la mesa, "Arrancó Santi y se juega hacia la derecha" y "Finalizar y cargar posiciones".
- **En la tarjeta azul del inicio y de Partidas:** sin turnos, en lugar de "Le toca a Juli" dice "3 jugadores", como antes de que existiera el turno.

## Lo que eligió Santi (2026-12-18)
1. **A · El interruptor "Llevar los turnos" en "¿Quién arranca?"**, prendido por defecto, y también en "Cambiar el orden".
2. **Con turnos, la partida en curso queda exactamente como está hoy en la app** (la caja "Turno" con "Le toca a…" y "Pasar turno", el aro en la mesa): el dibujo de este boceto es aproximado y no manda. Sin turnos, se saca eso y nada más.
3. **No se recuerda por juego** por ahora: queda para después del 22.
4. **Sin turnos, la partida en curso se sigue refrescando sola** cada 8 segundos, porque desde otro celular pueden cambiar el orden o finalizar.
