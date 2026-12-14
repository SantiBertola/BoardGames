# Modelo de dominio

> Estado: borrador v3, sin preguntas abiertas. Falta la revisión completa de Santi.

Esto **todavía no es la base de datos**: es cómo funciona el "mundo" de la app, con las reglas que definimos en la visión y en el alcance del MVP. Cuando elijamos el stack, esto se traduce a tablas.

## Glosario

| Término | Definición |
|---|---|
| Usuario | Una persona con cuenta en la app. Entra con Google o con email y contraseña. |
| Grupo | Un grupo de amigos que juega junto. Todo (juegos, partidas, tablas) pertenece a un grupo. |
| Membresía | La relación entre un usuario y un grupo. Dice qué rol tiene ese usuario en ese grupo. |
| Rol | Administrador o miembro. Es por grupo: podés ser administrador en uno y miembro en otro. |
| Jugador | Quien aparece en las partidas de un grupo. Puede estar vinculado a un usuario o ser un **invitado** sin cuenta. |
| Invitado | Un jugador sin usuario vinculado. Solo tiene un nombre. |
| Invitación | Un link para unirse a un grupo. |
| Juego | Un juego de mesa con sus datos (nombre, imagen, mínimo y máximo de jugadores…). Se trae de BGG. |
| Catálogo | Todos los juegos que hay en la app. Es **uno solo para todos los usuarios**: Catan existe una sola vez. |
| Categoría del juego | Cómo se define el resultado: **competitivo** (cada uno tiene su puesto), **por equipos** (el puesto es del equipo) o **cooperativo** (ganan o pierden todos juntos). Cada juego tiene la suya: sale de BGG y no se cambia. |
| Modo de la partida | Cómo se juega **esa** partida: competitivo, por equipos o cooperativo. Se elige al armarla y viene marcada la categoría del juego. (Decidido por Santi el 2026-12-14.) |
| Partida | Una vez que el grupo jugó (o está jugando) a un juego. |
| Estado de la partida | En preparación, en curso, finalizada o cancelada. |
| Participación | Un jugador dentro de una partida, con su resultado. |
| Equipo | Un conjunto de jugadores dentro de una partida por equipos. |
| Posición | El puesto en que terminó un jugador o un equipo: 1.º, 2.º… |
| Puntaje del juego | Los puntos propios del juego, por ejemplo los puntos de victoria de Catan. Es solo un dato: no afecta la tabla. |
| Puntos de tabla | Los puntos que suma un jugador para la tabla de posiciones según su posición (el último suma 1, el anteúltimo 2…). |
| Victoria | Terminar 1.º (incluso empatado). En los cooperativos, que el grupo gane. |
| Tabla de posiciones | El ranking del grupo, general o por juego, ordenado por puntos de tabla. |
| Registro de cambios | La anotación de quién modificó o borró una partida, y cuándo. |

## Entidades

### Usuario
- **Atributos:** nombre, email, forma de ingreso (Google o email y contraseña), fecha de alta.
- **Reglas:**
  - El email es único en toda la app.
  - Un usuario puede pertenecer a muchos grupos.

### Grupo
- **Atributos:** nombre, fecha de creación, creado por.
- **Reglas:**
  - Siempre tiene **al menos un administrador**. La app no deja quitar el rol ni sacar del grupo al último administrador.
  - Quien crea el grupo queda como administrador, y se le crea automáticamente su jugador en ese grupo.

### Membresía
- **Atributos:** usuario, grupo, rol (administrador o miembro), fecha de ingreso.
- **Reglas:**
  - Un usuario tiene **una sola** membresía por grupo.
  - Al unirse a un grupo, se le crea su jugador en ese grupo.

