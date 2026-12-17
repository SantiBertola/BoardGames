# Bocetos · Cargando y porcentaje de victorias (Sprint 3)

Salieron de la prueba como usuario del 2026-12-17 (`docs/sprints/sprint-03-prueba-de-usuario.md`). Santi pidió las dos cosas ese día. Para verlos: abrir `sprint-03-cargando-y-porcentaje.html` en el navegador.

## 1 · Mientras carga una pestaña
Hoy, al tocar Inicio, Partidas o Tabla, la pantalla queda en blanco entre 0,6 y 0,9 s (más con un 4G flojo), porque esas pantallas no muestran nada mientras llegan los datos (`Suspense` sin nada).

- **A · Esqueleto (recomendada):** bloques grises con la forma de la pantalla que viene, que laten suave. Se nota enseguida que tocaste, y cuando llega no salta nada de lugar.
- **B · Circulito que gira:** simple, pero la pantalla se ve vacía y todo aparece de golpe.
- **C · Barra dorada arriba:** se queda la pantalla anterior, más clara, con una barrita que avanza. Puede confundir, porque se ve lo que tocaste antes.

## 2 · Porcentaje de victorias en la Tabla
El porcentaje es ganadas ÷ jugadas. Ganar es terminar 1.º, también empatado, como hoy, y las cooperativas no cuentan.

- **A · Columna "%" (recomendada):** una columna entre G y Pts, y en el podio debajo de los puntos. Se sigue ordenando por puntos: solo se agrega el dato.
- **B · Elegir cómo ordenar:** "Por puntos" o "Por % de victorias". Por porcentaje, el que ganó 2 de 2 pasa al que ganó 1 de 5. Con una sola partida ganada se queda con el 100 %, y el filtro por juego (HU-25) va en el mismo lugar.
- **C · "Ganó 2 de 3 · 67 %" debajo del nombre:** se sacan las columnas PJ y G. Se lee como una frase y deja más lugar a los nombres largos.

## Lo que eligió Santi (2026-12-17)
- **Cargando: A, el esqueleto.** En Inicio, Partidas y Tabla (`src/app/grupos/[id]/skeletons.tsx`).
- **Porcentaje: la pantalla de la A, pero tocando "%" se ordena por porcentaje** (una mezcla de A y B, sin el selector de arriba). Santi preguntó si el selector estaba de más; Claude opinó que sí: tocar el encabezado de la columna es el gesto de cualquier tabla, no suma nada a la pantalla y deja libre el lugar del filtro por juego (HU-25). Así quedó:
  - El encabezado que ordena lleva una flechita; el otro va subrayado con puntitos, para que se note que se toca. Al pie: "Tocá % o Pts para ordenar".
  - Por porcentaje se reordena también el podio. Con el mismo porcentaje va primero el que ganó más (2 de 2 antes que 1 de 1); si también empatan, por puntos.
  - El orden queda en la dirección (`?orden=porcentaje`).
- **Tabla completa debajo del podio** (pedido por Santi el 2026-12-17, al probarla: "me pierde un poco solo los podios"; no estaba en ningún boceto): la tabla arranca en el 1.º, no en el 4.º, así todos tienen los mismos datos (PJ, G, %, Pts) y siempre hay dónde tocar para ordenar, también con 3 jugadores o menos. Los tres primeros aparecen dos veces: el podio es el festejo y la tabla, el detalle.
