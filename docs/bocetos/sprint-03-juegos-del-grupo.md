# Bocetos · Sprint 3: los juegos del grupo, ordenar y sacar (HU-34)

> Estado: **elegido por Santi** el 2026-12-19 (ver al final). Siguen `docs/identidad-visual.md`: azul pizarra y dorado, Fraunces y Figtree, sin emojis y botones de 48 px.

**Ver los bocetos:** abrir [`sprint-03-juegos-del-grupo.html`](sprint-03-juegos-del-grupo.html) en el navegador.

Pedido de Santi el 2026-12-19: ordenar los juegos arrastrándolos, para que cada grupo tenga su lista a su gusto, y sacar los que no juegan, sin borrarlos de lo que se trajo de BGG. Es la HU-34 (3 pts, #73) más ordenar. Santi la había dejado para después del 22 porque su migración mueve datos reales; el 2026-12-19 pidió intentarla para el lunes 21.

## Cómo funciona por debajo
- Una tabla nueva dice qué juegos tiene cada grupo y en qué lugar. "Sacar del grupo" borra solo esa fila: el juego sigue en el catálogo de CasiGano, las partidas jugadas no cambian y, si lo buscan, aparece con "Ya está en CasiGano" y vuelve con un toque.
- La migración crea la tabla y copia los juegos de hoy al grupo de Santi (y cada uno al grupo que lo agregó, si se sabe). No borra nada.
- Cada grupo ve solo sus juegos. Al buscar aparecen los demás del catálogo y los de BGG, como hoy.
- El orden vale para todo el grupo y es el mismo en "Nueva partida".

## 1 · Cómo se ordenan (la pregunta)
- **A · "Ordenar" pasa a una lista con rayitas** (la que recomienda Claude): se arrastra desde las rayitas, como en "¿Quién arranca?", que ya anda bien en el celu, y "Listo" guarda. El mosaico queda en ese orden.
- **B · Mantener apretado y arrastrar en el mosaico:** como los íconos del celular, todas las cajas tiemblan. Se ve tal cual queda, pero con cajas de distinto tamaño es difícil saber dónde cae, y se mezcla con bajar la pantalla.
- **C · Una lista con flechas** para subir y bajar: lo más fácil de tocar, pero llevar uno del último al primero son varios toques.

## 2 · Dónde se saca un juego (se puede tener más de una)
- **1 · En la ficha del juego:** "Sacar del grupo" en rojo, con una hoja de confirmación que explica que no se pierde nada (es lo que dice la HU-34).
- **2 · En "Ordenar", con el − rojo** de cada fila: sin confirmación, y al tocar "Listo" aparece "Sacaste Codenames · Deshacer".

## Lo que eligió Santi
- **2026-12-19: ordenar con la A y con la B** (le gustaron las dos). Hasta el lunes 21 entra la **A** ("Ordenar" con la lista de rayitas), que reusa el arrastre de "¿Quién arranca?". La **B** (mantener apretado y arrastrar en el mosaico) necesita un arrastre nuevo, en dos columnas con cajas de distinto tamaño: Claude propuso hacerla después del 22, para no arriesgar la juntada.
- **2026-12-21: la B, hecha.** Santi corrió la línea de corte y pidió construirla. Eligió: se entra **manteniendo apretada una caja** y el botón "Ordenar" sigue llevando a la lista con rayitas (quedan las dos formas); arriba, **"Cancelar" y "Listo"** (guarda todo junto, como la lista); y **el − en la esquina de cada caja**, sin confirmación, con "Sacaste … · Deshacer" al tocar "Listo". Decidido por Claude, sin boceto: solo se ordena viendo todos los juegos (con una búsqueda o un filtro, mantener apretado no hace nada) y, mientras tiembla, el filtro queda apagado en su lugar para que el mosaico no salte. Con "reducir movimiento" en el celular, las cajas no tiemblan.
- **Sacar un juego: las dos**, en la ficha (con confirmación) y con el − de "Ordenar" (con "Deshacer").
- **La sección se llama "Del grupo"**: Santi le pidió opinión a Claude. Por qué: con la lista por grupo, "En CasiGano" pasa a ser lo que aparece al buscar ("Ya está en CasiGano"), y llamar igual a las dos cosas confunde.
- **Un juego recién agregado va al principio**: lo propuso Santi y Claude coincidió, porque si lo agregaron es que lo van a jugar, y así queda primero también en "Nueva partida".