### Jugador
- **Atributos:** grupo, nombre visible, usuario vinculado (opcional), activo.
- **Reglas:**
  - Pertenece a **un solo grupo**. Si Santi está en dos grupos, tiene un jugador en cada uno, los dos vinculados al mismo usuario. Así las estadísticas de cada grupo quedan separadas.
  - Si no tiene usuario vinculado, es un **invitado**.
  - No se puede borrar un jugador que ya jugó partidas: se **desactiva**. Un jugador desactivado no aparece al armar partidas, pero su historial se mantiene.
  - El nombre visible es único dentro del grupo, para no confundir a dos "Juan". Al comparar no cuentan las mayúsculas, los espacios de más ni los acentos: "Juan", " JUAN " y "juan" son el mismo nombre, igual que "Inés" e "Ines" (en el celular es más común olvidarse la tilde que tener dos personas que solo se diferencian por ella; para eso está el apodo o la inicial, "Ines G."). La comparación solo sirve para detectar el repetido: el nombre se muestra tal cual lo escribió quien lo cargó. (Decidido por Santi el 2026-12-11, en la HU-08.)

### Invitación
- **Atributos:** grupo, código del link, creada por, fecha de vencimiento.
- **Reglas:**
  - Solo los administradores crean invitaciones.
  - Una invitación vencida no sirve.
  - Al unirse con una invitación, si el grupo tiene jugadores invitados **sin usuario**, el nuevo miembro puede elegir "soy este jugador". Ese jugador queda vinculado a su usuario, con todo su historial. Si no elige ninguno, se le crea un jugador nuevo.
  - Un jugador ya vinculado a un usuario no se puede elegir.

### Juego
- **Atributos:** nombre, imagen, año, mínimo y máximo de jugadores, duración estimada, categoría (competitivo, por equipos o cooperativo), ID de BGG.
- **Reglas:**
  - Hay **un solo catálogo** para toda la app y cualquier usuario lo puede ver.
  - Un juego de BGG existe **una sola vez**: no puede haber dos con el mismo ID de BGG. Si alguien busca Catan y ya está en el catálogo, se usa ese.
  - Si un juego todavía no está en el catálogo, se busca en BGG y se agrega en ese momento. Así el catálogo crece solo, a medida que la gente juega.
  - En el MVP todos los juegos vienen de BGG: no se cargan juegos a mano.
  - El mínimo de jugadores es al menos 1 y el máximo es mayor o igual al mínimo.
  - La **categoría** se completa con lo que dice BGG al agregar el juego (sus mecánicas "Cooperative Game" y "Team-Based Game"; si no dice nada, competitivo) y **no se cambia**: como el catálogo es compartido, cambiarla afectaría a todos los grupos. Cómo se juega cada vez lo dice el modo de la partida. (Decidido por Santi el 2026-12-14.)

### Partida
- **Atributos:** grupo, juego, modo (competitivo, por equipos o cooperativo), estado, forma de carga (en vivo o ya jugada), fecha, hora de inicio, hora de fin, resultado cooperativo (ganada o perdida, solo en partidas cooperativas), creada por, eliminada (sí o no).
- **Reglas:**
  - Solo los administradores crean, comienzan, finalizan, cancelan, corrigen o borran partidas.
  - Solo pueden participar jugadores **activos del mismo grupo**.
  - El juego se elige del catálogo. Para que sea rápido, primero se muestran los que el grupo **más juega**, calculado a partir de sus partidas, y abajo hay un buscador.
  - La **fecha** se pone sola en las partidas en vivo. En las partidas ya jugadas se elige.
  - La cantidad de participantes tiene que estar entre el **mínimo y el máximo** del juego.
  - El **modo** se elige al armar la partida: viene marcada la categoría del juego y se puede cambiar (por ejemplo, un juego por equipos que esa vez se juega todos contra todos). El modo de una partida no cambia el del juego ni el de otras partidas.
  - Un grupo puede tener **varias partidas en curso a la vez** (por ejemplo, una juntada con dos mesas), pero **un jugador no puede estar en dos partidas en curso a la vez**. Se valida al armar la partida y al comenzarla. (Decidido por Santi el 2026-12-14.)
  - Los **estados** siguen este ciclo:
    - En preparación → En curso (al tocar "Comenzar"; se guarda la hora de inicio).
    - En curso → Finalizada (al tocar "Finalizar" y cargar el resultado; se guarda la hora de fin).
    - En preparación o En curso → Cancelada.
    - Una partida **ya jugada** se crea directamente como Finalizada, sin horas de inicio y fin.
  - Una partida finalizada se puede **corregir** (siempre queda en el registro de cambios).
  - "Borrar" marca la partida como eliminada: deja de contar para todo, pero se puede recuperar.
  - Solo las partidas **finalizadas y no eliminadas** cuentan para estadísticas y tablas.

