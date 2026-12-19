# Bocetos · Sprint 3: la tabla por juego (HU-25)

> Estado: **elegido por Santi** el 2026-12-19 (ver al final). Siguen `docs/identidad-visual.md`: azul pizarra y dorado, Fraunces y Figtree, sin emojis y botones de 48 px.

**Ver los bocetos:** abrir [`sprint-03-tabla-por-juego.html`](sprint-03-tabla-por-juego.html) en el navegador. El ejemplo es el grupo después de la juntada del 22, con nombres de prueba.

HU-25 · Tabla de posiciones por juego (2 pts): "quiero filtrar la tabla por juego para saber quién es el mejor en Catan". Va después de los turnos opcionales en "Lo que se suma hasta el lunes 21". Hoy la Tabla ya muestra los juegos en píldoras apagadas, como lugar reservado (decidido por Santi el 2026-12-16). No lleva migración: los datos están, es filtrar.

## 1 · Cómo se elige el juego
- **A · Las píldoras de hoy, prendidas** (la que recomienda Claude): lo que ya se ve en la Tabla, ahora andando. Un toque y cambia; si hay muchos juegos, la fila se desliza. Nada se mueve de lugar.
- **B · Un selector con una hoja:** un botón "Todos los juegos" que abre una hoja con la lista, la caja de cada juego y cuántas partidas tiene. Ordena mejor con 15 o 20 juegos, pero son dos toques.
- **C · Píldoras con la caja del juego:** como la A, con la foto chiquita de la caja de BGG adelante del nombre. Se reconoce el juego de un vistazo, pero entran menos píldoras sin deslizar.

**Por qué A:** hoy el grupo juega pocos juegos, la fila ya está dibujada y es un solo toque. Si un día son 20, se puede pasar a la B sin tocar el resto.

## 2 · Con un juego elegido (igual en las tres)
- El podio, la tabla, el % y los puntos se calculan solo con las partidas de ese juego. El orden por % o por puntos sigue andando.
- Debajo del filtro, una línea: "Catan · cuentan 5 partidas".
- Los que nunca jugaron ese juego no tienen fila: van al pie, "No jugaron Catan: Lu y Caro."
- Si solo dos jugaron ese juego, el podio muestra dos escalones.
- "Todos los juegos" vuelve a la tabla general.

## Lo que ya está decidido
- Solo aparecen los juegos con alguna partida que cuenta (competitivas y, cuando existan, por equipos), el más jugado primero, como hoy. Las cooperativas no tienen tabla (eso es la HU-26).
- El juego elegido queda en la dirección (`?juego=<id>`), así sigue elegido al ordenar por % y al volver a la pestaña.
- No se recuerda el último juego elegido: al entrar a la Tabla desde la barra de abajo se ve la general.

## Lo que eligió Santi
- **2026-12-19: la B**, el botón "Todos los juegos" que abre la hoja "Ver la tabla de", con la caja de cada juego y cuántas partidas tiene. Se sacan las píldoras de arriba.
- Con un juego elegido, como en "Con la B": el botón dice el juego, con su caja; debajo, "Catan · cuentan 5 partidas".
- **Siempre arranca en "Todos los juegos"**: no se recuerda el último elegido.
- **Los que no jugaron ese juego:** Santi le pidió opinión a Claude, que eligió dejarlos en la línea al pie ("No jugaron Catan: Lu y Caro."). Por qué: así se ve que la tabla es de pocos y no parece que falta alguien, y es lo mismo que "Todavía no jugaron" en la general. La otra opción era no mostrarlos; se cambia sacando esa línea.
