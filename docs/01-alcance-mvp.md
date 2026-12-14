# Alcance del MVP

> Estado: cerrado (v3). Se revisa si cambia algo del producto.

El MVP es lo **mínimo** para que nuestro grupo deje de anotar las partidas en WhatsApp y use la app. Todo lo demás va a "Futuro".

## Objetivo del MVP
Que nuestro grupo pueda armar cada partida desde el celular, jugarla, cargar el resultado y ver en todo momento quién es el que más gana, en general y en cada juego.

## Criterio de éxito
- Durante **un mes seguido**, todas las partidas del grupo se registran en la app y ninguna solo en WhatsApp.
- Cargar una partida, desde que se elige el juego hasta que se finaliza con el resultado, lleva **menos de 1 minuto** de uso de la app.
- Los 4 del grupo pueden entrar y ver la tabla de posiciones sin ayuda.

## Épicas del MVP
Están en el orden en que conviene construirlas: cada una necesita la anterior.

### E1 — Usuarios y grupos
- **Descripción:** que cada uno tenga su cuenta y que el grupo exista dentro de la app.
- **Incluye:**
  - Registrarse e iniciar sesión de dos formas: **con Google** o con **email y contraseña** (el registro de toda la vida).
  - Recuperar la contraseña por mail (para quienes usan email y contraseña).
  - Cerrar sesión.
  - Crear un grupo (quien lo crea queda como administrador) y cambiarle el nombre.
  - Invitar a otros al grupo con un link de invitación.
  - Al entrar al grupo con el link, si hay jugadores invitados, la app pregunta **"¿Sos alguno de estos jugadores?"**. Si elige uno, ese jugador queda vinculado a su cuenta y conserva todo su historial.
  - Nombrar a otro miembro como administrador o quitarle ese rol (un grupo puede tener varios administradores, pero siempre al menos uno).
  - Agregar jugadores invitados (sin cuenta) al grupo, solo con un nombre.
  - Ver los miembros y jugadores del grupo.
- **No incluye:** otros logins sociales (Apple, Facebook, etc.), unir dos jugadores que ya existen (por ejemplo, si alguien se unió sin elegir su invitado), foto de perfil, grupos públicos o buscables, ni una experiencia pulida para que cualquier desconocido cree su grupo.

### E2 — Catálogo de juegos
- **Descripción:** un **catálogo único** de juegos para toda la app, armado con datos de **BoardGameGeek** (BGG) desde el primer momento, para no cargar los juegos uno por uno. Catan existe una sola vez y todos los usuarios usan el mismo.
- **Incluye:**
  - **Ver y buscar** en el catálogo de juegos de la app.
  - Si un juego no está en el catálogo, **buscarlo en BGG** y agregarlo. Se traen y **se guardan en nuestra base**: nombre, imagen, año, mínimo y máximo de jugadores y duración estimada. Desde ese momento queda disponible para todos.
  - Cada juego tiene su **categoría**: competitivo, por equipos o cooperativo. Si BGG la informa, se completa sola; si no, se elige al agregarlo.
  - Al armar una partida, se muestran primero los juegos que el grupo **más juega**.
  - **Condiciones de BGG** (aceptadas al registrar la app): mostrar el logo "Powered by BGG", que cada juego tenga un link a su página en BGG y no modificar los datos que se traen.
- **No incluye:** cargar juegos a mano, traer el catálogo entero de BGG de una vez (son cientos de miles de juegos y la API tiene límites), expansiones o variantes, ni mantener los datos sincronizados con BGG (se copian una vez al agregarlos).

**Categorías de juego del MVP:**
- **Competitivo individual (todos contra todos):** hay un orden de llegada. Por ejemplo, Catan y Splendor. Es lo que más juegan.
- **Cooperativo:** todos juegan juntos y ganan o pierden como grupo. Por ejemplo, The Mind.
- **Por equipos:** equipos que compiten entre sí, por ejemplo 2 vs 2.

Los tres tipos quedan modelados desde el MVP, aunque hoy casi no jueguen a nada por equipos.

