# Bocetos · Sprint 3: cargar una partida ya jugada

> Estado: **aprobados por Santi el 2026-12-16.** Siguen `docs/identidad-visual.md`: azul pizarra y dorado, Fraunces y Figtree, sin emojis y botones de 48 px.

**Ver los bocetos:** abrir [`sprint-03-partida-jugada.html`](sprint-03-partida-jugada.html) en el navegador. El ejemplo: el miércoles 23, el día después de la juntada, Santi carga el Catan que jugaron el sábado 19 y que ganó él.

## Pantallas

| # | Pantalla | Ruta | Opciones |
|---|---|---|---|
| 1 | Dónde se empieza | `/grupos/[id]/partidas` | A · botón chico debajo de "Nueva partida", B · al final de armar, C · "Nueva partida" pregunta |
| 2 | La fecha | `/grupos/[id]/partidas/ya-jugada` (armar) | A · arriba de armar, con "Hoy", "Ayer" y el calendario; B · en la pantalla de las posiciones |
| 3 | Las posiciones | la misma pantalla, en un segundo paso | una sola: la de finalizar, con "Guardar partida" |
| 4 | En el historial y el detalle | `/grupos/[id]/partidas` y `/grupos/[id]/partidas/[matchId]` | A · con la marca "Cargada después", B · sin marca |

