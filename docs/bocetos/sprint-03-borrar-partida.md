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
El 2026-12-18 eligió **A, A y A** (las recomendadas):
1. **Dónde se borra:** los tres puntos del detalle de una partida finalizada, con "Borrar partida" en rojo y debajo "¿Se cargó mal? Borrala y cargala de nuevo con "Cargar una partida ya jugada"". La confirmación va en la misma hoja: "¿Borrar la partida de Catan?", "Sí, borrar" y "No, dejarla".
2. **Después de borrar:** se vuelve a Partidas y abajo, unos segundos, "Borraste la partida de Catan · Deshacer".
3. **Dónde se recuperan:** "Partidas borradas · 1" en gris al pie de Partidas (solo si hay alguna y solo para administradores). La lista tiene el juego, "Jueves 17 · ganó Lu · borrada por Santi" y "Recuperar".

Detalles que no estaban en el boceto (decididos al construirla): solo se borran las partidas finalizadas (las que se están armando o jugando se cancelan); si la lista de borradas queda vacía, dice "No hay partidas borradas."; el día de cada borrada lleva el mes si no es de este mes, y el año si no es de este año; un miembro que entra a "Partidas borradas" por la dirección ve "no encontrado".