### Participación
- **Atributos:** partida, jugador, equipo (solo en partidas por equipos), posición, puntaje del juego (opcional), puntos de tabla.
- **Reglas:**
  - Un jugador participa **una sola vez** por partida.
  - **Competitivo:** cada participación tiene su posición.
  - **Por equipos:** la posición es la del equipo.
  - **Cooperativo:** no hay posición; el resultado es el de la partida (ganada o perdida).
  - Los **puntos de tabla se calculan al finalizar** y quedan guardados. Así, si algún día cambiamos el sistema de puntos, las partidas viejas no cambian solas.

### Equipo
- **Atributos:** partida, nombre (opcional, por ejemplo "Equipo 1"), posición.
- **Reglas:**
  - Solo existe en partidas por equipos.
  - Cada equipo tiene al menos un jugador, y cada participante pertenece a un solo equipo.

### Registro de cambios
- **Atributos:** partida, acción (corrección, eliminación o recuperación), hecho por, fecha y hora, detalle de qué cambió.
- **Reglas:**
  - Se crea automáticamente; nadie lo puede editar ni borrar.

## Reglas de cálculo

### Posiciones y empates
- Las posiciones van de 1 en adelante. Si hay empate, los empatados comparten la posición y **se saltean las siguientes**. Ejemplo con 4 jugadores y dos empatados primeros: 1.º, 1.º, 3.º, 4.º.
- En juegos por equipos, la cuenta se hace igual pero con los equipos.

### Puntos de tabla
- Con **N** jugadores (o N equipos), el que queda en la posición **P** suma **N − P + 1** puntos. Con 4 jugadores: 4, 3, 2, 1.
- **Empate:** los empatados se reparten los puntos de los puestos que ocupan, **redondeando para abajo**. Dos empatados primeros en una de 4: (4 + 3) / 2 = 3,5, así que **3 cada uno**. El siguiente, 3.º, suma 2.
- **Equipos:** cada integrante suma los puntos del puesto de su equipo.
- **Cooperativos:** no suman puntos de tabla.

### Victorias
- Competitivo y por equipos: terminar en la posición 1 (aunque sea empatado).
- Cooperativo: si la partida fue ganada, es victoria para todos. Si fue perdida, derrota para todos. Se muestra aparte de la tabla competitiva.

### Estadísticas
- La tabla de posiciones, los juegos más jugados y los perfiles **no se guardan**: se calculan a partir de las partidas. Así nunca quedan desactualizados.

## Relaciones
- Un **usuario** tiene muchas **membresías** y cada membresía es de un **grupo**. Un grupo tiene muchas membresías.
- Un **grupo** tiene muchos **jugadores**. Un jugador pertenece a un solo grupo.
- Un **jugador** puede estar vinculado a un **usuario** (o a ninguno, si es invitado). Un usuario puede tener un jugador en cada grupo del que es miembro.
- Un **grupo** tiene muchas **invitaciones**.
- Un **grupo** tiene muchas **partidas**. Cada partida es de un solo **juego** del catálogo. Un juego se puede jugar en muchas partidas de muchos grupos.- Una **partida** tiene muchas **participaciones**. Cada participación es de un **jugador**.
- Una **partida** por equipos tiene varios **equipos**. Cada equipo agrupa varias participaciones.
- Una **partida** tiene muchos **registros de cambios**.

## Diagrama
La versión completa, con los atributos de cada entidad, está en draw.io: `docs/diagramas/modelo-de-dominio.drawio`.


