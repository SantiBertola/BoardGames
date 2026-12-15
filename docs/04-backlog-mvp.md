# Backlog del MVP

> Estado: v2, aprobado por Santi el 2026-12-07.
> Cuando esté aprobado, cada historia se carga como **Issue** en GitHub y desde ese momento la fuente de verdad pasa a ser el tablero. Este documento queda como registro de la versión inicial.

## Cómo leerlo
- Cada historia tiene un código (`HU-01`), la épica a la que pertenece, la **estimación en puntos** (escala 1, 2, 3, 5, 8) y sus **criterios de aceptación**.
- Las estimaciones son una primera propuesta. Se ajustan en la planning de cada sprint.
- El orden es la **prioridad**: arriba lo que se hace primero.
- Los criterios usan el formato **Dado / Cuando / Entonces**.

## Resumen

| Épica | Historias | Puntos |
|---|---|---|
| E1 — Usuarios y grupos | HU-01 a HU-09, HU-31 y HU-32 | 29 |
| E2 — Catálogo de juegos | HU-10 a HU-12 y HU-34 | 13 |
| E3 — Partidas | HU-13 a HU-23 y HU-35 | 37 |
| E4 — Tabla de posiciones y estadísticas | HU-24 a HU-28 | 12 |
| Transversales | HU-29 y HU-30 | 4 |
| **Total** | **34 historias** | **95** |

---

## E1 — Usuarios y grupos

### HU-01 · Registrarme e ingresar con email y contraseña · 3 pts
**Como** persona que quiere usar la app, **quiero** crear una cuenta con mi email y una contraseña **para** poder ingresar y que mis datos queden guardados.
- [ ] **Dado** que no tengo cuenta, **cuando** completo nombre, email y contraseña válidos, **entonces** se crea mi cuenta y quedo con la sesión iniciada.
- [ ] **Dado** que ya existe una cuenta con ese email, **cuando** intento registrarme, **entonces** veo un error que me lo indica.
- [ ] **Dado** que la contraseña tiene menos de 8 caracteres, **cuando** intento registrarme, **entonces** veo un error y no se crea la cuenta.
- [ ] **Dado** que tengo cuenta, **cuando** ingreso email y contraseña correctos, **entonces** inicio sesión; y si son incorrectos, veo un error que no dice cuál de los dos falló.
- [ ] **Dado** que tengo la sesión iniciada, **cuando** toco "Cerrar sesión", **entonces** salgo de la app.

### HU-02 · Ingresar con Google · 2 pts
**Como** persona que quiere usar la app, **quiero** entrar con mi cuenta de Google **para** no tener que crear otra contraseña.
- [ ] **Dado** que no tengo cuenta, **cuando** elijo "Continuar con Google" y autorizo, **entonces** se crea mi cuenta con mi nombre y email de Google, y quedo con la sesión iniciada.
- [ ] **Dado** que ya entré antes con Google, **cuando** vuelvo a elegirlo, **entonces** ingreso a mi misma cuenta.
- [ ] **Dado** que cancelo la autorización en Google, **cuando** vuelvo a la app, **entonces** sigo en la pantalla de ingreso, sin errores.
- [ ] **Dado** que ya tengo cuenta con email y contraseña, **cuando** entro con Google usando el mismo email, **entonces** ingreso a esa misma cuenta (se vinculan automáticamente, porque Google ya verificó el email).
  - Decisión (ADR-0005): Better Auth solo vincula si el email de la cuenta con contraseña ya está verificado en CasiGano. Hasta que exista la verificación de email, la app avisa: *"Ya tenés una cuenta con ese email. Ingresá con tu email y contraseña."* Con la HU-31 (verificar el email) la vinculación queda completa.

### HU-03 · Recuperar mi contraseña · 3 pts
**Como** usuario que se olvidó la contraseña, **quiero** recibir un mail para crear una nueva **para** no perder mi cuenta.
- [ ] **Dado** que ingreso el email de mi cuenta, **cuando** pido recuperar la contraseña, **entonces** recibo un mail con un link para elegir una nueva.
- [ ] **Dado** que ingreso un email que no tiene cuenta, **cuando** pido recuperar, **entonces** veo el mismo mensaje de "si el email existe, te mandamos un mail" (para no revelar qué emails están registrados).
- [ ] **Dado** que el link tiene más de 1 hora o ya se usó, **cuando** lo abro, **entonces** veo que venció y puedo pedir uno nuevo.

