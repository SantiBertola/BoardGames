# Bocetos · Sprint 3: gestionar administradores

> Estado: **aprobados por Santi el 2026-12-16.** Siguen `docs/identidad-visual.md`: azul pizarra y dorado, Fraunces y Figtree, sin emojis y botones de 48 px.

**Ver los bocetos:** abrir [`sprint-03-administradores.html`](sprint-03-administradores.html) en el navegador. El ejemplo: Tomi y Juli entraron con el link de invitación y quedaron como miembros; Lu y Caro son invitados sin cuenta. Santi nombra a Tomi administrador para que pueda armar y finalizar partidas en la juntada.

## Pantallas

| # | Pantalla | Ruta | Opciones |
|---|---|---|---|
| 1 | Dónde se nombra | `/grupos/[id]/integrantes` (pestaña Grupo) | A · tocar la fila abre una hoja, B · un interruptor en cada fila, C · una sección "Administradores" |
| 2 | Sacarte el rol a vos | la misma pantalla | una sola: apagado si sos el único, con confirmación si hay otro |

Es la **HU-07 · Gestionar administradores** (issue #9, 2 pts), la última de "si sobra tiempo" del Sprint 3. La sumó Santi el 2026-12-16 porque los que entran con el link de invitación (HU-05 y HU-06) quedan como miembros y no pueden armar partidas.

## Lo que eligió Santi (2026-12-16)
1. **Dónde se nombra: A**, tocar la fila abre una hoja ("me encanta").
2. **Cualquier administrador le puede sacar el rol a otro**, también a quien creó el grupo. No hay un "dueño" con más permisos.
3. **Confirmación solo al sacarte el rol a vos mismo.** Nombrar y sacárselo a otro no preguntan.
4. **No se le avisa al que nombraste:** lo ve en su rol, debajo de su nombre.
5. **Los botones "Agregar jugador" e "Invitar amigos"** del boceto le gustaron, sobre todo el de invitar. En el boceto están simplificados: "Invitar amigos" (dorado, con el QR) llega con el PR #83 y "Agregar" queda como está hoy (el campo con su botón). Este PR no los toca.

## Lo que ya está decidido
Sale del backlog (HU-07) y del modelo de dominio (`Membership` con rol `ADMIN` o `MEMBER`):
- **Solo los administradores** nombran administradores y sacan el rol.
- **El grupo siempre tiene al menos un administrador.** La app no deja que el último se saque el rol y explica por qué. El servidor lo vuelve a chequear, por si dos se lo sacan al mismo tiempo.
- **A los invitados sin cuenta no se los puede nombrar:** el rol es de la membresía, y un invitado no tiene cuenta ni membresía. Primero tiene que entrar con el link y elegirse (HU-06).
- **Un administrador puede todo lo que hoy puede Santi:** armar, comenzar, finalizar y cancelar partidas, cargar una ya jugada, agregar invitados, cambiarles el nombre, cambiarle el nombre al grupo e invitar amigos.
- No hace falta cambiar la base: `Membership.role` ya existe.

## Lo mismo en todas las opciones
- Todo pasa en la pestaña **Grupo**, en la lista de jugadores que ya existe.
- **Debajo del nombre de cada uno con cuenta se ve su rol** ("Administrador", con la coronita, o "Miembro"). Hoy solo se ve el tuyo. Los invitados siguen con "Invitado" a la derecha.
- Los miembros (no administradores) ven la lista con los roles, pero sin nada para tocar.

## Las opciones
### 1 · Dónde se nombra
- **A · Tocar la fila abre una hoja** (la que recomienda Claude): cada uno con cuenta tiene una flechita. Al tocarlo sube una hoja, como la de "Tus grupos", con su nombre, su rol y un solo botón: "Nombrar administrador" (azul) o "Sacarle el rol de administrador" (rojo con borde). Sin confirmación, porque se deshace igual de fácil. Deja lugar para lo que viene (sacar a alguien del grupo, HU-09).
- **B · Un interruptor en cada fila:** se ve todo de un vistazo, pero el interruptor no dice qué es sin una aclaración y es fácil tocarlo sin querer en la juntada. Por eso pregunta siempre con una ventana.
- **C · Una sección "Administradores":** arriba de los jugadores, la lista de administradores y "Nombrar otro administrador", que abre una hoja con los miembros. Queda clarísimo quién manda, pero la pantalla se alarga y cada administrador aparece dos veces.

### 2 · Sacarte el rol a vos
Una sola (dibujada con la A):
- **Si sos el único administrador:** al tocar tu fila, "Dejar de ser administrador" se ve apagado y abajo dice "Sos el único administrador. Para dejar de serlo, primero nombrá a otro: el grupo no puede quedar sin administradores."
- **Si hay otro:** se puede, con una confirmación, porque es lo único que no podés deshacer vos solo.

## Las dudas (resueltas el 2026-12-16)
- (Resuelto. **¿Dónde se nombra?** Propuesta: la A, tocar la fila abre una hoja.)
- (Resuelto. **¿Un administrador le puede sacar el rol a otro?** El backlog dice "nombrar a otros miembros como administradores o quitarles el rol". Propuesta: sí, cualquier administrador a cualquier otro, también a Santi, que creó el grupo. No hay un "dueño" con más permisos.)
- (Resuelto. **¿Confirmación?** Propuesta: solo al sacarte el rol a vos mismo. Nombrar y sacárselo a otro no preguntan, porque se deshacen con un toque.)
- (Resuelto. **¿Avisarle al que nombraste?** Por ejemplo, "Santi te nombró administrador" la próxima vez que entra. Propuesta: no por ahora; lo ve en su rol, debajo de su nombre.)

## Fuera de estos bocetos
- Sacar a alguien del grupo y desactivar invitados (HU-09).
- Un "dueño" del grupo con más permisos que los administradores.
- Avisos o notificaciones al cambiar el rol.