### E3 — Partidas
- **Descripción:** registrar cada partida siguiendo el flujo principal de la visión.
- **Incluye:**
  - **Armar una partida:** elegir el juego y los jugadores del grupo, validando el mínimo y el máximo del juego.
  - **Comenzar** la partida (queda "en curso" y se guarda la hora de inicio).
  - **Finalizar** la partida y cargar el resultado: posición de cada jugador, puntaje del juego (opcional, por ejemplo los puntos de victoria de Catan) y empates. Se guarda la hora de fin.
  - **Cancelar** una partida en curso que al final no se terminó.
  - **Partida olvidada:** una partida sin finalizar queda "en curso" hasta que un administrador la finalice o la cancele, y la app le avisa que tiene una partida sin terminar.
  - **Cargar una partida ya jugada** de una sola vez: juego, jugadores, fecha y resultado.
  - **Corregir o borrar** una partida (solo administradores). Queda registrado quién la modificó y cuándo, y borrar la oculta sin eliminarla.
  - **Historial** de partidas del grupo, de la más nueva a la más vieja, con el detalle de cada una.
- **No incluye:** eventos durante la partida (tiradas de dados), registro desde varios celulares en tiempo real, cargar partidas sin conexión, fotos ni comentarios.

### E4 — Tabla de posiciones y estadísticas
- **Descripción:** lo que hace que la app valga la pena: saber quién gana más.
- **Sistema de puntos:** en cada partida competitiva, cada jugador suma puntos según su posición. **El último suma 1 punto y cada puesto hacia arriba suma 1 más**, sin importar cuántos jueguen:
  - 3 jugadores: 1.º = 3, 2.º = 2, 3.º = 1.
  - 4 jugadores: 1.º = 4, 2.º = 3, 3.º = 2, 4.º = 1.
  - 5 jugadores: 1.º = 5 … 5.º = 1, y así.
  - Así, ganar una partida con más jugadores vale más, porque le ganaste a más gente.
- **Empates:** las posiciones las define el grupo en cada partida, aplicando los desempates del propio juego. El empate es el **último recurso**, pero la app lo tiene que permitir. Si hay empate, los empatados **se reparten los puntos de los puestos que ocupan, redondeando para abajo**. Por ejemplo, si dos empatan primeros en una partida de 4: (4 + 3) / 2 = 3,5, así que **3 puntos cada uno**, y los dos cuentan como victoria. El siguiente queda 3.º, con 2 puntos.
- **Un solo sistema para todos los juegos:** la tabla de posiciones siempre usa este sistema. El puntaje propio del juego (por ejemplo, los puntos de victoria de Catan) se puede anotar como dato, pero no cambia los puntos de la tabla.
- **Equipos:** los equipos cuentan como si fueran jugadores. En un 2 vs 2, cada integrante del equipo ganador suma 2 puntos y cada integrante del perdedor, 1.
- **Incluye:**
  - **Tabla de posiciones general del grupo:** puntos totales, victorias (cantidad de primeros puestos) y partidas jugadas de cada jugador. Se ordena por **puntos**.
  - **Tabla de posiciones por juego:** lo mismo, pero solo con las partidas de un juego.
  - **Cooperativos aparte:** en los juegos cooperativos, si el grupo gana es victoria para todos, y si pierde, derrota para todos. Se muestran en una sección separada y **no suman puntos** en la tabla competitiva.
  - **Juegos más jugados** del grupo.
  - **Perfil de cada jugador:** sus partidas, puntos, victorias, su juego "favorito" (el que más jugó) y su "mejor juego" (donde más gana).
- **No incluye:** porcentaje de victorias, ranking ELO, estadísticas cara a cara, gráficos de evolución en el tiempo, logros, estadísticas de dados ni sistemas de puntos personalizados por juego.
## Fuera de las épicas, pero dentro del MVP
- La app se puede instalar en el celular (PWA).
- Funciona bien en el celular primero y también en la compu.
- Desplegada en internet, en un hosting gratuito.

## Futuro (fuera del MVP)