### HU-31 · Verificar mi email · 3 pts
> Agregada el 2026-12-11 a partir de la HU-02 (ver ADR-0005).

**Como** usuario que se registró con email y contraseña, **quiero** confirmar mi email **para** demostrar que es mío y poder entrar también con Google a la misma cuenta.
- [ ] **Dado** que me registro con email y contraseña, **cuando** se crea mi cuenta, **entonces** recibo un mail con un link para verificar mi email.
- [ ] **Dado** que abro el link dentro de las 24 horas, **cuando** se carga, **entonces** mi email queda verificado y veo una confirmación.
- [ ] **Dado** que el link venció o ya se usó, **cuando** lo abro, **entonces** veo que no sirve y puedo pedir otro.
- [ ] **Dado** que mi email está verificado, **cuando** entro con Google con ese mismo email, **entonces** ingreso a mi misma cuenta (criterio 4 de la HU-02).
- [ ] **Dado** que todavía no verifiqué mi email, **cuando** uso la app, **entonces** puedo usarla igual y veo un aviso para verificarlo (con la opción de reenviar el mail). Lo decidió Santi el 2026-12-11: así no frenamos a nadie en el primer uso.

### HU-04 · Crear un grupo · 2 pts
**Como** usuario, **quiero** crear un grupo con un nombre **para** empezar a registrar las partidas con mis amigos.
- [ ] **Dado** que tengo la sesión iniciada, **cuando** creo un grupo con un nombre, **entonces** el grupo se crea, quedo como **administrador** y se me crea mi jugador en ese grupo.
- [ ] **Dado** que dejo el nombre vacío, **cuando** intento crear el grupo, **entonces** veo un error.
- [ ] **Dado** que todavía no estoy en ningún grupo, **cuando** entro a la app, **entonces** me invita a crear uno o a unirme con un link.

### HU-32 · Cambiarle el nombre a un grupo · 1 pt
> Agregada el 2026-12-11, al probar la HU-04. Santi decidió hacerla junto con la HU-04 (mismo PR), porque es chica.

**Como** administrador de un grupo, **quiero** cambiarle el nombre **para** corregirlo si lo escribí mal o si el grupo cambia.
- [ ] **Dado** que soy administrador, **cuando** cambio el nombre del grupo, **entonces** se guarda y lo ven todos los miembros.
- [ ] **Dado** que dejo el nombre vacío, **cuando** intento guardarlo, **entonces** veo un error.
- [ ] **Dado** que soy miembro pero no administrador, **cuando** entro al grupo, **entonces** no veo la opción de cambiar el nombre.

### HU-33 · Cambiarle el nombre a un jugador invitado · 1 pt
> Agregada el 2026-12-11, al probar la HU-08. Santi decidió hacerla junto con la HU-08 (mismo PR), porque es chica. Sacar a un invitado del grupo no va acá: es "desactivar", en la HU-09.

**Como** administrador de un grupo, **quiero** cambiarle el nombre a un jugador invitado **para** corregirlo si lo escribí mal.
- [ ] **Dado** que soy administrador, **cuando** le cambio el nombre a un invitado, **entonces** se guarda y aparece así en la lista de jugadores.
- [ ] **Dado** que el nombre nuevo ya lo tiene otro jugador del grupo (sin importar mayúsculas, espacios ni acentos), **cuando** intento guardarlo, **entonces** veo un error.
- [ ] **Dado** que el jugador tiene cuenta, **cuando** veo la lista, **entonces** no aparece la opción de cambiarle el nombre (su nombre sale de su usuario).
- [ ] **Dado** que soy miembro pero no administrador, **cuando** entro al grupo, **entonces** no veo la opción.

### HU-05 · Invitar amigos con un link · 3 pts
**Como** administrador de un grupo, **quiero** generar un link de invitación **para** pasárselo a mis amigos por WhatsApp.
- [ ] **Dado** que soy administrador, **cuando** genero una invitación, **entonces** obtengo un link que puedo copiar o compartir.
- [ ] **Dado** que el link tiene más de 7 días, **cuando** alguien lo abre, **entonces** ve que venció.
- [ ] **Dado** que soy miembro pero no administrador, **cuando** entro al grupo, **entonces** no veo la opción de invitar.

