# Bocetos · Sprint 2

> Estado: **aprobados** por Santi el 2026-12-14. Siguen `docs/identidad-visual.md`: azul pizarra y dorado, Fraunces y Figtree, sin emojis y botones de 48 px.

**Ver los bocetos:** abrir [`sprint-02.html`](sprint-02.html) en el navegador.

## Pantallas

| # | Pantalla | Ruta | Historias | Cuándo |
|---|---|---|---|---|
| 1a | Qué pasa al abrir la app | `/` | HU-30 | Este sprint |
| 1b | Sin grupo todavía | `/` (con sesión y sin grupos) | HU-04 | Este sprint (se le suma la barra de arriba) |
| 2a | Inicio del grupo con partidas | `/grupos/[id]` | HU-13 en adelante | Futuro |
| 2b | Inicio del grupo sin partidas | `/grupos/[id]` | HU-30 | Este sprint |
| 2c | Grupo: jugadores y ajustes | `/grupos/[id]/integrantes` | HU-08, HU-32, HU-33 (y después HU-05, HU-07, HU-09) | Este sprint (se muda lo que hoy está en `/grupos/[id]`) |
| 2d | Editar un nombre ahí mismo | `/grupos/[id]/integrantes` | HU-32, HU-33 | Este sprint |
| 2e | Partidas y Tabla: "Muy pronto" | `/grupos/[id]/partidas` y `/grupos/[id]/tabla` | — | Este sprint |
| 3a | Hoja "Tus grupos" | se abre desde cualquier pantalla del grupo | HU-30 | Este sprint |
| 4a | Juegos, catálogo vacío | `/grupos/[id]/juegos` | HU-10 | Este sprint |
| 4b | Buscando un juego | `/grupos/[id]/juegos` | HU-10 | Este sprint |
| 4c | BGG no responde | `/grupos/[id]/juegos` | HU-10 | Este sprint |
| 5a | Tu cuenta | `/cuenta` | — | Este sprint (nombre, email y cerrar sesión) |

Las rutas son orientativas: se confirman al programar cada historia.

## Decisiones

1. **No hay un "inicio" general con la sesión iniciada: la app te lleva directo a tu grupo.** Al abrir `/`, si tenés grupos vas al último que usaste (criterio 2 de la HU-30); si ya no estás en ese grupo, al primero de tu lista. Casi siempre vas a usar un solo grupo, así que una pantalla intermedia con la lista sería un toque de más cada vez que abrís la app.
   - El último grupo se guarda cada vez que entrás a uno, venga de donde venga (un link, el selector o la barra de abajo).
   - **Se guarda en una cookie** (decidido por Santi el 2026-12-14): es lo más simple y no necesita migración. La contra: si cambiás de celular, la primera vez vas al primer grupo de tu lista.
   - **¿Y pensando en una app más grande?** No hace falta un home desde ahora: `/` es la única puerta de entrada y hoy solo decide a qué grupo mandarte. Si algún día hay algo que mostrar de todos tus grupos juntos (tus últimas partidas en cualquier grupo, tus estadísticas generales), `/` pasa a ser ese home y no se toca ninguna pantalla del grupo. Hacerlo ahora sería una pantalla vacía. Santi aprobó seguir así (2026-12-14).
2. **Dentro del grupo hay dos barras fijas.**
   - **Arriba:** el nombre del grupo con una flecha (tocándolo, cambiás de grupo) y tu inicial a la derecha (tu cuenta).
   - **Abajo:** cinco secciones, al alcance del pulgar: **Inicio, Partidas, Tabla, Juegos y Grupo.** Es lo que usan casi todas las apps de celular: siempre sabés dónde estás y llegás a todo con un toque.
   - **Partidas y Tabla se muestran desde ya, con un "Muy pronto"** (2e) hasta que se hagan sus historias (decidido por Santi el 2026-12-14). Así la barra no cambia de forma cuando lleguen, y el "Muy pronto" ofrece algo para hacer mientras tanto (agregar los juegos).
3. **El inicio del grupo es para jugar.** Cuando haya partidas (2a), de arriba hacia abajo:
   - **La partida en curso, si hay, bien llamativa** (pedido de Santi del 2026-12-14): una tarjeta azul pizarra con un punto dorado que late, "En curso", el juego, hace cuánto empezó, quiénes juegan y el botón dorado "Finalizar y cargar posiciones". Es lo primero que se ve, porque es lo que hay que hacer.
   - "Nueva partida": botón principal si no hay partida en curso; secundario (con borde) si la hay.
   - **La tabla corta:** los tres primeros en lista, con su posición y sus puntos. El primer puesto lleva el número sobre fondo dorado (regla del dorado). Reemplaza al podio del primer borrador.
   - Las últimas partidas.
   - **Puede haber más de una partida en curso, pero un jugador no puede estar en dos a la vez** (decidido por Santi el 2026-12-14). Así se cubre la juntada con dos mesas (4 juegan Catan y 4 juegan Azul) y no se puede cargar a alguien en una partida nueva mientras sigue en otra que quedó abierta. Si se intenta, la app avisa: "Tomi ya está jugando Catan. Finalizala o cancelala antes". Quedó en el modelo de dominio y en los criterios de la HU-13. Con dos partidas en curso, el inicio muestra las dos tarjetas, una debajo de la otra.
   - Hoy, sin partidas (2b), muestra qué hacer primero: agregar los juegos y sumar jugadores.
   - Desde el inicio, "Ver completa" lleva a la pestaña Tabla (HU-24) y cada una de las últimas partidas lleva a su detalle, `/grupos/[id]/partidas/[matchId]` (HU-23). Esas pantallas se bocetan con sus historias, en el Sprint 3 en adelante.
