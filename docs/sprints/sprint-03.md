# Sprint 3

- **Fechas:** 2026-12-15 – 2026-12-22, de martes a martes. Es una excepción: el sprint cierra el día de la juntada de fin de año (decidido por Santi el 2026-12-15). El siguiente se arma en la retro.
- **Objetivo:** **el martes 22 guardamos en CasiGano las partidas de la juntada y las vemos en la app.**
- **Disponibilidad:** media-baja. Santi rinde el viernes 18, así que el jueves 17 y el viernes 18 hay poco tiempo. Hay más tiempo hoy, el miércoles 16 y el fin de semana.
- **Referencia de puntos:** 8 (decidida en la retro del Sprint 2). **Se comprometen 17** (15 en la planning, más 2 de la HU-14 al aprobar los bocetos) porque la juntada del 22 es la fecha que importa (decidido por Santi el 2026-12-15): las cinco historias son un mismo recorrido (armar, comenzar, finalizar y ver), con un solo módulo y un solo diseño, y en los Sprints 1 y 2 se hicieron 11 y 12 puntos en dos días.
- **Línea de corte:** el **lunes 21 a la noche** no se suma nada nuevo. Desde ahí, solo arreglos, para no estrenar código el día de la juntada. **Cambio del 2026-12-21:** Santi pidió seguir construyendo ese día (la pantalla "Vos" y ordenar en el mosaico) y hacer el ensayo general a la noche, con todo lo que entre.

## Primero: dos tareas sin puntos
Van antes que las historias.

### Base de datos aparte para desarrollo (rama de Neon)
Hoy `.env.local` apunta a la base de producción: correr la app en local, los E2E o una migración toca los datos reales. Neon permite crear una **rama** de la base: una copia de producción que se hace en segundos y que después cambia por su cuenta, como una rama de git.

- **Lo hace Santi** (Claude no maneja claves): en la consola de Neon, Branches → New branch, con el nombre `dev`, el padre `main` y los datos actuales. Después, en Connect con la rama `dev`, copia la dirección con pooling en `DATABASE_URL_POOLED` y la directa en `DATABASE_URL`, en `.env.local`. Las direcciones de producción salen de `.env.local`: quedan solo en Vercel.
- **Cómo se prueba:** reiniciar `npm run dev`, cambiarle el nombre a un grupo en local y ver que en https://casi-gano.vercel.app siga igual.
- **Cómo se migra producción** (decidido por Santi el 2026-12-15): **en el build de Vercel.** Un script `vercel-build` (Vercel lo usa en lugar de `build` si existe) corre `prisma migrate deploy` antes de `next build`, **solo cuando `VERCEL_ENV` es `production`**, así las previews nunca migran producción. La base se migra antes de que el código nuevo quede publicado, y nadie tiene que acordarse de hacerlo. Si la migración pasa y el build falla después, queda la base migrada con el código viejo: por eso sigue la regla de que cada migración sea compatible con el código que está en producción.
  - Se descartaron migrar a mano al mergear (es fácil olvidarse, la página falla unos minutos y hace falta la clave de producción en la compu de Santi) y una GitHub Action (corre en paralelo con el deploy de Vercel y hay que cargar la clave en GitHub).
  - Santi verifica en Vercel (Settings → Environment Variables) que `DATABASE_URL`, la conexión directa, esté cargada para Production.
- **Hecho el 2026-12-15:** Santi creó la rama `dev` y cambió `.env.local`. Claude comprobó, sin cambiar nada, que la app local se conecta a la rama `dev` (con las 5 migraciones y los datos copiados) y no a producción.
- **Terminada cuando:** `.env.local` apunta a `dev`, el `vercel-build` está en `main` y la primera migración de partidas llegó a producción sola.

### Bocetos de las partidas
Una sola tanda, con **dos o tres opciones** de cada pantalla (acuerdo de la retro del Sprint 2), para que Santi elija a más tardar el miércoles 16:
- **Armar una partida:** una sola pantalla o en pasos (juego, modo, jugadores), y dónde está "Nueva partida".
- **La partida en curso**, con "Finalizar" y "Cancelar".
- **Finalizar:** cómo se cargan las posiciones y los empates desde el celular (tocar en orden, arrastrar o elegir un número).
- **El historial y el detalle de una partida.**