### HU-06 · Unirme a un grupo y elegir mi jugador · 5 pts
**Como** persona que recibió una invitación, **quiero** unirme al grupo y, si ya jugaba como invitado, quedarme con mi historial **para** no perder mis partidas.
- [ ] **Dado** que abro un link válido sin tener cuenta, **cuando** me registro o ingreso, **entonces** vuelvo a la invitación para aceptarla.
- [ ] **Dado** que el grupo tiene jugadores invitados sin cuenta, **cuando** acepto la invitación, **entonces** la app me pregunta "¿Sos alguno de estos jugadores?".
- [ ] **Dado** que elijo un jugador invitado, **cuando** confirmo, **entonces** ese jugador queda vinculado a mi cuenta con todas sus partidas.
- [ ] **Dado** que elijo "No, soy nuevo", **cuando** confirmo, **entonces** se me crea un jugador nuevo con mi nombre.
- [ ] **Dado** que elijo "No, soy nuevo" y ya hay un jugador con mi nombre en el grupo (sin importar mayúsculas, espacios ni acentos), **cuando** confirmo, **entonces** la app me pide que elija otro nombre para ese grupo (por ejemplo, "Tomi G."). (Decidido por Santi el 2026-12-11.)
- [ ] **Dado** que ya soy miembro del grupo, **cuando** abro el link, **entonces** voy directo al grupo.

### HU-07 · Gestionar administradores · 2 pts
**Como** administrador, **quiero** nombrar a otros miembros como administradores o quitarles el rol **para** que no dependa todo de mí.
- [ ] **Dado** que soy administrador, **cuando** nombro administrador a un miembro, **entonces** pasa a tener los permisos de administrador.
- [ ] **Dado** que soy el **único** administrador, **cuando** intento quitarme el rol, **entonces** la app no me deja y me explica por qué.

### HU-08 · Agregar jugadores invitados · 2 pts
**Como** administrador, **quiero** agregar al grupo jugadores que no tienen cuenta **para** poder incluirlos en las partidas.
- [ ] **Dado** que soy administrador, **cuando** agrego un jugador con un nombre, **entonces** aparece en la lista de jugadores del grupo como "invitado".
- [ ] **Dado** que ya existe un jugador con ese nombre en el grupo, **cuando** intento agregarlo, **entonces** veo un error.

### HU-09 · Ver y gestionar los integrantes del grupo · 3 pts
**Como** integrante de un grupo, **quiero** ver quiénes son los miembros y los jugadores **para** saber quién está; y como administrador, poder sacar a alguien.
- [ ] **Dado** que estoy en un grupo, **cuando** entro a "Integrantes", **entonces** veo los miembros (con su rol) y los jugadores invitados.
- [ ] **Dado** que soy administrador, **cuando** saco a un miembro, **entonces** deja de tener acceso al grupo y su jugador queda desactivado, sin perder sus partidas.
- [ ] **Dado** que soy administrador, **cuando** desactivo un jugador invitado, **entonces** deja de aparecer al armar partidas, pero sus partidas siguen contando.

---

## E2 — Catálogo de juegos

### HU-10 · Buscar un juego y agregarlo desde BGG · 5 pts
**Como** miembro de un grupo, **quiero** buscar un juego por nombre y, si no está en la app, traerlo de BoardGameGeek **para** no cargar los juegos a mano.
- [ ] **Dado** que busco un nombre, **cuando** el juego ya está en el catálogo, **entonces** lo veo en los resultados.
- [ ] **Dado** que no está en el catálogo, **cuando** busco en BGG, **entonces** veo los resultados de BGG con nombre y año.
- [ ] **Dado** que elijo un resultado de BGG, **cuando** lo agrego, **entonces** se guardan en nuestra base el nombre, imagen, año, mínimo y máximo de jugadores y duración, y queda disponible para todos.
- [ ] **Dado** que el juego ya existe con ese ID de BGG, **cuando** intento agregarlo, **entonces** no se duplica: se usa el existente.
- [ ] **Dado** que BGG no responde, **cuando** busco, **entonces** veo un mensaje claro y los juegos que ya están en el catálogo siguen disponibles.
  - Decisión (2026-12-14): cualquier miembro de un grupo puede agregar juegos al catálogo, no solo los administradores. Agregar no rompe nada: el juego no se duplica y los datos vienen de BGG.

