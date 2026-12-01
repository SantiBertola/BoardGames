# ADR-0003: Base de datos

- **Estado:** Aceptado
- **Fecha:** 2026-12-01

## Contexto
- El modelo de dominio es **muy relacional**: usuarios, membresías, grupos, jugadores, partidas, participaciones y equipos, todos relacionados entre sí.
- Las consultas más importantes son **agregaciones**: sumar puntos por jugador, contar victorias, juegos más jugados, filtrar por juego o por grupo.
- Hay reglas que la base tiene que garantizar: un jugador una sola vez por partida, un ID de BGG único, un nombre de jugador único dentro del grupo.
- El esquema va a cambiar con el tiempo, así que hacen falta **migraciones** versionadas.
- El hosting tiene que ser gratuito al principio.

## Alternativas consideradas

### Opción A: Relacional (PostgreSQL)
- ✅ Encaja perfecto con un modelo relacional: claves foráneas, restricciones de unicidad y transacciones.
- ✅ Las estadísticas salen con SQL (`SUM`, `COUNT`, `GROUP BY`).
- ✅ Es el estándar de la industria y se ve en la facultad.
- ✅ Hay varios hostings gratuitos (Neon, Supabase).
- ❌ Hay que diseñar y migrar el esquema, aunque Prisma lo simplifica.

### Opción B: Documental (MongoDB)
- ✅ Esquema flexible.
- ❌ Las relaciones y las estadísticas cruzadas se vuelven más difíciles y propensas a errores.
- ❌ La integridad (unicidades, referencias) queda más a cargo del código.

### Opción C: Backend como servicio (Firebase / Firestore)
- ✅ Muy rápido para arrancar, con tiempo real incluido.
- ❌ El modelo NoSQL complica las estadísticas y las relaciones.
- ❌ Mucha dependencia de un proveedor.

## Decisión
**PostgreSQL**, accedido con **Prisma** (ORM y migraciones), alojado en **Neon** (plan gratuito).

Detalles:
- **Migraciones** con Prisma Migrate, versionadas en el repo.
- **Restricciones en la base**, no solo en el código: claves foráneas, `UNIQUE` (ID de BGG; jugador + partida; nombre de jugador + grupo).
- **Borrado lógico**: las partidas tienen un campo `eliminada`, y los jugadores un campo `activo`.
- Los **puntos de tabla** se guardan en la participación al finalizar la partida (decisión del modelo de dominio). Las tablas de posiciones se calculan con consultas.
- Si las estadísticas se ponen lentas con muchos datos, se agregan índices o vistas materializadas. No hace falta para el MVP.

**Por qué Neon y no Supabase:** Supabase también es PostgreSQL y trae autenticación y tiempo real, que nos serviría para los dados. Pero en el plan gratuito, si el proyecto pasa una semana sin uso se pausa y hay que reactivarlo a mano, y con una juntada por semana estaríamos justo en el límite. Cuando llegue la épica de tiempo real se evalúa un servicio para eso, sin tener que mover la base.

## Consecuencias
- ✅ La integridad de los datos queda garantizada por la base.
- ✅ Prisma genera los tipos de TypeScript a partir del esquema, así que el código y la base no se desincronizan.
- ⚠️ En el plan gratuito de Neon, la base se "duerme" cuando no se usa y la primera consulta después de un rato tarda un poco más. Para el MVP es aceptable.
- ⚠️ Los límites del plan gratuito (almacenamiento, horas de cómputo) alcanzan de sobra para el MVP. Hay que revisarlos si crece mucho.