```mermaid
erDiagram
    USUARIO ||--o{ MEMBRESIA : tiene
    GRUPO ||--o{ MEMBRESIA : tiene
    GRUPO ||--o{ JUGADOR : tiene
    USUARIO |o--o{ JUGADOR : "vinculado a"
    GRUPO ||--o{ INVITACION : genera
    GRUPO ||--o{ PARTIDA : registra
    JUEGO ||--o{ PARTIDA : "se juega en"
    PARTIDA ||--|{ PARTICIPACION : tiene
    JUGADOR ||--o{ PARTICIPACION : participa
    PARTIDA ||--o{ EQUIPO : tiene
    EQUIPO ||--|{ PARTICIPACION : agrupa
    PARTIDA ||--o{ REGISTRO_DE_CAMBIOS : tiene
```

## Casos a resolver con el modelo

| Caso | ¿Cómo lo representa el modelo? |
|---|---|
| Partida competitiva con un ganador | Participaciones con posiciones 1, 2, 3, 4. El de posición 1 tiene la victoria. Puntos 4, 3, 2, 1. |
| Empate entre dos o más jugadores | Comparten la posición y se saltean las siguientes (1, 1, 3, 4). Se reparten los puntos redondeando para abajo (3, 3, 2, 1). |
| Juego por equipos (ej. 2 vs 2) | Dos equipos con posición 1 y 2. Cada participación apunta a su equipo. Los ganadores suman 2 cada uno y los perdedores, 1. |
| Juego cooperativo (todos ganan o todos pierden) | La partida guarda "ganada" o "perdida". Las participaciones no tienen posición ni puntos. Va a la sección aparte. |
| Juego por puntos (importa el puntaje) | Cada participación guarda el puntaje del juego como dato. La posición la define el grupo y la tabla usa nuestro sistema. |
| Juega alguien que no tiene cuenta en la app | Se crea un jugador invitado en el grupo, sin usuario vinculado. |
| Una misma persona está en dos grupos distintos | Tiene una membresía y un jugador en cada grupo, vinculados al mismo usuario. Las estadísticas quedan separadas. |
| Un juego con expansiones o variantes | Fuera del MVP. BGG tiene cada expansión como un juego aparte, así que por ahora se puede elegir directamente "Catan: Navegantes". |
| Se olvidaron de comenzar la partida en la app | Se carga como "ya jugada": se crea directamente finalizada, sin horas de inicio y fin. |
| Alguien cargó mal al ganador | Un administrador la corrige. Se recalculan los puntos de tabla y queda en el registro de cambios. |
| Una partida quedó "en curso" y nadie la cerró | Sigue en curso hasta que un administrador la finalice o la cancele. La app le avisa. |
| Una juntada con dos mesas jugando a la vez | Cada mesa es una partida en curso. Se puede, siempre que nadie esté en las dos: la app avisa "Tomi ya está jugando Catan. Finalizala o cancelala antes". |
| Un invitado se crea una cuenta y entra al grupo | Al unirse con el link elige "soy este jugador": el invitado queda vinculado a su usuario y conserva todas sus partidas. |
| Un amigo deja el grupo | Se le quita la membresía y su jugador se desactiva. Sus partidas viejas siguen contando. |

## Preparado para el futuro
Cosas que **no** entran en el MVP, pero que el modelo ya deja la puerta abierta para agregar sin romper nada:
- **Eventos de partida** (tiradas de dados de Catan): una nueva entidad con partida, tipo de evento, datos (por ejemplo, el número), jugador, quién lo registró, orden y hora. Se cuelga de una partida en curso.
- **Unir dos jugadores:** si alguien se unió sin elegir su invitado, pasar las participaciones de un jugador al otro.
- **Estadísticas cara a cara y ELO:** salen de las participaciones que ya guardamos.
- **Juegos cargados a mano:** se agrega un campo de origen (BGG o manual) y el grupo que lo creó.
- **Ludoteca del grupo** ("nuestros juegos" o favoritos): una relación entre grupo y juego. En el MVP no hace falta, porque al armar la partida se muestran primero los juegos que el grupo más juega.
- **Expansiones:** una relación de un juego con otros juegos (sus expansiones) y qué expansiones se usaron en cada partida.