### HU-11 · Ver la ficha de un juego · 2 pts
**Como** usuario, **quiero** ver la ficha de un juego **para** conocer sus datos.
- [ ] **Dado** que abro un juego, **cuando** se carga la ficha, **entonces** veo imagen, nombre, año, jugadores, duración y categoría.
- [ ] **Dado** que el juego viene de BGG, **cuando** veo la ficha, **entonces** hay un link a su página en BGG y el logo **"Powered by BGG"** (condición de uso de la API).
  - Decisión (2026-12-14): la ficha es una página propia (`/grupos/[id]/juegos/[juego]`), así funciona el "atrás" del celular y después se suman "Nueva partida" y la tabla de ese juego. En la pestaña Juegos, el catálogo se ve como una grilla de tapas y cada tapa abre la ficha.

### HU-12 · Asignar la categoría de un juego · 3 pts
**Como** miembro de un grupo, **quiero** que cada juego tenga su categoría (competitivo, por equipos o cooperativo) **para** que la app sepa cómo cargar el resultado.
- [ ] **Dado** que agrego un juego que BGG marca como cooperativo o por equipos, **cuando** se guarda, **entonces** la categoría se completa sola.
- [ ] **Dado** que BGG no lo informa, **cuando** agrego el juego, **entonces** la categoría por defecto es "competitivo".
- [ ] **Dado** que veo la ficha de un juego, **cuando** miro su categoría, **entonces** no la puedo cambiar: cómo se juega cada vez se elige al armar la partida (HU-13).
- [ ] **Dado** que estoy en Juegos, **cuando** elijo una categoría en el filtro, **entonces** veo solo los juegos de esa categoría (también mientras busco).
  - Decisión (2026-12-14): la categoría queda fija en el juego (el catálogo es compartido: cambiarla afectaría a todos los grupos). Cada partida elige su modo, y viene marcada la categoría del juego. El filtro por categoría entra ya, porque el catálogo va a ir creciendo.

### HU-34 · Los juegos de mi grupo · 3 pts
**Como** miembro de un grupo, **quiero** ver solo los juegos de mi grupo y poder sacar los que no jugamos **para** que la lista no se llene con los juegos que cargan otros grupos.
- [ ] **Dado** que entro a Juegos, **cuando** se carga la lista, **entonces** veo solo los juegos de mi grupo.
- [ ] **Dado** que busco un juego que otro grupo ya cargó, **cuando** aparece como "Ya está en CasiGano", **entonces** lo sumo a mi grupo con un toque, sin pedírselo a BGG.
- [ ] **Dado** que busco un juego que nadie cargó, **cuando** lo agrego desde BGG, **entonces** queda en el catálogo compartido y en la lista de mi grupo.
- [ ] **Dado** que estoy en la ficha de un juego de mi grupo, **cuando** toco "Sacar del grupo" y confirmo, **entonces** deja de aparecer en mi lista, pero sigue en el catálogo y en las partidas que ya jugamos.
- [ ] **Dado** que saqué un juego por error, **cuando** lo vuelvo a buscar, **entonces** lo sumo de nuevo.
- [ ] **Dado** que hoy el catálogo no guarda qué grupo agregó cada juego, **cuando** se pasa a listas por grupo, **entonces** los juegos que ya están quedan en el grupo de Santi.
  - Decisión (2026-12-14): el catálogo sigue siendo compartido por debajo (cada juego se baja de BGG una sola vez), pero cada grupo ve su lista. No hay una pantalla con todos los juegos de la app: el catálogo compartido aparece solo al buscar. Nunca se borra un juego del catálogo, porque lo usan otros grupos y las partidas. Va primera en el Sprint 3, antes de la HU-13: "Nueva partida" elige el juego de esta lista.
  - Decisión (2026-12-14): cualquier miembro puede sacar un juego del grupo, como pasa al agregar. Sacarlo no rompe nada y se vuelve a sumar en un toque.

---

## E3 — Partidas

