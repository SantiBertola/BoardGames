# Bocetos · Sprint 3: tirar los dados en la partida

> Estado: **para que elija Santi** (2026-12-19). Siguen `docs/identidad-visual.md`: azul pizarra y dorado, Fraunces y Figtree, sin emojis y botones de 48 px.

**Ver los bocetos:** abrir [`sprint-03-dados.html`](sprint-03-dados.html) en el navegador. El ejemplo es un Catan con Santi, Juli y Fede, con turnos.

Pedido de Santi el 2026-12-19, para jugar al Catan el 22 sin dados de verdad. Va hasta el lunes 21, después de los turnos y la HU-25.

## Lo mismo en las tres
- **Por juego, automático:** BGG marca con la mecánica "Dice Rolling" (id 2072) los juegos que usan dados; Catan la tiene. Se guarda en cada juego (una columna nueva), y para los que ya están se trae de BGG una vez.
- **Por partida:** en "¿Quién arranca?", debajo de "Llevar los turnos", el interruptor "Tirar dados". Viene prendido si el juego usa dados y apagado si no, y siempre se puede cambiar (mejor que mostrarlo apagado sin poder tocarlo, porque BGG a veces se equivoca). Prendido, "Cuántos dados" con − y + (de 1 a 3; Catan, 2). También está en "Cambiar el orden".
- **La tirada:** la hace cualquiera del grupo, se guarda en la partida y la ven todos los celus (se actualiza sola, como el turno). Se ve la suma en grande, quién tiró y las últimas tiradas.
- Sin dados, la partida queda como hoy.

## 2 · Dónde se tiran (la pregunta)
- **A · Una caja "Dados" arriba del turno** (la que recomienda Claude): como la caja del turno, con los dados, la suma y "Tirar". Para que todo entre sin bajar, la mesa se achica y el reloj grande pasa a la línea "En curso · 0:42:10". Se tira y se pasa el turno sin moverse.
- **B · Los dados dentro del turno:** una sola caja con "Le toca a Juli", los dados y dos botones, "Tirar" y "Pasar turno". Más compacta; sin turnos queda una caja solo de dados.
- **C · Un botón redondo que abre los dados en grande:** la partida queda como hoy y el botón abre una hoja con dados enormes, que se ven desde toda la mesa. Dos toques por tirada.

**Por qué A:** en el Catan se tira en cada turno, así que tiene que estar a un toque y al lado de "Pasar turno".

## Preguntas
- (❓ ¿De 1 a 3 dados alcanza, o hace falta elegir otros dados, como uno de 20 caras?)
- (❓ Los otros celus ven la tirada nueva en hasta 8 segundos, como el turno. ¿Alcanza, o el que no tiene el celu en la mano mira el del que tiró?)
- (❓ ¿Se guardan las tiradas para después, por ejemplo "el 7 salió 9 veces"? Por ahora solo se guardan las últimas.)

## Lo que eligió Santi
(Pendiente.)