Entregable: `docs/bocetos/sprint-03.html` (para ver en el celular) y `docs/bocetos/sprint-03.md` (decisiones). Recién con los bocetos elegidos se programan las pantallas.

## Historias

### Comprometidas
| Historia | Puntos | Issue | Estado |
|---|---|---|---|
| HU-13 · Armar una partida (sin repartir en equipos) | 5 | [#15](https://github.com/SantiBertola/BoardGames/issues/15) | Hecha (PR #81) |
| HU-14 · Comenzar una partida (quién arranca, orden y colores) | 3 | [#16](https://github.com/SantiBertola/BoardGames/issues/16) | Hecha (PR #81) |
| HU-15 · Finalizar una partida competitiva | 5 | [#17](https://github.com/SantiBertola/BoardGames/issues/17) | Hecha (PR #81) |
| HU-18 · Cancelar una partida | 1 | [#20](https://github.com/SantiBertola/BoardGames/issues/20) | Hecha (PR #81) |
| HU-23 · Ver el historial de partidas | 3 | [#25](https://github.com/SantiBertola/BoardGames/issues/25) | Hecha (PR #81) |
| **Total comprometido** | **17** | | **17 hechos** |

### Si sobra tiempo, en este orden
| Historia | Puntos | Issue | Estado |
|---|---|---|---|
| HU-24 · Tabla de posiciones general | 3 | [#26](https://github.com/SantiBertola/BoardGames/issues/26) | Hecha (PR #82) |
| HU-34 · Los juegos de mi grupo | 3 | [#73](https://github.com/SantiBertola/BoardGames/issues/73) | Después del 22 |
| HU-05 · Invitar amigos con un link | 3 | [#7](https://github.com/SantiBertola/BoardGames/issues/7) | Hecha (PR #83) |
| HU-06 · Unirme a un grupo y elegir mi jugador | 5 | [#8](https://github.com/SantiBertola/BoardGames/issues/8) | Hecha (PR #83) |
| HU-20 · Cargar una partida ya jugada | 3 | [#22](https://github.com/SantiBertola/BoardGames/issues/22) | Hecha (PR #84) |
| HU-07 · Gestionar administradores | 2 | [#9](https://github.com/SantiBertola/BoardGames/issues/9) | Hecha (PR #85) |

- **HU-34 después del 22** (decidido por Santi el 2026-12-15): hoy CasiGano lo usa un solo grupo, así que todos los juegos del catálogo son los suyos y armar una partida puede elegir de esa lista. Además, su migración mueve datos reales, y es lo último que conviene tocar antes de la juntada.
- **Las invitaciones** (HU-05 y HU-06) son para que los amigos vean las partidas desde sus celulares. Si no llegan, el 22 se ven en el celular de Santi y van primeras en el Sprint 4.
- **HU-20 al final** (decidido por Santi el 2026-12-15, al ver los bocetos): para cargar las partidas que ya jugaron, solo con la fecha y las posiciones. Reusa las pantallas de armar y finalizar.
- **HU-07 al final de todo** (pedido por Santi el 2026-12-16, al elegir los bocetos de las invitaciones): quien entra con el link queda como miembro y no puede armar ni finalizar partidas. Con la HU-07, Santi puede nombrar administrador a otro para que cargue una mesa.

**Hechas: 17 puntos comprometidos y 16 de "si sobra tiempo"** (HU-24, HU-05, HU-06, HU-20 y HU-07), 33 en total. Solo quedó la HU-34, que pasó a después del 22 por decisión de Santi. El ensayo del lunes 21 sigue el guion de [`sprint-03-ensayo.md`](sprint-03-ensayo.md).

### Lo que se suma hasta el lunes 21, en este orden (decidido por Santi el 2026-12-17)
Salió de la prueba como usuario del 2026-12-17 ([`sprint-03-prueba-de-usuario.md`](sprint-03-prueba-de-usuario.md)). Ese día ya entraron, fuera de las historias, el aviso de "No hay conexión", el porcentaje de victorias y la tabla completa, y los esqueletos mientras cargan (PR #89), y el arreglo del aviso de "no entra" al cambiar el juego (PR #90). Cada una lleva bocetos antes. Ninguna cambia datos que ya existen. El lunes a la noche no entra nada nuevo.

| Historia | Puntos | Issue | Estado |
|---|---|---|---|
| HU-22 · Borrar y recuperar una partida | 2 | — | Hecha (PR #91, en producción) |
| Inicio nuevo, con el campeón de la juntada | 3 | — | Hecho (PR #92, en producción el 2026-12-19) |
| Turnos opcionales ("Llevar los turnos") | 2 | — | Hecho (PR #93, en producción el 2026-12-19) |
| HU-25 · Tabla de posiciones por juego | 2 | — | Hecho (PR #94, en producción el 2026-12-19) |
| Arreglo: el buscador de Juegos borraba lo escrito | — | — | Hecho (PR #95, en producción el 2026-12-19) |
| Anotar los dados ("Anotar tirada") | 3 | — | Hecho el 2026-12-19 (Santi lo probó y le gustó) |
| HU-34 · Los juegos de mi grupo, con ordenar (opción A) y sacar | 5 | #73 | Hecha el 2026-12-19 |
| HU-28 · Perfil de un jugador (si sobra tiempo) | 3 | — | Hecha el 2026-12-19 (opción A, también desde Grupo) |

- **HU-22 (2):** la red de seguridad para el 22. Si alguien confirma mal, se borra y se vuelve a cargar con "Cargar una partida ya jugada". Un botón con confirmación y una lista de borradas; la migración solo agrega una columna.
- **Inicio nuevo (3, pedido por Santi: "quedó muy vacío"):** el boceto del Sprint 2 ya decía que el inicio iba a tener la tabla corta y las últimas partidas. Se suma el campeón de la juntada (era "de la noche": Santi lo cambió el 2026-12-18, porque un grupo se puede juntar a la tarde), una idea de "Futuro" con prioridad alta. Lee datos que ya existen, salvo el paso "Agregá los juegos" del grupo sin partidas, que suma la columna `games.addedByGroupId`.
- **Turnos opcionales (2, pedido por Santi el 2026-12-18 al probar):** hay juegos en los que todos juegan a la vez y ahí "Le toca a…" y "Pasar turno" molestan. Un interruptor "Llevar los turnos" en "¿Quién arranca?" (y en "Cambiar el orden"), prendido por defecto. La migración solo agrega la columna `matches.tracksTurns`, con `true` por defecto: las partidas de antes siguen con turnos. Bocetos en `docs/bocetos/sprint-03-turnos.*`.
- **HU-25 (2):** el filtro por juego ya está dibujado y apagado. Los datos están; es filtrar. **Hecha el 2026-12-19:** Santi eligió la B de `docs/bocetos/sprint-03-tabla-por-juego.*` (el botón "Todos los juegos" con una hoja), siempre arranca en "Todos los juegos" y los que no jugaron ese juego van al pie.
- **HU-28 (3):** tocar un nombre en la Tabla y ver sus números. Solo lee datos.
  - **Hecha el 2026-12-19:** bocetos en `docs/bocetos/sprint-03-perfil.*`, Santi eligió la A (números grandes y dos tarjetas: el juego favorito y el mejor juego) y pidió que se abra también desde Grupo. Ese día Santi decidió que ordenar en el mosaico (opción B) va **después del 22**, para no arriesgar la juntada, y pidió bocetos para que tu inicial (arriba a la derecha) abra un menú con tus estadísticas y más cosas: `docs/bocetos/sprint-03-menu-cuenta.*`. Santi eligió la **C** (una pantalla "Vos" con tus números del grupo arriba); queda por construir y por decidir si va antes o después del 22.
- **Lo que pidió Santi el 2026-12-19, al probar en producción** (orden decidido por Santi: arreglo del buscador, dados, HU-34 y la HU-28 si sobra tiempo):
  - **Anotar los dados (3):** bocetos en `docs/bocetos/sprint-03-dados.*`. Los dados se tiran en la mesa y la app anota lo que salió. Con turnos y dados, "Pasar turno" se llama "Anotar tirada" y antes pregunta qué salió; cuánto salió cada número queda guardado en la partida. 3 puntos: una columna en `games` (si el juego usa dados, de la mecánica "Dice Rolling" de BGG, y traerla para los que ya están), dos en `matches` (si anota y cuántos dados), una tabla nueva de tiradas, la hoja y las barras.
    - **Hecho el 2026-12-19.** A los juegos que ya estaban se le pregunta a BGG si usan dados la primera vez que se arma una partida de cada uno. Decidido por Claude, fuera del boceto: "Deshacer" la última tirada le devuelve el turno al que la sacó (si después no pasó nada), para volver a anotarla bien.
  - **HU-34 con ordenar y sacar (5, eran 3):** bocetos en `docs/bocetos/sprint-03-juegos-del-grupo.*`. Suma ordenar arrastrando (opción A, la lista con rayitas) y sacar desde la ficha y desde "Ordenar". La migración crea la tabla de los juegos de cada grupo y copia los de hoy, sin borrar nada: tiene que estar en producción el domingo 20, para que el ensayo del lunes la pruebe.
    - **Hecha el 2026-12-19.** Cada grupo arranca con los juegos que trajo y los de sus partidas, ordenados por los más jugados; los que no trajo nadie van al grupo de Santi. Al buscar, los del catálogo que el grupo no tiene salen en "Ya está en CasiGano", con "Agregar". "Nueva partida" ofrece solo los del grupo, en su orden. Decidido por Claude, fuera del boceto: un juego sacado con el − guarda su lugar, así "Deshacer" lo devuelve ahí.
  - **Ordenar en el mismo mosaico, manteniendo apretado (opción B):** el 2026-12-19 Santi la dejó para después del 22; el lunes 21 corrió la línea de corte y pidió hacerla.
    - **Hecha el 2026-12-21.** Santi eligió ese día lo que el boceto no decía: se entra manteniendo apretada una caja (y "Ordenar" sigue llevando a la lista con rayitas), arriba quedan "Cancelar" y "Listo" (guarda todo junto) y el − de cada caja la saca, con "Sacaste … · Deshacer" al guardar. Decidido por Claude, fuera del boceto: solo se ordena viendo todos los juegos (con búsqueda o filtro, mantener apretado no hace nada) y, mientras tiembla, el filtro queda apagado en su lugar, para que el mosaico no salte debajo del dedo. La contra del boceto sigue: mientras tiembla, para bajar la pantalla hay que arrastrar una caja hasta el borde (baja sola) o tocar fuera de las cajas.
  - **El empate en finalizar, con un "=" entre las filas (2026-12-21):** al probar la app como usuario, "Empató con Lu" debajo de cada nombre se leía como algo ya pasado. Santi eligió la C de tres opciones: un "=" redondo sobre la línea entre las dos filas, dorado cuando empataron, que se toca otra vez para quitarlo. Entra antes del ensayo; el resto de lo que salió de esa prueba queda para después.
  - Lo que sigue, en este orden (definido por Santi el 2026-12-21, después de la prueba como usuario; se hace el martes 22, antes de la juntada):
    1. **Fotos de perfil**, sí o sí. Es lo más grande: guardar imágenes y una migración. Tiene que estar en producción con tiempo para probarla en el celu antes de la juntada.
       - **Hecha el 2026-12-21** (bocetos en `docs/bocetos/sprint-03-fotos.*`). Santi eligió: tocar tu círculo en "Vos" abre la hoja "Tu foto"; "Subir una foto" abre el menú del propio celu (cámara o galería, 1A) y después "Acomodá tu foto" (arrastrar y acercar, 2B); la foto se ve donde había una inicial y también en las filas de la Tabla y de finalizar (3B); los invitados sin cuenta no tienen foto (4B). Al elegir pidió que **no** se use la foto de Google y que se pueda elegir un avatar predeterminado: vio íconos, meeples y retratos, y eligió los **ocho meeples con cara** (el ganador, el que casi gana, el calculador, el mal perdedor, el que llora, el que se duerme, el tramposo y el sorprendido). Las fotos se achican en el celu a 256 × 256 y se guardan en Postgres (tabla `user_photos`, migración `fotos_de_perfil`, solo agrega), servidas por `/fotos/<id>` con caché larga: Santi no tuvo que configurar nada.
    2. **Hecho el 2026-12-21:** **"1 pts" en el inicio** tiene que decir "1 pt", como en la Tabla: `src/app/grupos/[id]/page.tsx`, la tabla corta (la Tabla ya lo hace bien en `tabla/page.tsx`).
    3. **Hecha el 2026-12-21** (Santi eligió la A, sin el aviso de arriba; ver `docs/bocetos/sprint-03-revancha.*`). **Si sobra tiempo, una "revancha":** en el detalle de una partida recién finalizada, un botón que abre "Nueva partida" con los mismos jugadores y el mismo juego ya elegidos. Antes, bocetos con dos o tres opciones (dónde va el botón y qué dice) para que Santi elija.
    4. **Sin código:** en el grupo de verdad, nombrar administrador a alguien más (está en el guion del ensayo, "Al terminar").
    5. **De la prueba con la base vacía (2026-12-22, antes de la juntada):** el servidor pasó a San Pablo, al lado de la base (PR #109), y, pedido por Santi ("Pedilo y hacelo"), **"Santi está cargando los resultados…"**: mientras un administrador está en "Finalizar", los otros celus lo ven en lugar del reloj, sin turno ni dados, y al confirmar pasan solos al podio. La partida en curso se refresca cada 3 segundos (antes 8). Salió porque Santi terminó una partida en el celu y la PC seguía con el reloj andando y dejaba anotar dados.
    - Un corte un par de horas antes de la juntada: lo que no esté en producción para esa hora queda para después.
  - **Lo que salió de la prueba del martes 22** (bocetos en `docs/bocetos/sprint-03-prueba-22.*`; Santi eligió 1C, 2A, 3B y 4A y pidió las cuatro antes de la juntada, cada una en su PR):
    - **1 · El aviso de la partida en curso (C), hecho el 2026-12-22:** en Tabla, Juegos y Grupo (y sus fichas), una tarjeta azul flotante arriba de la barra de abajo con la caja del juego, "Le toca a Lu · 32 min" (o "Te toca a vos" en dorado) y "Ver", que abre la partida. No va en Inicio ni en Partidas (ya tienen la tarjeta azul), ni dentro de la partida, ni en las pantallas sin barra. Con dos en curso, la tuya; si no jugás en ninguna, "2 partidas en curso" y lleva a Partidas. **Permiso nuevo:** pasar el turno, anotar tiradas y deshacerlas lo pueden hacer los que juegan esa partida y los administradores (aunque no jueguen); los demás miembros la miran, sin esos botones.

    - **2 · El campeón de la juntada con todos (A), hecho el 2026-12-22:** debajo del campeón, las caras de todos los demás que jugaron ese día (su foto o su meeple), con el nombre y "1 de 3". Los que ganaron alguna llevan el número de victorias en dorado en la esquina; los que no, la cara apagada. Cinco por renglón, y entran todos (también con más de 10). Antes iban como mucho dos, en una línea.

    - **3 · PV en la Tabla por juego (B, el total), hecho el 2026-12-22:** con un juego elegido y si alguien cargó PV en ese juego, la columna "PV" entre "%" y "Pts", con el total de cada uno (las partidas sin PV no suman; "–" si no tiene ninguna). Tocando "PV" se ordena por el total (`?orden=pv`), el podio también. Sin aviso de partidas sin PV. Con la columna, las demás se angostan para que el nombre se siga leyendo (decidido por Claude al verlo en el celu).

    - **4 · El arrastre suave (A), hecho el 2026-12-22:** en "¿Quién arranca?", finalizar y "Ordenar los juegos", la fila que agarrás se levanta (apenas más grande y con sombra) y va pegada al dedo; las otras se corren solas en 0,2 s y al soltar se acomoda en su lugar. Los números de posición cambian mientras arrastrás y, en finalizar, los "=" de empate se esconden y vuelven al soltar. Con "reducir movimiento", sin animación. El mosaico de Juegos queda como está.
    - **5 · "¡Hola!" la primera vez que alguien entra, hecho el 2026-12-22** (pedido de Santi antes de la juntada, sin bocetos: "que le aparezca la pantalla de elegir nombre y lo de la foto de opcional, como cuando elige un jugador del grupo"): al crear la cuenta o entrar por primera vez (con email o con Google), antes de "Armá tu grupo de juego", la misma bienvenida que en la invitación: "¡Hola, Santino!", la foto opcional con los cuatro meeples y "¿Con qué nombre jugás?" vacío y obligatorio. Ese nombre es el de la cuenta y el que va a los grupos que arma. Si entra con una invitación no aparece: la del grupo ya lo pregunta. Decidido por Claude (Santi no estaba): el campo vacío, como en la invitación, en lugar de traer el nombre de pila escrito.
    - Para después del 22 (salió de la misma prueba): corregir una partida (HU-21), recuperar la contraseña (HU-03, necesita dominio), compartir el resultado por WhatsApp, un perfil con las partidas del jugador y "contra quién gano", juegos más jugados (HU-27), instalar la app (HU-29), cambiar tu nombre, que la aclaración de "PV" no aparezca en el detalle si nadie cargó puntos de victoria, y que en "¿Quién arranca?" la mesa no quede debajo del botón.

### Después del 22 (para el planning del Sprint 4), en este orden
1. HU-03 · Recuperar mi contraseña y HU-31 · Verificar mi email. Hoy la app no manda mails: para mandarle a cualquiera hace falta un dominio propio (Resend sin dominio solo le manda al dueño de la cuenta). (❓ Santi decide si compra un dominio.)
2. HU-21 · Corregir una partida.
3. HU-34 · Los juegos de mi grupo (incluye sacar juegos de la lista) y, después, **ordenar los juegos del grupo** (pedido por Santi el 2026-12-17): Claude propone favoritos arriba y el resto por los más jugados, en lugar de ordenar a mano; se resuelve con bocetos.
4. Pulido de la cuenta y el inicio: cambiar el nombre propio, un "Crear cuenta" que se vea en la portada.
5. HU-09 · Ver y gestionar los integrantes del grupo.
6. HU-19 · Aviso de partida sin terminar.
7. Equipos y cooperativos: HU-35, HU-16, HU-17 y HU-26.
8. Borrar un grupo ("Futuro", prioridad alta).
9. **Unirme a un grupo sin el link** (pedido de Santi el 2026-12-22, al probar con la base vacía): en "Armá tu grupo de juego", un "Tengo una invitación" (escanear el QR o pegar el link) y **buscar un grupo por nombre y pedir entrar** (opción B, la que le gustó a Santi): la búsqueda muestra solo el nombre del grupo y cuántos son, entra cuando un administrador acepta, y el administrador se entera adentro de la app (un puntito en "Grupo" con "Fede quiere entrar · Aceptar / Rechazar"). En esa pantalla no se suma nada más (decidido por Santi). Con bocetos.

### Quedan afuera
- **Por equipos y cooperativos** (HU-16, HU-17 y la nueva **HU-35 · Repartir en equipos**, 3 pts, [#77](https://github.com/SantiBertola/BoardGames/issues/77)): el 22 se juegan Catan, Splendor y Harmonies, los tres competitivos. Al armar una partida se puede elegir el modo, pero el reparto en equipos y su forma de finalizar llegan más adelante.

### Por qué estos puntajes
- **HU-13 (5):** es la más grande hasta ahora. Módulo nuevo `partidas`, modelos `Match` y `Participation` con su migración, un formulario y varias reglas: mínimo y máximo de jugadores, el modo de la partida y que nadie esté en dos partidas en curso.
  - **Se separó "repartir en equipos"** en la HU-35 (3 pts): con los equipos adentro, la HU-13 estaba más cerca de 8 que de 5, y para el 22 no hacen falta.
- **HU-14 (3, era 1):** al aprobar los bocetos, "Comenzar" pasó a preguntar quién arranca, el orden de la mesa (arrastrar y sortear) y el color opcional de cada uno, que se guardan en cada participación. Es una pantalla nueva con arrastre y dos datos más en el modelo (decidido por Santi el 2026-12-15).
- **HU-15 (5):** cargar las posiciones desde el celular y el cálculo de puntos con empates, que es la regla más delicada del dominio. Sin esta no se guarda ningún resultado.
- **HU-18 (1):** un botón y el cambio de estado. Para que no quede una partida colgada si algo sale mal.
- **HU-23 (3):** la pestaña Partidas deja de decir "Muy pronto": lista de la más nueva a la más vieja, con el ganador, y el detalle de cada partida. Lo de cargar más al bajar puede esperar si se complica (hoy no hay partidas).
- **HU-24 (3):** sumar los puntos guardados por jugador, con los desempates (victorias y partidas jugadas). Saca el "Muy pronto" de Tabla.

## Santi escribe código: el cálculo de puntos con empates
Primera parte de código de Santi (acción de la retro del Sprint 2).
- **Qué:** una función pura, `calculateStandingPoints`, en `src/modules/partidas/domain/`. Recibe la posición de cada jugador y devuelve sus puntos de tabla: con 4 jugadores, 4, 3, 2 y 1; con dos empatados primeros, 3, 3, 2 y 1 (se reparten los puestos que ocupan, redondeando para abajo). La regla completa está en `docs/02-modelo-de-dominio.md`, "Posiciones y empates" y "Puntos de tabla".
- **Con sus tests** en Vitest: los casos sin empate, empates arriba, en el medio y abajo, y todos empatados.
- **Cómo:** Claude deja armado el archivo con la firma de la función, lo que tiene que hacer y un test de ejemplo, y se lo explica. Santi la escribe y Claude la revisa en el PR de la HU-15.
- **Fecha límite: el domingo 20 a la noche.** Mientras tanto, Claude arma la pantalla de finalizar sobre esa función. Si el domingo no está, la terminan juntos esa noche, para no trabar la HU-15.
- Para no cargarlo más en la semana del final, no hay otra parte para Santi en este sprint.

## Plan técnico
| Día | Qué |
|---|---|
| Mar 15 | Planning. Rama `dev` de Neon y `vercel-build`. Bocetos de las partidas. |
| Mié 16 | Santi elige los bocetos. HU-13 y HU-14. Santi arranca con su función. |
| Jue 17 y vie 18 | Final de Santi. Claude avanza con la HU-18, la HU-23 y la pantalla de finalizar, y deja PRs chicos para que Santi les dé el OK cuando pueda. |
| Sáb 19 y dom 20 | Santi termina su función y entra la HU-15. Si da, lo de "si sobra tiempo". |
| Lun 21 | **Ensayo general:** Santi carga una partida de mentira completa en producción, desde el celular, y se arregla lo que aparezca. Línea de corte a la noche. |
| Mar 22 | Juntada: se usa de verdad. Review ahí mismo. |

1. **`vercel-build`:** script en `package.json` que corre `prisma migrate deploy` solo en producción y después `next build`.
2. **HU-13 y HU-14:** módulo `src/modules/partidas` con `Match` (grupo, juego, modo, estado, fecha, inicio, fin, creada por, eliminada) y `Participation` (partida, jugador, lugar en la mesa, color, posición, puntaje del juego, puntos de tabla). `Team` se crea con la HU-35. La migración tiene que ser compatible con el código de producción (solo tablas nuevas). Reglas en `domain/` con tests unitarios: cantidad de jugadores, jugadores activos del grupo y nadie en dos partidas en curso (se valida al armar y al comenzar). Solo los administradores arman, comienzan, finalizan y cancelan.
3. **HU-18:** cancelar desde la partida en preparación o en curso.
4. **HU-15:** la pantalla de finalizar elegida en los bocetos, el puntaje del juego opcional y los puntos guardados al finalizar con la función de Santi.
5. **HU-23:** `/grupos/[id]/partidas` con la lista y `/grupos/[id]/partidas/[matchId]` con el detalle.
6. **E2E** del recorrido completo: armar, comenzar, finalizar con un empate y verla en el historial.

## Acciones de la retro del Sprint 2
- [x] **Bocetos con dos o tres opciones** antes de construir cualquier pantalla. Esta vez, todas las de partidas en una sola tanda.
- [x] Cada PR dice qué cambia a la vista, y Claude no toca lo que no se pidió.
- [ ] **Santi escribe código:** el cálculo de puntos con empates (ver arriba). Lo escribió Claude el 2026-12-15, a pedido de Santi; Santi arranca con las historias nuevas después del 22.
- [x] **Base de datos aparte para desarrollo**, con la rama `dev` de Neon y la migración en el build de Vercel (ver arriba).
- [x] Crear los tags y releases `v0.1.0` y `v0.2.0`. Hechos por otra sesión de Claude.
- [x] Pedirle a alguien del grupo que pruebe en Android: el 22, en la juntada. Uno de los chicos entró con Android y anduvo "de maravilla también".
- [x] Preguntarle al grupo qué opina del mosaico de Juegos: el 22, en persona. "Quedó excelente así": el mosaico se queda.

## Riesgos
- **Es mucho para una semana con un final.** Si se atrasa, lo primero que sale es lo de "si sobra tiempo". Lo indispensable es armar, comenzar y finalizar: sin la HU-23 las partidas se guardan igual y se ven después.
- **Los PRs necesitan el OK de Santi**, y el jueves y el viernes tiene poco tiempo: PRs chicos y fáciles de revisar.
- **La función de Santi está en el camino de la juntada:** fecha límite el domingo 20, y si no está, se termina en pareja esa noche.
- **La primera migración automática:** se prueba en la rama `dev` y con el ensayo del lunes 21, no el día de la juntada.
- **Un corte de red en la juntada:** se anotan las partidas en un papel y se cargan después (HU-20).

## Review
> En la juntada de fin de año del martes 2026-12-22, la primera vez que el grupo usó CasiGano. Santi la contó el 2026-12-23.

**Objetivo cumplido:** el 22 se guardaron en CasiGano las partidas de la juntada y se vieron en la app. En palabras de Santi: "fue un éxito, todo funcionó de maravilla, les re gustó". No notó ningún error ni algo para mejorar.

- **Lo que se guardó:** las 2 partidas de Catan que jugaron ese día y, con "Cargar una partida ya jugada", las de las últimas juntadas. Esas se cargaron todas con la fecha del 22.
- **Los amigos entraron todos con el QR** de "Invitar amigos" y se armaron la cuenta desde sus celulares, con la bienvenida.
- **Santi nombró administradores a todos los del grupo** (HU-07). Ahora cualquiera puede armar, finalizar, borrar y jugar la revancha.
- **El mosaico de Juegos queda:** "quedó excelente así". Deja de estar a prueba.
- **Lo que hay que mirar: el campeón de la juntada.** Como las partidas viejas se cargaron con la fecha del 22, el inicio las contó como partidas de la juntada para elegir al campeón: Santi esperaba que el campeón saliera solo de las 2 de Catan jugadas ahí. La app hace lo que dice la regla (cuentan todas las partidas del día, también las cargadas después), pero la regla no pensó en cargar partidas viejas con la fecha de hoy. Santi eligió el 2026-12-23 preguntar al cargar (opción B de las candidatas del Sprint 4).
- **iPhone y Android:** no apareció ningún problema. Uno de los chicos tiene Android: es la primera prueba en un Android de verdad.

**Hechos en el sprint:** 17 puntos comprometidos y 16 de "si sobra tiempo" (33 en total), más todo lo que se sumó hasta el 22 (ver arriba): HU-22, el inicio nuevo, los turnos opcionales, HU-25, los dados, HU-34 con ordenar y sacar, HU-28, la pantalla "Vos", ordenar en el mosaico, el "=" del empate, las fotos de perfil, la revancha, "Santi está cargando los resultados…", el aviso de la partida en curso, el campeón con todos, los PV en la Tabla por juego, el arrastre suave y "¡Hola!" la primera vez que alguien entra. Lo único que quedó del todo afuera fueron los equipos y los cooperativos.

### Candidatas para el Sprint 4 que salieron de la juntada
- **Buscar a una persona y sumarla al grupo** (pedido de uno de los chicos en la juntada: quiso buscar a su novia "como en un buscador, como de agregar amigos"). Es distinto de la idea 9 de "Después del 22" (buscar un *grupo* y pedir entrar): acá un integrante busca a *una persona* que ya tiene cuenta y la suma o la invita. Toca la privacidad (quién aparece en la búsqueda y con qué datos), así que va con bocetos con opciones. (❓ Santi decide si va al Sprint 4 o queda para más adelante.)
- **El campeón de la juntada con las partidas cargadas después** (ver arriba). Opciones:
  - **A.** Para el campeón cuentan solo las partidas que se jugaron con la app (las que tienen reloj). Las cargadas después siguen sumando en la Tabla. Contra: si se corta la red en una juntada y se cargan después, no cuentan para el campeón.
  - **B.** Al cargar una partida ya jugada con la fecha de hoy, preguntar "¿Es de la juntada de hoy?". Contra: una pregunta más, y hay que guardar la respuesta.
  - **C.** Dejarlo como está: fue porque se cargaron partidas viejas con una fecha que no era la suya.
  - **Santi eligió la B el 2026-12-23.** Antes de construirla, bocetos con opciones (dónde y cómo aparece la pregunta).
- **Pocos administradores:** con todos como administradores, ya no hay diferencia entre roles en el grupo de Santi. No es un problema hoy; queda anotado por si más adelante hace falta algo como "solo el que la cargó la borra".

## Retro
Queda para otro día: el 2026-12-23 Santi pidió dejar todo anotado y seguir en otro momento. Temas para charlar: qué anduvo bien en el sprint, qué cambiar en la forma de trabajar, los puntos de referencia para el Sprint 4 y cómo empieza Santi a escribir código.