4. **"Grupo" junta lo que hoy está en la página del grupo:** jugadores, agregar invitados, editar invitados y cambiar el nombre del grupo. Ahí van a ir después invitar con un link (HU-05), administradores (HU-07) y sacar integrantes (HU-09).
   - **Los nombres se editan ahí mismo, sin ir a otra página** (2d, idea de Santi del 2026-12-14). Tocás "Editar" y la fila se convierte en el campo, con el nombre ya escrito y el teclado abierto. Enter guarda; "Cancelar" (o Escape) vuelve atrás sin cambios. Los errores, como un nombre repetido, aparecen debajo del campo. Sirve para el nombre del grupo (HU-32) y de los invitados (HU-33): las páginas `/grupos/[id]/editar` y `/grupos/[id]/jugadores/[playerId]/editar` desaparecen.
5. **Cambiar de grupo es una hoja que sube desde abajo (HU-30).** Muestra tus grupos con tu rol, marca en el que estás (fondo celeste y tilde) y tiene "Crear otro grupo".
   - **Cambios al probarla (Santi, 2026-12-14):** el nombre del grupo se edita desde esta hoja (la fila del grupo actual tiene "Editar" si sos administrador) y no en la pestaña Grupo; el grupo actual queda marcado solo con el fondo celeste, sin el tilde, para que no compita con "Editar".
   - Al elegir otro grupo vas a la **misma sección** del otro grupo: si estabas mirando la Tabla, ves la Tabla del otro.
   - Con un solo grupo, la flecha también aparece: desde la hoja se crea otro.
   - Más adelante, "Unirme con un link" (HU-05/06) va debajo de "Crear otro grupo".
6. **La cuenta es de la persona, no del grupo.** Se abre tocando tu inicial y no tiene la barra de abajo. Este sprint tiene tu nombre, tu email y "Cerrar sesión", que hoy está suelto en la pantalla de inicio. Lo demás aparece con cada historia: el aviso de verificar el email (HU-31), cambiar la contraseña (HU-03) y cambiar el nombre.
7. **Juegos (HU-10): un solo buscador.** Escribís el nombre y aparecen dos grupos de resultados: primero **"En CasiGano"** (los que ya están en el catálogo) y debajo **"En BoardGameGeek"**, con un botón "Agregar" en cada uno. Así no hay que decidir dónde buscar.
   - El catálogo arranca vacío y es compartido entre todos los grupos (ver `docs/sprints/sprint-02.md`). Vacío, muestra "Todavía no hay juegos" y una invitación a buscar el primero.
   - Si BGG no responde, un **aviso discreto** de una línea, en gris y sin caja roja, con "Reintentar"; los juegos de CasiGano siguen apareciendo. Hace falta avisar: si no, parece que el juego no existe en BGG y alguien podría cargarlo mal o abandonar. Pero no es un error tuyo, así que no tiene por qué alarmar.
   - "Powered by BGG" queda visible en la pestaña Juegos (condición de uso de la API).
   - **La pestaña Juegos muestra todo el catálogo** mientras sea chico (decidido por Santi el 2026-12-14). Cuando haya partidas, primero "Los que más juegan" y abajo el buscador, igual que al armar una partida en la HU-13.

## Qué cambia en lo que ya está hecho
- `/` con sesión deja de mostrar "Tus grupos": te lleva a tu grupo. La lista de grupos pasa a la hoja de cambiar de grupo.
- `/grupos/[id]` pasa a ser el inicio del grupo. Los jugadores se mudan a `/grupos/[id]/integrantes`.
- "Cerrar sesión" pasa a `/cuenta`.
- Cambiar el nombre del grupo o de un invitado deja de tener página propia: se edita en la lista (2d).
- La flecha de "volver" de la barra de arriba solo queda en las pantallas de un paso: crear grupo y la cuenta.

## Fuera de estos bocetos
- Las pantallas de Partidas y Tabla: se bocetan con sus historias (Sprint 3 en adelante).
- La ficha de un juego (HU-11): se hizo directo en código, sin boceto, y Santi la aprobó al probarla.
- Modo oscuro y la versión de computadora: por ahora, la misma columna centrada que en el celular.

## Juegos: fotos y filtro (2026-12-14)
Bocetos en `docs/bocetos/sprint-02-juegos.html`, con los juegos reales del catálogo. Salieron al probar la HU-11 y la HU-12: las fotos de la grilla se veían raras y el filtro, muy simple.

- **Fotos:** se eligió el **mosaico** (A): dos columnas, cada caja con su forma real, sin cortar ni rellenar. **Es a prueba:** Santi espera la opinión del grupo antes de dejarlo como definitivo. Las otras opciones eran la caja centrada sobre un fondo claro (B) y la caja apoyada en un estante (C).
- **Filtro por categoría:** se eligió la **píldora** (2): una barra redonda donde la opción elegida se agranda en azul, con su ícono dorado y su nombre, y las otras quedan solo con el ícono. Las otras opciones eran pestañas con subrayado dorado (1) y círculos tipo historias (3).
- **"Powered by BGG"** va siempre al fondo de Juegos, pegado a la barra de abajo, haya juegos o no.