### HU-13 · Armar una partida · 5 pts
**Como** administrador, **quiero** elegir el juego y los jugadores **para** preparar la partida antes de empezar a jugar.
- [ ] **Dado** que armo una partida, **cuando** elijo el juego, **entonces** veo los juegos del grupo (HU-34), primero los que **más juega**, y abajo un buscador.
- [ ] **Dado** que elegí un juego, **cuando** elijo a los jugadores activos del grupo, **entonces** la app valida que la cantidad esté entre el mínimo y el máximo del juego.
- [ ] **Dado** que la cantidad no es válida, **cuando** intento continuar, **entonces** veo un error que dice cuántos jugadores permite el juego.
- [ ] **Dado** que elegí un juego, **cuando** armo la partida, **entonces** elijo cómo la jugamos esa vez: competitivo, por equipos o cooperativo. Viene marcada la categoría del juego. (Decidido por Santi el 2026-12-14.)
- [ ] **Dado** que la partida es por equipos, **cuando** elijo a los jugadores, **entonces** los reparto en equipos. Se separó en la **HU-35** (decidido por Santi el 2026-12-15).
- [ ] **Dado** que un jugador ya está en otra partida en curso, **cuando** lo elijo, **entonces** la app me avisa ("Tomi ya está jugando Catan. Finalizala o cancelala antes") y no me deja sumarlo. Se puede tener más de una partida en curso, pero sin jugadores repetidos. (Decidido por Santi el 2026-12-14.)
- [ ] **Dado** que la partida está armada, **cuando** la guardo, **entonces** queda en estado "en preparación".

### HU-35 · Repartir en equipos · 3 pts
> Agregada el 2026-12-15, en la planning del Sprint 3. Se separó de la HU-13: con los equipos adentro, la HU-13 estaba más cerca de 8 puntos que de 5, y para la juntada del 22 no hacen falta (se juegan solo juegos competitivos). Va junto con la HU-16.

**Como** administrador, **quiero** repartir a los jugadores en equipos al armar una partida por equipos **para** después cargar en qué posición quedó cada equipo.
- [ ] **Dado** que armo una partida en modo "por equipos", **cuando** elijo a los jugadores, **entonces** los reparto en dos o más equipos.
- [ ] **Dado** que un equipo quedó sin jugadores, **cuando** intento guardar, **entonces** veo un error.
- [ ] **Dado** que un jugador ya está en un equipo, **cuando** lo paso a otro, **entonces** deja de estar en el primero (cada jugador está en un solo equipo).

### HU-14 · Comenzar una partida · 3 pts
**Como** administrador, **quiero** tocar "Comenzar" **para** que quede registrado cuándo empezó y cómo está armada la mesa.
- [ ] **Dado** que la partida está en preparación, **cuando** toco "Comenzar", **entonces** elijo quién arranca y el orden en que se juega (arrastrando o con "Sortear quién arranca").
- [ ] **Dado** que quiero, **cuando** ordeno la mesa, **entonces** puedo elegir un color para cada jugador; un color que ya eligió otro no se puede repetir. Es opcional.
- [ ] **Dado** que ordené la mesa, **cuando** toco "Empezar a jugar", **entonces** pasa a "en curso" y se guardan la hora de inicio, el lugar de cada uno y su color.
- [ ] **Dado** que la partida está en curso, **cuando** cambio el orden desde su menú, **entonces** se guarda el nuevo orden.

### HU-15 · Finalizar una partida competitiva · 5 pts
**Como** administrador, **quiero** cargar las posiciones al terminar **para** que se sumen los puntos de cada uno.
- [ ] **Dado** que la partida está en curso, **cuando** cargo la posición de cada jugador y toco "Finalizar", **entonces** pasa a "finalizada" y se guarda la hora de fin.
- [ ] **Dado** que cargo las posiciones, **cuando** finalizo, **entonces** cada jugador suma **N − posición + 1** puntos (con 4: 4, 3, 2, 1).
- [ ] **Dado** que hay un empate, **cuando** pongo a dos jugadores en la misma posición, **entonces** se saltean las siguientes (1, 1, 3, 4) y se reparten los puntos redondeando para abajo (3, 3, 2, 1).
- [ ] **Dado** que quiero anotar el puntaje del juego (ej. puntos de victoria), **cuando** lo cargo, **entonces** se guarda, pero no cambia los puntos de tabla.
- [ ] Los cálculos de puntos y empates tienen **tests unitarios**.