| Idea / épica futura | Por qué suma | Prioridad |
|---|---|---|
| Borrar un grupo (se oculta y se puede recuperar, solo administradores, con confirmación) | Que un grupo que ya no se usa no quede dando vueltas. Santi pidió que no quede para muy lejos (2026-12-11) | Alta |
| Eventos de partida: tiradas de dados de Catan | La estadística que más pidieron; base para otros módulos por juego | Alta |
| Registro desde varios celulares en tiempo real | Que cada uno cargue sus tiradas y todos vean todo al instante | Media |
| Unir dos jugadores del mismo grupo | Corregir el caso de alguien que se unió sin elegir su jugador invitado | Baja |
| Estadísticas cara a cara ("¿quién le gana más a quién?") | Mucho "pique" entre amigos con datos que ya tenemos | Media |
| Porcentaje de victorias y ranking tipo ELO | Otras formas de medir quién es el mejor | Baja |
| Cualquier persona crea su grupo sin ayuda | Paso necesario para que la use otra gente | Media |
| Modo sin conexión | Cargar partidas sin señal; clave cuando haya tiradas de dados | Media |
| Cargar juegos a mano (los que no están en BGG) | Juegos caseros, muy nuevos o muy locales; plan B si BGG falla | Baja |
| Ludoteca del grupo ("nuestros juegos" / favoritos) | Tener a mano los juegos que el grupo tiene en casa | Baja |
| Expansiones y variantes de juegos | Distinguir Catan base de Catan con expansiones | Baja |
| Otros logins sociales (Apple, Facebook…) | Más opciones para entrar | Baja |
| Logros y medallas | Hace la app más divertida y genera ganas de jugar | Baja |
| Fotos de cada partida | Recuerdo de la juntada | Baja |
| Notificaciones | Enterarse cuando alguien carga una partida | Baja |
| App nativa (Play Store / App Store) | Solo si la PWA se queda corta | Baja |
| "¿Quién empieza?": sorteo del primer jugador al armar la partida | Hace que abras la app al empezar a jugar, no al final cuando nadie se acuerda de anotar. Encaja con "Comenzar una partida" (HU-14). Idea aprobada por Santi (2026-12-14) | Alta |
| La noche de juegos: agrupar las partidas de una misma juntada y mostrar el campeón de la noche | Es como lo vive el grupo: "el jueves en lo de Tomi", no "la partida 47". Idea aprobada por Santi (2026-12-14) | Alta |
| "¿A qué jugamos?": sugerir juegos de los ya cargados según cuántos son y cuánto tiempo tienen (y los que hace mucho no juegan) | BGG trae la cantidad de jugadores y la duración; resuelve la discusión de cada juntada. Idea aprobada por Santi (2026-12-14) | Alta |
| El pique, con datos: frases en el inicio como "Tomi lleva 6 partidas sin ganar" o "Juli ganó las últimas 3 de Azul" | Va con "Acá no hay amigos" y sale de datos que ya vamos a tener, sin pantallas nuevas. Idea aprobada por Santi (2026-12-14) | Media |
| Anotador de puntos en vivo: ir anotando los puntos de cada uno durante la partida (Carcassonne, 7 Wonders, y también cartas como el truco o el chinchón) y que las posiciones salgan solas al terminar | Reemplaza el papelito; sirve para casi cualquier juego de puntos, no solo Catan. Tiene que contemplar juegos donde gana el que tiene menos (chinchón). Las cartas quizás no estén en BGG: va de la mano con "Cargar juegos a mano" | Media |
| Temporadas: la tabla arranca de cero cada año (o cuando el grupo quiera) y queda la histórica aparte | Que el que entra tarde o arrancó perdiendo tenga chances. Santi lo ve lejano (2026-12-14) | Baja |
| Compartir el resultado de una partida por WhatsApp (texto o imagen: "Juli ganó Catan") | Para el que faltó esa noche y para la cargada en el grupo al otro día. Posible, no seguro: Santi lo ve raro si están todos juntos (2026-12-14) | Baja |

## Riesgos propios del MVP

| Riesgo | Cómo lo mitigamos |
|---|---|
| Depender de la API de BGG desde el MVP: pide **registrar la aplicación** para obtener un token, la licencia gratuita es **solo para uso no comercial**, exige mostrar el logo "Powered by BGG" y tiene límites de consultas | La app es **gratuita**, así que la licencia no comercial alcanza. Registrar la app en BGG durante el Sprint 0, antes de programar. Guardar una copia de cada juego en nuestra base: si BGG falla, los juegos que ya están siguen andando y solo no se pueden agregar nuevos. Si BGG no se puede usar, se replantea el MVP antes de empezar a programar |
| Email y contraseña suma trabajo (recuperar contraseña, verificar mail, seguridad) | Usar una librería o servicio de autenticación en lugar de hacerlo desde cero (se decide en el ADR-0004) |
