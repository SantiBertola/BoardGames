# Bocetos · Sprint 3: el perfil de un jugador (HU-28)

> Estado: **elegido por Santi** el 2026-12-19 (ver al final). Siguen `docs/identidad-visual.md`: azul pizarra y dorado, Fraunces y Figtree, sin emojis y botones de 48 px.

**Ver los bocetos:** abrir [`sprint-03-perfil.html`](sprint-03-perfil.html) en el navegador. El ejemplo es Santi, con nombres y partidas de prueba.

HU-28 · Perfil de un jugador (3 pts): "quiero ver el perfil de cada jugador para conocer sus números". Va última en "Lo que se suma hasta el lunes 21", si sobra tiempo. La opción B de ordenar en el mosaico quedó para después del 22 (decidido por Santi el 2026-12-19). No lleva migración: se calcula con las partidas que ya están.

## Lo mismo en las tres
- **Los números:** partidas jugadas, victorias, % de victorias y puntos de tabla, contados como en la Tabla (las cooperativas no suman). Arriba, su lugar en la tabla ("1.º en la tabla").
- **Juego favorito:** el que más jugó. Si dos empatan, el que jugó último, y se aclara ("empatado con Splendor").
- **Mejor juego:** donde más puntos de tabla suma por partida, contando solo los juegos con 3 partidas o más (lo dice la HU). Si no hay ninguno: "Todavía no · Cuenta desde 3 partidas del mismo juego."
- **Cómo se llega:** tocando un nombre en la Tabla, en una fila (con una flechita gris) o en el podio. Con un juego elegido en la Tabla, el perfil igual muestra todos sus juegos.
- Un jugador sin partidas no tiene perfil para mirar: en la Tabla está en "Todavía no jugaron", que no se toca.

## 1 · Cómo se ve el perfil
- **A · Números grandes y dos tarjetas** (la que recomienda Claude): una pantalla propia con "‹ Tabla" para volver; cuatro números grandes y dos tarjetas, el favorito y el mejor juego (en dorado). Se lee de un vistazo y entra todo sin bajar.
- **B · Una tabla por juego:** también una pantalla propia; los cuatro números en una línea y abajo una fila por juego (partidas, victorias, puntos y puntos por partida), con las etiquetas "Favorito" y "Mejor". Muestra por qué es el mejor, pero son más números.
- **C · Una hoja sobre la Tabla:** sin salir de la Tabla, una hoja desde abajo con los números y los dos juegos. Rápida para ir mirando a uno y a otro, pero no deja lugar para sumar cosas después.

**Por qué A:** es lo que pide la HU, sin más números que leer, y como es una pantalla propia, después del 22 se le pueden sumar cosas (sus últimas partidas, contra quién gana más) sin rehacerla.

## Lo que eligió Santi
- **2026-12-19: la A**, números grandes y dos tarjetas, en una pantalla propia.
- **También desde Grupo** (no estaba en el boceto, pedido por Santi). Lo resolvió Claude así: un miembro toca la fila entera (con la flechita); un administrador, en la hoja de cada integrante con cuenta, tiene "Ver su perfil" (o "Ver tu perfil") arriba del botón del rol; en un invitado, el nombre abre el perfil y "Editar" sigue al lado. Son dos direcciones, `tabla/<jugador>` e `integrantes/<jugador>`, para que la barra de abajo marque de dónde venís y "‹ Tabla" o "‹ Grupo" lleve ahí.
- **Decidido por Claude, fuera del boceto:** desde Grupo se puede abrir el perfil de alguien sin partidas: dice "Todavía no jugó ninguna partida" y no muestra números ni juegos. El círculo de un invitado va en gris claro, como en Grupo.
- **El menú de tu inicial** (pedido de Santi ese día: que el círculo de arriba a la derecha abra opciones con tus estadísticas y más cosas): bocetos aparte, en `sprint-03-menu-cuenta.*`; Santi eligió la C (la pantalla "Vos").
