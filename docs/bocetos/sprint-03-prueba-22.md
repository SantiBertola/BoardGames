# Bocetos · Lo que salió de la prueba del 22

> Estado: **elegido por Santi el 2026-12-22** (ver al final): 1C, 2A, 3B, 4A, que se construyen hoy antes de la juntada, y la 5A solo con "Tengo una invitación", para el Sprint 4. Siguen `docs/identidad-visual.md`: azul pizarra y dorado, Fraunces y Figtree, sin emojis y botones de 48 px.

**Ver los bocetos:** abrir [`sprint-03-prueba-22.html`](sprint-03-prueba-22.html) en el navegador. La sección 4 se puede arrastrar de verdad (o tocar "Ver cómo se mueve").

El martes 22 a la mañana Santi vació la base de producción (menos el catálogo de juegos) y probó todo el recorrido desde el celu. Lo de pantalla está acá; lo de rendimiento, la bienvenida del invitado y las iniciales de arriba a la derecha van en otra sesión.

## 1 · El aviso de la partida en curso en cualquier pestaña
> "si estoy en otra pestaña de la app, que haya un alerta o algo en alguna parte de la página que me avise que hay una partida en curso, para que me una directamente o me lleve ahí"

Hoy la tarjeta azul "En curso" está en Inicio y en Partidas. El aviso aparecería en las otras pestañas (Tabla, Juegos, Grupo, Vos y las fichas), no dentro de la partida ni en las pantallas sin barra de abajo. Tocarlo abre la partida.

- **A · Una franja azul arriba:** debajo de la barra de arriba, "Catan en curso · 32 min · Ver", fija al bajar. Se ve siempre, pero le saca un renglón a cada pantalla.
- **B · Un puntito en Partidas:** un puntito dorado que late sobre Partidas en la barra de abajo. No tapa nada, pero es discreto y son dos toques.
- **C · Una tarjeta flotante sobre la barra** (la que recomienda Claude): como el reproductor chico de Spotify, una tarjeta azul arriba de la barra de abajo con la caja del juego, "Le toca a Lu · 32 min" y "Ver". Al alcance del pulgar y con un toque estás en la partida.

**Lo que propone Claude (para cualquiera):**
- Si te toca a vos, dice "Te toca a vos" en dorado.
- Si hay dos partidas en curso, muestra la tuya (en la que jugás); si no jugás en ninguna, "2 partidas en curso" y lleva a Partidas.
- "Unirme" es abrir la partida para verla y pasar el turno; no suma a nadie como jugador (eso se hace al armarla). (❓ ¿Es eso lo que querías con "me una"?)

## 2 · El campeón de la juntada con todos los que jugaron
> "que aparezcan todos los que jugaron ese día aunque no hayan ganado; si en un grupo grande sería difícil de acomodar, que aparezcan solo los que ganaron al menos una"

Hoy, debajo del campeón van como mucho dos más ("Santi 1 victoria · Tomi 0 de 2"). La tarjeta de arriba queda igual. Todos ordenados por victorias del día y, con las mismas, por puntos de tabla del día. En el HTML, cada opción con 3 y con 8 jugadores.

- **A · Las caras de todos** (la que recomienda Claude): una fila con la cara de cada uno (su foto o su meeple), el nombre y "1 de 3". Los que ganaron alguna llevan el número de victorias en dorado en la esquina; los que no, la cara un poco apagada. Entran cinco por renglón: con 8 son dos renglones. Así entran todos, también en un grupo grande, y se aprovechan las fotos de perfil.
- **B · Una lista en dos columnas:** círculo chico, nombre y "1 victoria" o "0 de 3". Se lee más fácil, pero con 8 son cuatro renglones.
- **C · Solo los que ganaron, y el resto en una línea:** lo que dijo Santi para un grupo grande: los que ganaron alguna con su círculo, y debajo "También jugaron: Juli, Fede, Caro, Nico y Mati".

(❓ Con más de 10 jugadores, ¿en A se corta en dos renglones y "y 3 más", o que entren todos?)

## 3 · Los puntos de victoria en la Tabla por juego
> "así vemos quién tiene muchos puntos de victoria pero nunca gana"

Solo con un juego elegido (`?juego=`): los PV de un Catan no se comparan con los de un Splendor. Una columna "PV" entre "%" y "Pts".