### HU-16 · Finalizar una partida por equipos · 3 pts
**Como** administrador, **quiero** cargar en qué posición quedó cada equipo **para** que sus integrantes sumen puntos.
- [ ] **Dado** que la partida es por equipos, **cuando** cargo la posición de cada equipo, **entonces** cada integrante suma los puntos de su equipo, contando los equipos como si fueran jugadores (en un 2 vs 2: 2 y 1).
- [ ] Los empates entre equipos siguen la misma regla que entre jugadores.

### HU-17 · Finalizar una partida cooperativa · 2 pts
**Como** administrador, **quiero** cargar si ganamos o perdimos **para** registrar el resultado de un juego cooperativo.
- [ ] **Dado** que la partida es cooperativa, **cuando** finalizo, **entonces** elijo "Ganamos" o "Perdimos" y no se cargan posiciones.
- [ ] **Dado** que se finalizó, **cuando** se guarda, **entonces** no suma puntos de tabla.

### HU-18 · Cancelar una partida · 1 pt
**Como** administrador, **quiero** cancelar una partida que no se terminó **para** que no quede colgada.
- [ ] **Dado** que la partida está en preparación o en curso, **cuando** la cancelo, **entonces** pasa a "cancelada" y no cuenta para nada.

### HU-19 · Aviso de partida sin terminar · 2 pts
**Como** administrador, **quiero** que la app me avise si quedó una partida en curso **para** acordarme de cerrarla.
- [ ] **Dado** que hay una partida en curso, **cuando** entro al grupo, **entonces** veo un aviso con accesos a "Finalizar" y "Cancelar".

### HU-20 · Cargar una partida ya jugada · 3 pts
**Como** administrador, **quiero** cargar una partida que no se registró en el momento **para** que igual cuente.
- [ ] **Dado** que elijo "Cargar partida ya jugada", **cuando** completo juego, jugadores, fecha y resultado, **entonces** se crea directamente como "finalizada", sin horas de inicio y fin.
- [ ] **Dado** que elijo una fecha futura, **cuando** intento guardar, **entonces** veo un error.
- [ ] Los puntos se calculan igual que en HU-15, HU-16 y HU-17.

### HU-21 · Corregir una partida · 5 pts
**Como** administrador, **quiero** corregir una partida mal cargada **para** que la tabla sea correcta.
- [ ] **Dado** que la partida está finalizada, **cuando** cambio posiciones, jugadores o fecha, **entonces** se recalculan los puntos de tabla.
- [ ] **Dado** que corregí una partida, **cuando** se guarda, **entonces** queda en el **registro de cambios** quién la modificó, cuándo y qué cambió.
- [ ] **Dado** que veo la partida, **cuando** fue corregida, **entonces** veo una marca de "editada" y puedo ver el historial de cambios.

### HU-22 · Borrar y recuperar una partida · 2 pts
**Como** administrador, **quiero** borrar una partida cargada por error, y poder recuperarla **para** no perder datos por accidente.
- [ ] **Dado** que borro una partida, **cuando** confirmo, **entonces** deja de contar para la tabla y el historial, y queda en el registro de cambios.
- [ ] **Dado** que entro a "Partidas borradas", **cuando** recupero una, **entonces** vuelve a contar como antes.

### HU-23 · Ver el historial de partidas · 3 pts
**Como** integrante del grupo, **quiero** ver todas las partidas **para** recordar qué jugamos y quién ganó.
- [ ] **Dado** que entro al historial, **cuando** se carga, **entonces** veo las partidas de la más nueva a la más vieja, con juego, fecha y ganador o ganadores.
- [ ] **Dado** que abro una partida, **cuando** veo el detalle, **entonces** veo posiciones, puntos, puntaje del juego y duración (si tiene).
- [ ] **Dado** que hay muchas partidas, **cuando** bajo hasta el final, **entonces** se cargan más (no todas de una).

---

## E4 — Tabla de posiciones y estadísticas

### HU-24 · Tabla de posiciones general · 3 pts
**Como** integrante del grupo, **quiero** ver la tabla de posiciones **para** saber quién es el que más gana.
- [ ] **Dado** que entro a la tabla, **cuando** se carga, **entonces** veo cada jugador con puntos totales, victorias y partidas jugadas, ordenado por puntos.
- [ ] Solo cuentan partidas competitivas y por equipos **finalizadas y no borradas**.
- [ ] **Dado** que dos jugadores tienen los mismos puntos, **cuando** se ordena la tabla, **entonces** va primero el que tiene más victorias, y si también empatan en victorias, el que jugó menos partidas.

