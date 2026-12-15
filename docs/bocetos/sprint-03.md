# Bocetos · Sprint 3: partidas

> Estado: **para elegir.** Santi elige una opción por pantalla, a más tardar el miércoles 16. Siguen `docs/identidad-visual.md`: azul pizarra y dorado, Fraunces y Figtree, sin emojis y botones de 48 px.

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

## Recomendación de Claude
Para que Santi decida; no son decisiones tomadas.
- **Armar: A (todo en una pantalla).** En la juntada se arma con el celular en la mano y todos esperando: tres toques y a jugar. La B es más clara, pero son tres pantallas cada vez. La C es la más natural, pero los juegos se mueven cada vez que cambiás un jugador.
- **En curso: A (la tarjeta y el reloj).** Es la que sigue el inicio del grupo y deja "Finalizar" a la vista. La B es más linda, pero no se sabe dónde se sienta cada uno (habría que preguntarlo), así que la mesa sería de mentira.
- **Finalizar: A (tocar en orden).** Es la más rápida y la que menos se equivoca con el celular en una mano. La B (arrastrar) es la que más falla en un celular, y la C es clara pero tiene muchos botones chiquitos.
- **Historial: B (por día).** Las partidas se juegan por juntadas, y así se ve qué se jugó cada noche.
- **Detalle: B (con podio).** Es lo que se va a mostrar en la mesa al terminar; el podio lo hace más de festejo.

## Preguntas
- (❓ ¿"Comenzar" arma y comienza la partida en un solo paso? En la juntada casi siempre se arma y se empieza a jugar enseguida. "Guardar sin comenzar" queda como segunda opción, para dejarla lista antes de que lleguen todos.)
- (❓ ¿El puntaje del juego, como los puntos de victoria de Catan, va siempre a la vista al finalizar, como en las opciones B y C, o escondido detrás de "Anotar puntos de victoria", como en la A? Es opcional y no cambia la tabla.)

## Fuera de estos bocetos
- Repartir en equipos (HU-35) y finalizar por equipos o cooperativos (HU-16 y HU-17): después de la juntada.
- Corregir y borrar una partida (HU-21 y HU-22).
- La tabla de posiciones (HU-24): si sobra tiempo, se boceta aparte.
