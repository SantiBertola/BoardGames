# Bocetos · Sprint 3: anotar los dados en la partida

> Estado: **para que elija Santi** (2026-12-19). Siguen `docs/identidad-visual.md`: azul pizarra y dorado, Fraunces y Figtree, sin emojis y botones de 48 px.

**Ver los bocetos:** abrir [`sprint-03-dados.html`](sprint-03-dados.html) en el navegador. El ejemplo es un Catan con Santi, Juli y Fede, con turnos.

Pedido de Santi el 2026-12-19, para el Catan del 22. Va hasta el lunes 21, después de los turnos y la HU-25.

**Segunda versión (2026-12-19).** En la primera, la app tiraba los dados. Santi aclaró que se tiran de verdad, en la mesa: la app **anota lo que salió** (si salió un 8, se marca el 8), y así se ve cuánto salió cada número.

## Lo mismo en las tres
- **Por juego, automático:** BGG marca con la mecánica "Dice Rolling" (id 2072) los juegos que usan dados; Catan la tiene. Se guarda en cada juego (una columna nueva), y para los que ya están se trae de BGG una vez.
- **Por partida:** en "¿Quién arranca?", debajo de "Llevar los turnos", el interruptor "Anotar los dados". Viene prendido si el juego usa dados y apagado si no, y siempre se puede cambiar (mejor que mostrarlo apagado sin poder tocarlo, porque BGG a veces se equivoca). También está en "Cambiar el orden".
- **Cuántos dados** se tiran juntos, con − y + (de 1 a 3): Santi pidió elegirlo en cada partida ("depende del juego"). Claude propone que venga con los de la última partida de ese juego en el grupo, y la primera vez con 2. Con 2 dados se anota del 2 al 12; con 1, del 1 al 6; con 3, del 3 al 18.
- **Lo que salió:** lo anota cualquiera del grupo, queda a nombre del que tiene el turno (sin turnos, de nadie), lo ven todos los celus y se puede deshacer el último.
- **Cuánto salió cada número:** una hoja con una barra por número y las veces, desde la partida en curso y en el detalle de la finalizada.
- Sin dados, la partida queda como hoy.

## 2 · Cómo se anota lo que salió (la pregunta)
- **A · Los números a la vista, en una caja** (la que recomienda Claude): una caja "¿Qué salió?" arriba del turno, con los números del 2 al 12. Salió un 8, se toca el 8: un toque por tirada. Debajo, "Último: 8 · Juli" y "Deshacer". Para que entre sin bajar, la mesa se achica y el reloj grande pasa a la línea "En curso".
- **B · Un botón "Anotar tirada"** que abre una hoja con los números grandes. Dos toques, pero la partida queda casi como hoy.
- **C · Cada dado por separado:** se marca la cara de cada dado y la app suma ("Anotar 8"). Sirve si importa cada dado, pero son tres toques.

**Por qué A:** en el Catan se anota en cada turno, así que tiene que estar a un toque.

## Preguntas
- (❓ En "Cuánto salió", el 7 va en dorado porque en el Catan es el del ladrón. ¿Lo dejamos así para todos los juegos con 2 dados, o en dorado va el que más salió?)

## Lo que eligió Santi
(Pendiente.)
