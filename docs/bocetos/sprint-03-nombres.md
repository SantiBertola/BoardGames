# Bocetos · Sprint 3: nombres largos

> Estado: **aprobados por Santi el 2026-12-17.** Siguen `docs/identidad-visual.md`.

**Ver los bocetos:** abrir [`sprint-03-nombres.html`](sprint-03-nombres.html) en el navegador. El ejemplo: una partida de Catan con Maximiliano, Santi Bertola, Tomi y Lu.

## De dónde sale
En la recorrida del ensayo (2026-12-16) se vio que los nombres largos se cortan con "…" en dos lugares. Santi pidió el 2026-12-17 verlo con opciones. Con los nombres del grupo de hoy (Santi, Tomi, Lu) no pasa, así que **no es urgente para el 22**: si no se elige antes del lunes 21, queda como está.

## Las opciones
### 1 · La mesa (partida en curso y "¿Quién arranca?")
- **A · Como hoy:** un renglón de 64 px, se corta con "…".
- **B · Hasta dos renglones** (la que recomienda Claude): el nombre baja a un segundo renglón si no entra, en 80 px. La mesa no cambia de tamaño y casi siempre se lee entero.
- **C · Un renglón más ancho:** 96 px. Entran más letras, pero con 5 o 6 jugadores los nombres vecinos se pueden tocar.

### 2 · La fila de finalizar, con el botón "Empate"
- **A · Como hoy:** el botón dice "Empate" y el nombre se corta.
- **B · El botón solo con el ícono "=":** el nombre gana unos 50 px, pero el "=" solo no dice qué hace.
- **C · "Empató con el de arriba" debajo del nombre** (la que recomienda Claude): el nombre tiene todo el ancho y el texto dice exactamente qué hace. Las filas quedan un poco más altas.

## Lo que eligió Santi
1. **La mesa: B**, hasta dos renglones en 80 px. El de abajo (con 2, 4 o 6 jugadores) deja lugar para los dos renglones si su nombre no entra en uno.
2. **La fila de finalizar: C**, pero el texto dice **"Empató con" y el nombre del que quedó arriba** ("Empató con Lu"), no "Empató con el de arriba" (pedido de Santi al elegir). Cuando ya empató, se ve como antes: "Empate con Lu" arriba de la fila, con "Quitar".
   - **Cambiado el 2026-12-21 (pedido de Santi):** "Empató con Lu" se leía como algo que ya había pasado y no como un botón. Santi eligió, de tres opciones que le dio Claude, la **C: un "=" redondo sobre la línea entre las dos filas**, alineado con los números de posición: apagado es blanco con borde, empatado es dorado, y se toca otra vez para quitarlo. Se fueron el texto "Empató con…" y la franja "Empate con Lu · Quitar". Las otras opciones eran A (una pastillita "= Empate" en la fila) y B ("¿Empató con Lu?" con borde de botón).
