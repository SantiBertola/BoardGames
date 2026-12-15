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

1. **Armar: C (primero los jugadores).** Al elegir a los jugadores, los juegos que no admiten esa cantidad se apagan. **El orden en que se tocan los jugadores es el orden en que están sentados**, y cada uno muestra su número de lugar: así la mesa de la partida en curso es la de verdad.
2. **En curso: B (la mesa), con el reloj más grande.** El reloj va arriba, grande, y los jugadores alrededor del juego en el orden en que se sentaron. "Cancelar partida" va en el menú de los tres puntos y pide confirmación en una hoja que sube desde abajo.
   - Santi la eligió pensando en lo que viene: marcar quién está conectado a la partida y cargar los dados que salieron (ideas del documento de alcance, "Futuro"). Esta pantalla es donde van a ir.
3. **Finalizar: A (tocar en orden), y además se puede arrastrar.** Se toca a los jugadores en el orden en que terminaron; ya cargados, cada fila se arrastra desde las rayitas para corregir un toque sin querer. El empate se marca o se quita en la fila ("Empate con Tomi"). Los puntos de tabla aparecen cuando están todos.
4. **Los puntos de victoria se ven siempre:** un casillero en cada fila, opcional.
5. **Historial: A (tarjetas), agrupadas por día.** Cada fecha con partidas es un encabezado que se abre y se cierra; la más nueva viene abierta. Dentro de cada día, las tarjetas muestran la hora.
6. **Detalle: B (con podio), con más datos.** Arriba la foto del juego, la fecha y el modo; después el podio, la duración y el horario; abajo el resultado completo con los puntos de victoria y de tabla.

En las opciones originales, Claude había recomendado A, A, A, B y B.

## Pregunta
- (❓ ¿"Comenzar" arma y arranca la partida en un solo paso, con "Guardar sin comenzar" como segunda opción? Claude lo recomienda: en la juntada casi siempre se arma y se empieza enseguida, y así es un toque menos. "Guardar sin comenzar" sirve para dejar la partida lista mientras llegan todos, y después se comienza desde su pantalla (HU-14). Así está en el boceto.)

## Fuera de estos bocetos
- Repartir en equipos (HU-35) y finalizar por equipos o cooperativos (HU-16 y HU-17): después de la juntada.
- Corregir y borrar una partida (HU-21 y HU-22).
- La tabla de posiciones (HU-24): si sobra tiempo, se boceta aparte.
