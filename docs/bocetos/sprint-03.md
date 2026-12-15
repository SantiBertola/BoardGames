# Bocetos · Sprint 3: partidas

> Estado: **elegidos por Santi el 2026-12-15**, con cambios a cada opción; falta que apruebe la versión final (la sección "Lo que eligió Santi" del HTML). Siguen `docs/identidad-visual.md`: azul pizarra y dorado, Fraunces y Figtree, sin emojis y botones de 48 px.

**Ver los bocetos:** abrir [`sprint-03.html`](sprint-03.html) en el navegador. El ejemplo es una partida de Catan de la juntada del martes 22, con nombres de prueba.

## Pantallas

| # | Pantalla | Ruta | Historias | Opciones |
|---|---|---|---|---|
| 1 | Armar una partida | `/grupos/[id]/partidas/nueva` | HU-13 | A · todo en una pantalla, B · en pasos, C · primero los jugadores |
| 2 | La partida en curso | `/grupos/[id]/partidas/[matchId]` | HU-14, HU-18 | A · la tarjeta y el reloj, B · la mesa |
| 3 | Finalizar: cargar las posiciones | `/grupos/[id]/partidas/[matchId]/finalizar` | HU-15 | A · tocar en orden, B · arrastrar, C · elegir el número |
| 4a | El historial | `/grupos/[id]/partidas` | HU-23 | A · tarjetas, B · por día |
| 4b | El detalle de una partida | `/grupos/[id]/partidas/[matchId]` | HU-23 | A · la tabla del resultado, B · con podio |

Las rutas son orientativas: se confirman al programar cada historia. La partida en curso y el detalle de una finalizada son la misma página, que cambia según el estado.

## Lo que ya está decidido
- **"Nueva partida"** está en el inicio del grupo (bocetos del Sprint 2) y arriba de todo en la pestaña Partidas.
- **La partida en curso** se ve en el inicio del grupo como la tarjeta azul con el punto dorado (bocetos del Sprint 2). Si hay dos, van una debajo de la otra.
- **Un jugador que ya está en otra partida en curso** aparece apagado, con el aviso "Lu ya está jugando Harmonies. Finalizala o cancelala antes" (HU-13).
- **El modo** se elige con la misma píldora del filtro de Juegos, con la categoría del juego marcada. Por equipos se puede elegir, pero el reparto en equipos llega con la HU-35.
- **Los puntos de tabla se ven antes de confirmar**, para que nadie se sorprenda con el empate (4, 2, 2 y 1 en el ejemplo).
- **Cancelar siempre pide confirmación.**

## Lo que eligió Santi (2026-12-15)
Está arriba de todo en el HTML, en "Lo que eligió Santi". Las opciones que se mostraron quedan abajo, como registro.

1. **Armar: C (primero los jugadores).** Al elegir a los jugadores, los juegos que no admiten esa cantidad se apagan.
   - **"Comenzar" lleva a "¿Quién arranca?"** (pedido de Santi): se toca al que arranca, el resto se acomoda arrastrando en el orden en que juegan, y una mesa chica muestra cómo quedan sentados. "Sortear quién arranca" lo elige al azar. Recién ahí, "Empezar a jugar" arranca el reloj.
   - "Guardar sin comenzar" deja la partida armada (en preparación) y no pregunta el orden: se pregunta cuando se comienza (HU-14).
   - El orden se puede cambiar después, desde los tres puntos de la partida en curso.
   - **El color de cada uno, opcional** (pedido de Santi): tocando el círculo de un jugador se elige entre ocho colores de fichas (rojo, azul, blanco, naranja, verde, amarillo, negro y violeta). Un color que ya eligió otro se apaga. En la mesa, cada uno lleva un anillo de su color.
   - (❓ Elegir la ficha, como en el Monopoly, queda para más adelante: cada juego tiene las suyas y no las trae BGG. ¿De acuerdo?)
2. **En curso: B (la mesa), con el reloj más grande.** El reloj va arriba, grande, y los jugadores alrededor del juego en el orden de la mesa, con el que arrancó en dorado. "Cancelar partida" va en el menú de los tres puntos y pide confirmación en una hoja que sube desde abajo.
   - Santi la eligió pensando en lo que viene: marcar quién está conectado a la partida y cargar los dados que salieron (ideas del documento de alcance, "Futuro"). Esta pantalla es donde van a ir.
3. **Finalizar: A (tocar en orden), y además se puede arrastrar.** Se toca a los jugadores en el orden en que terminaron; ya cargados, cada fila se arrastra desde las rayitas para corregir un toque sin querer. El empate se marca o se quita en la fila ("Empate con Tomi"). Los puntos de tabla aparecen cuando están todos.
4. **Los puntos de victoria se ven siempre:** un casillero en cada fila, opcional.
5. **Partidas, la primera vez:** en lugar del "Muy pronto" de hoy, "Todavía no jugaron ninguna partida" y el botón "Nueva partida", sin más texto. Si hay una partida en curso pero ninguna terminada, arriba va su tarjeta azul.
6. **Historial: A (tarjetas), agrupadas por día.** Cada fecha con partidas es un encabezado que se abre y se cierra; la más nueva viene abierta. Dentro de cada día, las tarjetas muestran la hora.
7. **Detalle: B (con podio), con más datos.** Arriba la foto del juego, la fecha y el modo; después el podio, la duración y el horario; abajo el resultado completo con los puntos de victoria y de tabla.
   - (❓ Santi pidió ver un podio más moderno. Descartó las tarjetas y el ganador destacado. Falta elegir entre tres: 1, los escalones de antes; 4, escalones redondeados con cada uno parado arriba con su inicial, y el ganador en dorado con corona; 5, medallas con cinta, de oro para el ganador y de plata para el resto.)

En las opciones originales, Claude había recomendado A, A, A, B y B.

## El orden de la mesa en el modelo
Saber quién arranca y en qué orden se juega es un dato nuevo: cada participación guarda su **lugar en la mesa** (1 es el que arranca) y su **color**, opcional. Se suma a la HU-14 (comenzar), que ahora pregunta el orden antes de arrancar. Sirve también para lo que viene: marcar quién está conectado y cargar los dados de cada turno.

## Cargar una partida ya jugada
Es la **HU-20** (3 pts), que estaba afuera del sprint. Se arma igual que una partida nueva, con un campo de fecha, y se pasa directo a cargar las posiciones: sin horario, sin duración y sin orden de la mesa. Reusa las pantallas de armar y finalizar, por eso se boceta cuando entre.

## Fuera de estos bocetos
- Repartir en equipos (HU-35) y finalizar por equipos o cooperativos (HU-16 y HU-17): después de la juntada.
- Corregir y borrar una partida (HU-21 y HU-22).
- La tabla de posiciones (HU-24): si sobra tiempo, se boceta aparte.