Es la **HU-20 · Cargar una partida ya jugada** (issue #22, 3 pts), la última de "si sobra tiempo" del Sprint 3. Sirve para cargar las partidas que el grupo ya jugó, o las que en la juntada se anoten en papel si se corta internet.

## Lo que eligió Santi (2026-12-16)
1. **Dónde se empieza: A, pero que se note más** ("que no quede en ese gris medio feo"). El botón de texto va en azul y en negrita, con el ícono, en lugar de gris. No va con borde: cuando hay una partida en curso, "Nueva partida" ya tiene borde, y quedarían dos botones iguales.
2. **También en el inicio**, debajo de "Nueva partida" (Santi lo sentía medio vacío y le pidió opinión a Claude). Claude lo puso: es el mismo botón y no suma ruido. Para llenar el inicio de verdad, lo que falta son las últimas partidas y la tabla corta (quedó para después del 22).
3. **La fecha: A**, arriba de armar, con "Hoy", "Ayer" y el calendario del celular.
4. **En el historial: B, sin marca.** La tarjeta solo pierde la hora y la duración. En el detalle, un aviso chico (una línea) en lugar de "Duración" y "Horario".
5. **La hora no importa:** el día alcanza. En el historial va al final de su día.
6. **Sin límite hacia atrás**, y **nunca una fecha futura**.
7. **El historial se ordena por fecha:** antes se ordenaba por la hora de fin, que estas partidas no tienen.

## Lo que ya está decidido
Sale del backlog (HU-20), del modelo de dominio ("Se olvidaron de comenzar la partida") y de la planning del Sprint 3:
- **Se reusan las pantallas de armar y de finalizar** (decidido por Santi el 2026-12-15, al ver los bocetos de las partidas).
- **Se guarda directamente finalizada, sin horas de inicio y fin.** `Match.playedAt` es la fecha elegida. Por eso no tiene duración ni horario.
- **No se puede elegir una fecha futura:** el calendario no la deja tocar y, si igual llega, el servidor contesta "La fecha no puede ser después de hoy".
- **Los puntos de tabla se calculan solos**, con la misma función que al finalizar (`calculateStandingPoints`), y se ven antes de guardar.
- **Solo los administradores** cargan partidas, como al armar.
- No hace falta cambiar la base: `Match` ya tiene todo lo necesario.

## Lo mismo en todas las opciones
- **Armar**, igual que hoy: primero quiénes juegan, después a qué y cómo. Sin "¿Quién arranca?", sin orden de la mesa ni colores, sin turno ni reloj.
- **Las posiciones**, igual que finalizar: tocar en orden, arrastrar desde las rayitas, "Empate" en la fila y los puntos de victoria opcionales. El botón dorado dice **"Guardar partida"** y lleva al detalle.
- **Los jugadores que están en una partida en curso se pueden elegir:** la regla "nadie en dos partidas a la vez" es para las que se están jugando, y esta ya se jugó.
- Los modos son los mismos que al armar (hoy, el 22, todos competitivos).

## Las opciones
### 1 · Dónde se empieza
- **A · Un botón chico debajo de "Nueva partida"** (la que recomienda Claude): en Partidas, debajo del botón dorado, uno de texto gris: "Cargar una partida ya jugada". No le hace competencia a "Nueva partida", que es lo que se usa en la juntada. También aparece con la pestaña vacía.
- **B · Al final de armar:** "Nueva partida" como siempre y, abajo de "Guardar sin comenzar", un tercer botón "Ya la jugamos: cargar el resultado". Un solo camino, pero armar queda con tres botones y el nuevo no se ve hasta haber elegido todo.
- **C · "Nueva partida" pregunta:** abre una hoja con "La vamos a jugar ahora" y "Ya la jugamos". Queda claro, pero le suma un toque a cada partida de la juntada.

### 2 · La fecha
- **A · Arriba de armar, con atajos** (la recomendada): "¿Cuándo la jugaron?" arriba de todo, con "Hoy", "Ayer" y un tercer botón que abre el calendario del celular (al elegir, muestra el día, como "Sáb 19"). Viene marcado "Hoy". El botón dorado dice "Seguir: cargar posiciones".
- **B · En la pantalla de las posiciones:** armar queda igual y la fecha va arriba de las posiciones, en un campo que abre el calendario. Son dos toques más para "hoy" y la fecha queda lejos del resto de los datos.

### 3 · Las posiciones
Una sola: la pantalla de finalizar con el título "Resultado · Catan", la fecha y el modo arriba, y "Guardar partida".

### 4 · En el historial y el detalle
- **A · Con la marca "Cargada después"** (la recomendada): en la tarjeta, en lugar de la hora y la duración, una etiqueta chica "Cargada después". En el detalle, en lugar de "Duración" y "Horario", dice "Cargada después por Santi, sin duración".
- **B · Sin marca:** la tarjeta solo pierde la hora y la duración, y el detalle muestra la duración en "–".

## Las dudas (resueltas el 2026-12-16)
- (Resuelto. **¿Dónde está el botón?** Propuesta: la A, un botón chico de texto debajo de "Nueva partida", en Partidas. ¿Lo querés también en el inicio, o solo en Partidas?)
- (Resuelto. **¿La hora importa?** Propuesta: no. Se elige solo el día y en el historial va al final de ese día, debajo de las que se jugaron en vivo. Si se juegan dos partidas en papel el mismo día, quedan en el orden en que se cargaron.)
- (Resuelto. **¿Cómo se elige la fecha?** Propuesta: la A, "Hoy", "Ayer" y el calendario del celular, con "Hoy" marcado.)
- (Resuelto. **¿Se distingue en el historial?** Propuesta: la A, con la etiqueta "Cargada después".)
- (Resuelto. **¿Hay un límite hacia atrás?** Por ejemplo, cargar una partida de 2019. Propuesta: no, cualquier día que ya pasó. Así se pueden cargar las de antes de tener la app, si el grupo las tiene anotadas.)
- (Resuelto. **¿Una del futuro?** El backlog dice que no: el calendario no deja elegir los días que no pasaron y el servidor lo vuelve a chequear. Lo dejo así salvo que digas otra cosa.)

## Fuera de estos bocetos
- Corregir una partida mal cargada (HU-21) y borrarla (HU-22).
- Cargar la hora o la duración de una partida ya jugada.
- Cargar varias partidas de una vez (por ejemplo, una planilla).