- **A · El promedio por partida** (la que recomienda Claude): cuántos PV hace cada uno por partida, contando solo las partidas en las que se cargaron. Es justo aunque uno haya jugado más que otro, y las partidas sin PV no le bajan el número a nadie. Con un decimal ("9,0").
- **B · El total:** la suma de todos sus PV. Se entiende enseguida, pero el que jugó más siempre tiene más, y las partidas sin PV le bajan el número.
- **C · Los dos:** el promedio grande y, debajo, chico, "41 en total". Muestra todo, pero la columna queda más ancha.

**Las partidas sin PV** (son opcionales al finalizar): no cuentan para la columna PV, pero sí para todo lo demás (PJ, G, %, Pts), como hoy. Si alguien no tiene ninguna partida de ese juego con PV, "–". Si nadie cargó nunca PV en ese juego, la columna no aparece.

**Ordenar por PV:** tocando "PV" se ordena por eso, como "%" y "Pts" (`?orden=pv`), y el podio también.

(❓ Si alguien tiene PV en pocas partidas (por ejemplo 1 de 5), ¿se avisa con algo como "en 1 de 5"? Claude propone que no, para no llenar la tabla: la nota de abajo ya dice que cuenta solo las que tienen PV.)

## 4 · La animación al arrastrar
> "es medio tosco": que las otras filas bajen o suban con animación al arrastrar, "como en otras apps modernas"

No es una pantalla nueva: cambia cómo se siente el arrastre en "¿Quién arranca?", finalizar y "Ordenar" de Juegos (la lista con rayitas). Hoy la fila arrastrada se pinta de gris y salta de lugar sin animación. En el HTML se puede arrastrar de verdad.

- **A · Suave** (la que recomienda Claude): la fila que agarrás se levanta un poquito (apenas más grande, con sombra) y va pegada al dedo; las otras se corren solas en 0,2 segundos y al soltar se acomoda en su lugar. Es lo que hacen las listas del iPhone y de Google.
- **B · Con el hueco marcado:** la fila no se levanta, se pinta apenas gris, y donde va a caer aparece un hueco con borde punteado. Muy claro, pero se ve más de computadora.
- **C · Con rebote:** se levanta más, un poco torcida, las otras se corren con un pequeño rebote y al soltar se asienta rebotando; en Android vibra apenas al agarrarla. Más juguetona, pero más lenta.

**Lo que propone Claude:** los números de posición cambian mientras arrastrás (como en el HTML). En finalizar, los "=" de empate se esconden mientras arrastrás y vuelven al soltar. Con "reducir movimiento" en el celu, sin animación (como el mosaico de Juegos).

(❓ ¿El mosaico de Juegos (mantener apretado) también, con el mismo estilo? Hoy las cajas ya se corren, pero de golpe.)

## 5 · Unirme a un grupo sin el link (Sprint 4)
En "Armá tu grupo de juego" (la pantalla de `/` cuando no estás en ningún grupo) se suman solo "Tengo una invitación" (escanear el QR o pegar el link) y buscar un grupo por nombre y pedir entrar. Condiciones que aceptó Santi: la búsqueda muestra solo el nombre del grupo y cuántos son; entrás cuando un administrador acepta; el administrador se entera adentro de la app. En esa pantalla no se suma nada más.

### 5.1 · Cómo se ve la pantalla de entrada
- **A · Dos botones debajo de "Crear un grupo"** (la que recomienda Claude): "Crear un grupo" sigue siendo el principal (azul); debajo, "Tengo una invitación" (blanco con borde, con el ícono del QR) y "Buscar un grupo por nombre" (texto azul). Reemplaza la línea "¿Tus amigos ya tienen un grupo? Pediles el link de invitación".
- **B · Tres tarjetas iguales,** cada una con una línea que explica. Más claro para el que llega sin saber nada, pero crear pierde peso.
- **C · "Unirme a un grupo" abre una hoja** con la invitación y la búsqueda. Más limpia, pero un toque más.

