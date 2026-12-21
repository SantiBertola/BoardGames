# Bocetos · La revancha

> Estado: **elegida la A por Santi el 2026-12-21**, sin el aviso de arriba de "Nueva partida". Armados ese día, mientras Santi no estaba. Siguen `docs/identidad-visual.md`: azul pizarra y dorado, Fraunces y Figtree, sin emojis y botones de 48 px.

**Ver los bocetos:** abrir [`sprint-03-revancha.html`](sprint-03-revancha.html) en el navegador. El ejemplo es un Catan que acaba de terminar: ganó Lu, 2.º Santi, 3.º Tomi.

Salió de la prueba como usuario del 2026-12-21: en una juntada, después de un Catan casi siempre se juega otro, y hoy hay que armar todo de nuevo (jugadores, juego y modo). Santi lo puso tercero para el 22, "si sobra tiempo". Unos 2 pts, sin migración: la partida nueva se arma con los datos de la anterior.

## 1 · Dónde está y adónde lleva
- **A · "Jugar la revancha" en el detalle, y abre "Nueva partida" con todo elegido** (la que recomienda Claude): al finalizar, la app ya lleva al detalle de la partida. Ahí, debajo del podio, un botón dorado "Jugar la revancha" (con el ícono de dos flechas en ronda). Abre "Nueva partida" con los mismos jugadores, el mismo juego y el mismo modo ya marcados: se mira, se cambia lo que haga falta (si alguien se fue o se suma otro) y se toca "Comenzar", que lleva a "¿Quién arranca?" como siempre.
- **B · El mismo botón, pero directo a "¿Quién arranca?":** se saltea "Nueva partida": la partida se crea en el momento con los mismos jugadores, juego y modo. Es un toque menos, pero si alguien se fue hay que cancelarla y armarla de nuevo.
- **C · En el inicio, al lado de cada partida de "Hoy":** no está en el detalle. En la lista "Hoy" del inicio, cada partida tiene a la derecha un botón chico "Revancha" que abre "Nueva partida" con todo elegido. Se ve en el inicio, pero no justo al terminar.

**Por qué A:** el botón aparece justo cuando terminan (el detalle es lo primero que se ve después de finalizar), y "Nueva partida" con todo marcado deja cambiar a alguien sin un paso de más. Reusa la pantalla de armar, sin nada nuevo que aprender.

## 2 · Lo que propone Claude para las tres (a confirmar)
- **Quién lo ve:** solo los administradores, como "Nueva partida".
- **Cuándo:** solo en la última partida finalizada del grupo (en una vieja, una revancha no tiene sentido) y si no hay otra partida armada o en curso con esos jugadores.
- **"¿Quién arranca?" viene con la mesa de la partida anterior**: el mismo orden y los mismos colores, porque siguen sentados igual. Se puede sortear o arrastrar como siempre. Los dados y los turnos vienen como en la anterior.
- **Si alguno está jugando otra partida**, en "Nueva partida" viene sin marcar (como hoy, no se puede elegir).

## Preguntas para Santi
1. ¿A, B o C?
2. ¿Va bien lo de la sección 2 (quién lo ve, cuándo, la mesa igual que la anterior)?
3. ¿El texto del botón: "Jugar la revancha", "Revancha" u otro?

## Lo que eligió Santi (2026-12-21)
1. **La A:** "Jugar la revancha" en dorado debajo del podio, que abre "Nueva partida" con todo elegido.
2. **Sin el aviso "Revancha del Catan: ya están todos elegidos"** arriba de "Nueva partida": "simplemente que nos redireccione ahí con todo ya seleccionado como la partida que se jugó".
3. Las preguntas 2 y 3 no las contestó ("armá lo de la revancha"). **Decidido por Claude**, como proponía la sección 2: lo ve solo un administrador, solo en la última partida finalizada del grupo y si ninguno de sus jugadores está en otra partida armada o en curso. "¿Quién arranca?" viene con el orden, los colores y los turnos de la anterior (los dados, como siempre: con los de la última de ese juego). El texto del botón queda "Jugar la revancha", y la fila de juegos de "Nueva partida" arranca corrida hasta el elegido.
