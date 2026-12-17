# Bocetos · Borrar y recuperar una partida (HU-22)

Para el martes 22: si alguien confirma una partida con las posiciones mal, se borra y se vuelve a cargar con "Cargar una partida ya jugada". Borrar no la hace desaparecer: deja de contar para la tabla y el historial, y se puede recuperar. Solo los administradores, como cancelar. Para verlos: abrir `sprint-03-borrar-partida.html` en el navegador.

## 1 · Dónde se borra
- **A · Tres puntos, como en la partida en curso (recomendada):** los tres puntos del detalle abren la hoja con "Borrar partida" en rojo y, debajo, cómo corregirla. Al tocarlo, la misma hoja pregunta "¿Borrar la partida de Catan?", dice que se puede recuperar, y ofrece "Sí, borrar" y "No, dejarla".
- **B · Un botón al pie del detalle:** "Borrar partida" en texto rojo, debajo del resultado. Se encuentra sin buscar, pero queda siempre a la vista e invita a tocarlo sin querer.

## 2 · Después de borrar
Se vuelve a Partidas; la partida ya no está y la tabla se recalcula sola.
- **A · Aviso con "Deshacer" (recomendada):** abajo, unos segundos, "Borraste la partida de Catan · Deshacer".
- **B · Un aviso arriba, sin deshacer:** "Listo, la partida de Catan se borró." Para recuperarla, a "Partidas borradas".

## 3 · Dónde se recuperan
- **A · Al pie del historial (recomendada):** un link gris "Partidas borradas · 1" abajo de todo en Partidas, solo si hay alguna y solo para administradores. Abre la lista: juego, día, quién ganó, quién la borró y "Recuperar".
- **B · En Grupo:** una fila "Partidas borradas" en la sección Grupo. Queda más lejos de las partidas.

## Lo que eligió Santi
(❓ Falta que elija una opción en cada parte.)
