# Visión del producto

> Estado: cerrada (v3). Se revisa si cambia algo del producto.

**CasiGano** es una aplicación para grupos de amigos que quieran tener un registro de sus partidas de juegos de mesa: quiénes ganaron, qué pasó en cada partida y una tabla de quién es el más ganador en cada juego.

## Elevator pitch
Para **grupos de amigos fanáticos de los juegos de mesa** que quieren llevar un control y registro de sus juegos y partidas, **CasiGano** es una **app web pensada para el celular** que permite cargar cada partida en segundos y ver quién gana más, en qué juego y contra quién. A diferencia de anotarlo en el grupo de WhatsApp, en papel o confiar en la memoria del más mentiroso del grupo, guarda el historial **de todo el grupo en un solo lugar compartido** y lo convierte en rankings y estadísticas que todos pueden ver.

**Diferencial:** el foco está en lo **grupal**. Tiene que ser fácil de usar en medio de una juntada de amigos. Cada jugador también tiene su parte individual (sus estadísticas, su historial), pero el centro es el grupo.

## Nombre
**CasiGano**, con el slogan **"Acá no hay amigos."** Lo eligió el grupo el 2026-12-10 ([#35](https://github.com/SantiBertola/BoardGames/issues/35)).
- "Casi gano" es lo que dice de sí mismo el que perdió ("¡uff, casi gano!"): le pone humor a la derrota, que en una app de rankings es lo que más pasa. El slogan es lo que se dice en cualquier mesa y remata el chiste en una app que es, justamente, para amigos.
- Se escribe **CasiGano**, sin tilde, porque es primera persona: lo dice uno de sí mismo, no otro sobre vos ("casi ganó"). La G mayúscula ayuda a que no se lea como "casino" ni parezca una app de apuestas.
- Otras opciones que se charlaron: ¿Quién Ganó? (fue el nombre provisorio), EnRacha, La Revancha, La Juntada y Viciados.
- No encontramos otra app con ese nombre en Google Play ni en la App Store.
- En URLs y nombres técnicos se escribe `casigano`. El repo, el paquete y los proyectos de Vercel y Google Cloud siguen llamándose `BoardGames` / `board-games` como nombre técnico.

## Problema
Hoy anotamos las partidas en el grupo de WhatsApp, pero entre tantos mensajes siempre algo se pierde, y no hay forma de sacar conclusiones de esos datos. Entonces:
- No sabemos quién es el que más gana, ni en general ni en cada juego.
- Las discusiones del tipo "yo te gané la última" no se pueden resolver.
- No sabemos qué juegos jugamos más y cuáles quedan juntando polvo.
- Buscar un resultado viejo implica scrollear el chat.

## Usuarios

| Tipo de usuario | Qué quiere lograr | ¿Es del MVP? |
|---|---|---|
| Miembro del grupo | Ver las partidas, los rankings y el historial del grupo, y sus propias estadísticas | Sí |
| Administrador del grupo | Todo lo del miembro, más: cargar partidas, gestionar los juegos del grupo, invitar o quitar miembros y nombrar a otros administradores. Un grupo puede tener varios administradores | Sí |
| Jugador invitado (sin cuenta) | Figurar en las partidas que jugó aunque no use la app, y poder quedarse con su historial si después se registra | Sí (como jugador, no como usuario) |
| Cualquier persona que quiera crear su grupo | Crear su propio grupo y usarlo sin ayuda | No, queda para más adelante. El diseño lo contempla desde el día 1 |

**Corrección de partidas:** los administradores pueden editar o borrar una partida. Queda registrado quién la modificó y cuándo, y "borrar" en realidad la oculta, así se puede recuperar.

**Permisos durante la partida:** un administrador crea, comienza y finaliza la partida. Mientras está en curso, cualquier participante con cuenta puede registrar eventos, como las tiradas de dados.

## Objetivos del producto
1. Que nuestro grupo registre en la app todas sus partidas durante al menos un mes seguido.
2. Que cargar una partida desde el celular lleve menos de 1 minuto.
3. Que cualquiera del grupo pueda ver en todo momento el ranking general y el de cada juego.

El MVP se dimensiona para nuestro grupo (4 personas, aproximadamente una juntada por semana), pero **ni la cantidad de jugadores ni la frecuencia pueden ser un límite del diseño**.

## Qué NO es la app
- No es una app para jugar juegos de mesa online: registra partidas jugadas en persona.
- No es una red social abierta: los grupos son privados, al menos por ahora.
- No es una enciclopedia de juegos: el catálogo se arma con datos de BoardGameGeek y va creciendo con los juegos que la gente busca y juega.
- No calcula puntajes ni aplica las reglas de cada juego: se carga el resultado final.
- No maneja apuestas ni nada que tenga que ver con plata.
- No es un negocio, por ahora: la app es **gratuita**, sin publicidad ni funciones pagas. Si algún día crece lo suficiente como para lanzarla en serio, se replantea (por ejemplo, la licencia de BGG solo permite uso no comercial).
- Por ahora no es una app nativa de Play Store o App Store.
- Por ahora no funciona sin conexión: para cargar partidas hace falta internet.

## Plataforma
Web pensada primero para el celular (mobile-first), que se pueda instalar en el teléfono como PWA, o sea, que se abra desde un ícono igual que una app.
- **Momento de uso principal:** la partida se arma en la app **antes de empezar a jugar** y se cierra al terminar, todo en la mesa y desde el celular. Tiene que ser rápido y fácil.
- **Consulta de rankings y estadísticas:** desde el celular o la compu, en cualquier momento.
- **Conexión:** en el MVP se necesita internet. El modo sin conexión queda como idea a futuro.
- Una app nativa para Android o iOS queda para el futuro, si hace falta.

## Flujo principal
1. El grupo se junta a jugar.
2. Un administrador crea la partida y **elige el juego** (por ejemplo, Catan).
3. **Elige quiénes juegan** entre los jugadores del grupo. La app valida que la cantidad respete el mínimo y el máximo de jugadores del juego.
4. Toca **"Comenzar partida"**. Desde ese momento la partida queda "en curso" y se registra la hora de inicio.
5. Al terminar, toca **"Finalizar"** y carga el resultado: posiciones, puntajes, ganador o ganadores. Se registra la hora de fin, así de paso sabemos cuánto duró cada partida.

**Cargar partida ya jugada:** si nadie la comenzó en la app (porque se olvidaron o no había señal), un administrador puede cargarla después, de una sola vez: juego, jugadores, fecha y resultado. Cuenta para el ranking igual que cualquier otra partida, pero no tiene duración ni eventos (como las tiradas de dados).

## Supuestos y riesgos

| Supuesto / riesgo | Cómo lo validamos o mitigamos |
|---|---|
| Supuesto: los amigos van a cargar las partidas | Que cargar sea muy rápido, y probarlo con el grupo apenas haya una versión usable |
| Supuesto: contar victorias es justo para todos los juegos | Contemplar empates, equipos, cooperativos y cantidad de jugadores en el modelo de dominio. Más adelante, un ranking tipo ELO |
| Riesgo: querer agregar todo antes de terminar el MVP | Backlog priorizado: las ideas nuevas van a "Futuro" y no entran al sprint en curso |
| Riesgo: poco tiempo disponible (facu, laburo) | Sprints cortos con objetivos chicos y alcanzables |
| Riesgo: si carga una sola persona, el resto se desengancha | Un grupo puede tener varios administradores. En el nuestro, todos pueden serlo |
| Riesgo: cargar mal una partida (ganador equivocado) | Que los administradores puedan corregirla, dejando registro del cambio |
| Riesgo: depender de una API externa de juegos (cambios, límites, condiciones de uso) | Guardar una copia propia de cada juego que se importa; la app sigue andando aunque la API falle |
| Riesgo: el registro desde varios celulares a la vez (tiempo real) suma complejidad técnica | Dejarlo fuera del MVP, pero tenerlo en cuenta al elegir el stack (ADR-0001) |
| Riesgo: costos de hosting si la app crece | Arrancar con planes gratuitos y monitorear el uso |

## Ideas a futuro
Se pasan al documento de alcance del MVP, en la sección "Futuro":
- **Estadísticas específicas por juego**, empezando por Catan: registrar cada tirada de dados durante una partida en curso y ver qué números salen más, por partida, por jugador y en general. El grupo elige en cada partida cómo registrar: **un solo anotador** carga todas las tiradas, o **cada jugador desde su celular** carga las suyas. En ese caso todos ven las estadísticas actualizadas en tiempo real.
- Cualquier persona puede crear su grupo y usar la app sin ayuda.
- Modo sin conexión: cargar partidas sin internet y que se sincronicen después.
- Ranking tipo ELO, que tenga en cuenta contra quién ganaste.
- Estadísticas cara a cara: "¿quién le gana más a quién?".
- Logros y medallas ("ganó 5 seguidas", "probó 10 juegos distintos").
- Fotos de cada partida.
- Notificaciones ("Juan cargó una partida de Catan").