### HU-25 · Tabla de posiciones por juego · 2 pts
**Como** integrante del grupo, **quiero** filtrar la tabla por juego **para** saber quién es el mejor en Catan.
- [ ] **Dado** que estoy en la tabla, **cuando** elijo un juego, **entonces** veo la tabla calculada solo con las partidas de ese juego.

### HU-26 · Resultados de los cooperativos · 2 pts
**Como** integrante del grupo, **quiero** ver cuántas veces ganamos y perdimos en los cooperativos **para** saber cómo nos va como equipo.
- [ ] **Dado** que hay partidas cooperativas, **cuando** entro a su sección, **entonces** veo por juego cuántas se ganaron y cuántas se perdieron.

### HU-27 · Juegos más jugados · 2 pts
**Como** integrante del grupo, **quiero** ver qué juegos jugamos más **para** saber cuáles son los favoritos del grupo.
- [ ] **Dado** que entro a estadísticas, **cuando** se carga, **entonces** veo los juegos ordenados por cantidad de partidas finalizadas.

### HU-28 · Perfil de un jugador · 3 pts
**Como** integrante del grupo, **quiero** ver el perfil de cada jugador **para** conocer sus números.
- [ ] **Dado** que abro un jugador, **cuando** se carga su perfil, **entonces** veo partidas jugadas, puntos, victorias, su juego favorito (el que más jugó) y su mejor juego (donde más puntos promedio suma).
- [ ] **Dado** que el jugador jugó menos de 3 partidas de un juego, **cuando** se calcula su "mejor juego", **entonces** ese juego no se tiene en cuenta.

---

## Transversales

### HU-29 · Instalar la app en el celular · 2 pts
**Como** usuario, **quiero** instalar la app en mi celular **para** abrirla desde un ícono como cualquier otra app.
- [ ] **Dado** que entro desde el celular, **cuando** elijo "Agregar a la pantalla de inicio", **entonces** se instala con el ícono y el nombre de la app, y se abre en pantalla completa.

### HU-30 · Cambiar entre mis grupos · 2 pts
**Como** usuario que está en más de un grupo, **quiero** elegir en qué grupo estoy **para** ver las partidas y tablas de cada uno por separado.
- [ ] **Dado** que estoy en varios grupos, **cuando** elijo uno, **entonces** todo lo que veo (partidas, tabla, integrantes) es de ese grupo.
- [ ] **Dado** que vuelvo a abrir la app, **cuando** entro, **entonces** estoy en el último grupo que usé.

---

## Propuesta para el Sprint 1 (14 al 20 de diciembre)
> En la planning del 2026-12-11 se ajustó: el sprint va del 11 al 20, con HU-01, HU-02 y HU-04 comprometidas y HU-08 si sobra tiempo. Ver `docs/sprints/sprint-01.md`.

**Objetivo:** poder entrar a la app desplegada y tener nuestro grupo armado.

| Historia | Puntos |
|---|---|
| HU-01 · Registrarme e ingresar con email y contraseña | 3 |
| HU-02 · Ingresar con Google | 2 |
| HU-04 · Crear un grupo | 2 |
| HU-08 · Agregar jugadores invitados | 2 |
| **Total** | **9** |

Es una semana con dos finales (lunes y viernes), así que el sprint es chico a propósito. Además, es el primero: todavía no conocemos la velocidad real. Si sobra tiempo, se suma **HU-05** (invitar con un link). La recuperación de contraseña (HU-03) va en el Sprint 2, porque necesita el servicio de mails configurado.

**Condición para arrancar:** el Sprint 1 empieza con el setup técnico del Sprint 0 terminado (proyecto Next.js, base de datos, CI y deploy funcionando). Si no se llega, lo que falte de ese setup pasa primero al Sprint 1.

## Fuera del backlog del MVP
Las ideas de la tabla "Futuro" del documento de alcance (dados de Catan, tiempo real, ELO, etc.) **no** se cargan como historias todavía. Se cargan cuando el MVP esté cerca de terminarse, así el tablero no se llena de cosas que no se van a hacer pronto.
