# ADR-0002: Arquitectura general

- **Estado:** Aceptado
- **Fecha:** 2026-12-01

## Contexto
- Hoy la usan 4 personas, pero la idea es que crezca a muchos grupos y sume features: dados de Catan, tiempo real, ELO, logros.
- Para este proyecto, "escalable" significa sobre todo **fácil de cambiar y de hacer crecer**, más que soportar millones de usuarios desde el día 1.
- Desarrolla una sola persona.
- El dominio tiene partes bien separadas: usuarios, grupos, catálogo de juegos, partidas y estadísticas.

## Alternativas consideradas

### Opción A: Monolito simple (todo junto, sin separación interna)
- ✅ Lo más rápido para arrancar.
- ❌ Con el tiempo todo queda mezclado y cada cambio toca muchas partes.

### Opción B: Monolito modular
- ✅ Una sola aplicación y un solo deploy, pero organizada en **módulos** con límites claros.
- ✅ Cada módulo se puede entender, testear y cambiar por separado.
- ✅ Si algún día un módulo necesita ser un servicio aparte (por ejemplo, el tiempo real), se puede extraer.
- ❌ Requiere disciplina para respetar los límites entre módulos.

### Opción C: Microservicios
- ✅ Cada parte escala y se despliega por separado.
- ❌ Muchísima complejidad (varios deploys, comunicación entre servicios, datos repartidos) para un equipo de una persona y 4 usuarios.

## Decisión
**Opción B: monolito modular** dentro del proyecto Next.js.

**Módulos**, que salen del modelo de dominio:

| Módulo | Qué contiene |
|---|---|
| `identidad` | Usuarios, login y sesiones |
| `grupos` | Grupos, membresías, jugadores e invitaciones |
| `catalogo` | Juegos y la integración con BGG |
| `partidas` | Partidas, participaciones, equipos, registro de cambios y cálculo de puntos |
| `estadisticas` | Tablas de posiciones, juegos más jugados y perfiles (solo lectura) |

**Reglas:**
1. Cada módulo expone **funciones públicas** (por ejemplo, `partidas.finalizar(...)`), y los demás módulos solo usan esas. Nadie toca por dentro las tablas de otro módulo.
2. Las **reglas de negocio** (cálculo de puntos, empates, validación de cantidad de jugadores, cambios de estado) son **funciones puras** de TypeScript, sin base de datos ni pantallas. Así se testean fácil y son el corazón del sistema.
3. **BGG queda detrás de una interfaz** (`ProveedorDeJuegos`). El resto de la app no sabe que existe BGG: si mañana hay que cambiar de fuente, se cambia solo esa pieza.
4. Las pantallas (`app/`) solo muestran y llaman a los módulos; no tienen lógica de negocio.

**Estructura de carpetas (orientativa):**
```
src/
  app/                  ← pantallas y rutas de Next.js
  modules/
    grupos/
      domain/           ← entidades y reglas (puro TypeScript)
      application/      ← casos de uso: "crear grupo", "invitar"...
      infrastructure/   ← base de datos, servicios externos
      index.ts          ← lo único que ven los demás módulos
    partidas/
    catalogo/
    estadisticas/
    identidad/
  shared/               ← utilidades comunes
```

## Consecuencias
- ✅ Las features futuras (eventos de partida, ELO, logros) entran como módulos nuevos o crecen dentro de uno existente, sin romper el resto.
- ✅ Las reglas más delicadas (puntos y empates) quedan con tests unitarios.
- ⚠️ Hay más carpetas y algo más de "ceremonia" que en un proyecto chico típico. Es el precio de que sea fácil de hacer crecer.
- ⚠️ Nada impide técnicamente que un módulo use por dentro a otro. Se cuida en las revisiones de código, y más adelante se puede sumar una regla de lint que lo controle.