### 5.2 · El recorrido (igual para las tres)
- **Tengo una invitación:** la cámara para el QR y un campo para pegar el link; las dos cosas llevan a la invitación que ya existe (`/i/[código]`), con "¿Sos alguno de estos jugadores?". (La cámara del iPhone no se puede usar desde la web para leer QR en todos los celus: donde no ande, queda solo el campo, y la cámara del celu lee el QR sola.)
- **Buscar un grupo:** desde 3 letras, hasta 10 resultados, cada uno con el nombre y "8 jugadores" y "Pedir entrar"; al tocarlo pasa a "Pedido".
- **Mientras espera:** la pantalla de entrada dice "Le pediste entrar a 'Acá no hay amigos'", con "Cancelar el pedido" y "Crear un grupo igual". Un pedido a la vez.
- **El administrador se entera:** un número dorado en "Grupo" de la barra de abajo y, arriba de todo en Grupo, "Quieren entrar" con el nombre, cuándo lo pidió, "Aceptar" y "Rechazar". Lo ven todos los administradores; el primero que contesta, contesta por todos.
- **Al aceptarlo:** entra como miembro, como con el link, y la próxima vez que abre la app pasa por "¿Sos alguno de estos jugadores?" y llega al inicio del grupo con "¡Listo, Fede! Ya estás en el grupo."

(❓ Si lo rechazan, ¿se le dice? Claude propone que sí, sin vueltas: "No te aceptaron en 'Acá no hay amigos'" la próxima vez que entra, y vuelve a la pantalla de entrada.)
(❓ ¿El pedido vence? Claude propone que a los 7 días, como el link.)

## Preguntas para Santi
1. Aviso de partida en curso: ¿A, B o C? ¿Va lo que propone Claude (tu turno, dos partidas, "unirme" = abrirla)?
2. Campeón: ¿A, B o C?
3. PV en la Tabla por juego: ¿A (promedio), B (total) o C (los dos)? ¿Va lo de las partidas sin PV y ordenar por PV?
4. Arrastrar: ¿A, B o C? ¿También el mosaico de Juegos?
5. Unirme a un grupo (Sprint 4): ¿A, B o C para la pantalla de entrada? ¿Va el recorrido? ¿Qué pasa si lo rechazan y si el pedido vence?
6. De 1 a 4, ¿qué entra hoy antes de la juntada y qué va después del 22?

## Lo que eligió Santi (2026-12-22)
1. **Aviso de partida en curso: la C**, la tarjeta flotante azul arriba de la barra de abajo, con la caja del juego, de quién es el turno y "Ver".
2. **Campeón de la juntada: la A**, las caras de todos los que jugaron ese día, con el número de victorias en dorado en la esquina.
3. **PV en la Tabla por juego: la B, el total** (no el promedio que proponía Claude). Las partidas sin PV no suman nada a esa columna; si alguien no tiene ninguna partida de ese juego con PV, "–".
4. **Arrastrar: la A, suave**: la fila levantada con sombra y las otras corriéndose solas.
5. **Pantalla de entrada: la A, pero solo con "Tengo una invitación"** (escanear el QR o pegar el link), debajo de "Crear un grupo". **Buscar un grupo por nombre y pedir entrar no se hace** ("total no va para ahora"): se sacan la búsqueda, la espera y los pedidos en Grupo. Va al Sprint 4.
6. **Las cuatro primeras se construyen hoy, antes de la juntada.**

### Las dudas chicas (contestadas por Santi el 2026-12-22)
- **Aviso:** tocar la tarjeta abre la partida. **El que no juega en ella solo la mira; el que juega puede anotar tiradas** (y pasar el turno). Hoy cualquier miembro del grupo puede anotar tiradas y pasar el turno: eso cambia. **Un administrador que no juega también puede anotar** (decidido por Santi el 2026-12-22, como propuso Claude): así una mesa en la que nadie de los que juegan tiene cuenta igual se puede llevar, como hoy pasa con "Finalizar".
- **Aviso:** con dos partidas en curso, la tuya; si no jugás en ninguna, "2 partidas en curso" y lleva a Partidas. Si te toca a vos, "Te toca a vos" en dorado.
- **Campeón:** entran todos, cinco por renglón, aunque sean más de 10.
- **PV:** tocando "PV" se ordena por el total, y el podio también (`?orden=pv`). Si nadie cargó PV en ese juego, la columna no aparece. No se avisa si alguien tiene PV en pocas partidas.
- **Arrastre:** el mosaico de Juegos queda como está. Mientras arrastrás, los números de posición cambian y los "=" de empate de finalizar se esconden. Con "reducir movimiento", sin animación.
- **Invitación (Sprint 4):** la cámara para leer el QR solo donde el navegador la deje usar; si no, el campo para pegar el link (la cámara del celu lee el QR sola).
