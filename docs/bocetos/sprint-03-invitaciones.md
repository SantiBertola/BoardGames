# Bocetos · Sprint 3: las invitaciones

> Estado: **aprobados por Santi el 2026-12-16.** Siguen `docs/identidad-visual.md`: azul pizarra y dorado, Fraunces y Figtree, sin emojis y botones de 48 px.

**Ver los bocetos:** abrir [`sprint-03-invitaciones.html`](sprint-03-invitaciones.html) en el navegador. El ejemplo: Santi invita a Tomi al grupo "Acá no hay amigos", donde Tomi ya jugaba como invitado.

## Pantallas

| # | Pantalla | Ruta | Historias | Opciones |
|---|---|---|---|---|
| 1 | Invitar | `/grupos/[id]/integrantes` (una hoja) | HU-05 | A · hoja con el link, B · hoja con el link y un QR, C · un link para cada invitado |
| 2 | Al abrir el link | `/i/[código]` | HU-06 | A · la tarjeta de la invitación, B · directo al registro |
| 3 | ¿Sos alguno de estos jugadores? | `/i/[código]` | HU-06 | A · lista para elegir, B · cuadros grandes; al probarla, A · con el botón pegado, B · cuadros grandes, C · tarjetas con más datos |
| 4 | Casos de borde: el nombre ya está, el link venció y al terminar | `/i/[código]` | HU-06 | una sola |

Son las historias de "si sobra tiempo" del Sprint 3: HU-05 (issue #7, 3 pts) y HU-06 (issue #8, 5 pts). La idea es que el martes 22 los amigos vean las partidas desde sus celulares.

## Lo que eligió Santi (2026-12-16)
1. **Invitar: B · hoja con el link y un código QR.** En la juntada, cada uno lo escanea desde el celular de Santi.
2. **Al abrir el link: A · la tarjeta de la invitación.**
3. **¿Sos alguno?: C · tarjetas con más datos** (cambiado por Santi el 2026-12-16, al probar la A en la app: no lo convencía). Una tarjeta por invitado con "6 partidas · ganó 2 · última: Catan", para reconocerse, y "No, soy nuevo" aparte. Debajo del botón dorado va la aclaración "Te quedás con sus N partidas. No se puede deshacer.": es la única confirmación, sin una ventana más. Antes había elegido la A (lista para elegir).
4. **Los casos de borde**, como están.
5. **Un solo link por grupo:** mientras no venza, "Invitar amigos" muestra el mismo; cuando vence, se crea otro solo. Sirve para todos los que lo abran durante 7 días.
6. **Sin "Anular el link".**
7. **Si alguien elige el jugador equivocado,** lo arregla Claude a mano en la base. Deshacerlo desde la app queda para más adelante, con "Unir dos jugadores".
8. **En la lista van solo los invitados activos.** Hoy no hay desactivados (se desactivan con la HU-09), así que no cambia nada para el 22.
9. **Al terminar, al inicio del grupo** (no a Partidas), con el aviso "¡Listo, Tomi! Ya estás en el grupo."
10. **Los que entran con el link son miembros** y no arman partidas. Santi pidió sumar la **HU-07 · Gestionar administradores** (2 pts, #9) al sprint, última en "si sobra tiempo".
11. **"No, soy nuevo" pregunta siempre el nombre** (pedido por Santi el 2026-12-16, al probarla): con "No, soy nuevo" el botón dice "Seguir" y lleva a "¿Con qué nombre jugás?", con el nombre de la cuenta ya escrito (el de Google suele ser el completo, y en el grupo te conocen por el apodo). Abajo hay un "Volver" a la lista, por si se tocó sin querer.

## Lo que ya está decidido
Sale del backlog (HU-05 y HU-06), del alcance y del modelo de dominio ("Invitación" y "Jugador"):
- **Es un link, no un email.** Se pasa por WhatsApp. El stack prevé Resend para los mails, pero todavía no está configurado (hace falta un dominio y una clave), y no hace falta para el 22.
- **Solo los administradores invitan.** Un miembro no ve "Invitar amigos".
- **El link vence a los 7 días.** Abierto después, dice "Esta invitación venció".
- **Sin cuenta:** se registra o ingresa (con Google o con email) y vuelve sola a la invitación.
- **"¿Sos alguno de estos jugadores?"**: aparecen los jugadores invitados (sin cuenta) del grupo. Si elige uno, ese jugador queda vinculado a su cuenta con todas sus partidas. Un jugador que ya tiene cuenta no se puede elegir.
- **"No, soy nuevo"**: se le crea un jugador con su nombre. Si ya hay uno con ese nombre (sin contar mayúsculas, espacios ni acentos), se le pide otro, por ejemplo "Tomi G." (decidido por Santi el 2026-12-11). Este criterio está en el backlog pero falta en el issue #8: se suma al issue.
- **Si ya es miembro** y abre el link, va directo al grupo.

## Lo mismo en todas las opciones
- "Invitar amigos" va en la pestaña **Grupo**, debajo de los jugadores, en dorado.
- **Compartir** abre el menú del celular (WhatsApp, Telegram…); en la compu, donde no hay ese menú, copia el link.
- Quien entra queda como **miembro**: ve las partidas y la tabla, pero no arma ni finaliza partidas. Nombrar a otros administradores es la HU-07 (fuera del sprint).
- La pantalla de la invitación va sin las barras del grupo: el amigo todavía no está adentro.

## Las opciones
### 1 · Invitar
- **A · Hoja con el link:** "Compartir" y "Copiar link". Es lo justo de la historia.
- **B · Hoja con el link y un código QR** (la que recomienda Claude): lo mismo, con un QR grande. En la juntada, Santi muestra la pantalla y cada uno lo escanea con la cámara, sin pasar el link por WhatsApp. Suma poco: una librería chica para dibujar el QR.
- **C · Un link para cada invitado:** "Invitar" junto a cada invitado; el link ya sabe quién es, así que no se le pregunta. No se puede equivocar de jugador, pero son dos clases de link y se sale del modelo (un link por grupo). Calculo que la HU-06 pasaría de 5 a 8.

### 2 · Al abrir el link
- **A · La tarjeta de la invitación** (la recomendada): quién lo invita, a qué grupo, las iniciales de los jugadores y cuántas partidas tienen; "Crear mi cuenta" y "Ya tengo cuenta" llevan a las pantallas de siempre y vuelven acá.
- **B · Directo al registro:** un aviso amarillo arriba de "Creá tu cuenta". Un paso menos, pero no ve el grupo antes y hay que hacer una variante del registro.

### 3 · ¿Sos alguno de estos jugadores?
- **A · Lista para elegir** (la recomendada): una fila por invitado con sus partidas, y "No, soy nuevo" al final de la lista. El botón dorado dice "Soy Tomi, unirme".
- **B · Cuadros grandes:** de a tres, más fáciles de tocar; "No, soy nuevo" como botón aparte. Con muchos invitados hay que bajar.

## Las dudas (resueltas el 2026-12-16)
- (Resuelto: un solo link. **¿Un solo link por grupo o uno nuevo cada vez?** Propuesta de Claude: un link por grupo, que sirve para todos los que quieras durante 7 días; al tocar "Invitar amigos" se muestra el mismo mientras esté vigente, y cuando vence se crea otro solo. Así no quedan muchos links dando vueltas. La otra opción es que cada vez que tocás se cree uno nuevo, y todos sirven sus 7 días.)
- (Resuelto: no. **¿Hace falta "Anular el link"?** Por si se reenvía a alguien que no tenía que entrar. Propuesta: no para el 22; un administrador puede desactivar al jugador después, con la HU-09.)
- (Resuelto: confirmación debajo del botón y arreglo a mano. **¿Qué pasa si alguien elige el jugador equivocado?** Por ejemplo, Juli elige a Tomi. Propuesta: pedir confirmación ("Te quedás con sus 6 partidas. No se puede deshacer.") y que, si pasa, lo arregle Claude a mano en la base; deshacerlo desde la app queda para más adelante, junto con "Unir dos jugadores".)
- (Resuelto: solo los activos. **¿Mostrar los invitados desactivados en "¿Sos alguno?"?** Propuesta: no, solo los activos.)
- (Resuelto: al inicio del grupo. **¿A dónde llega al terminar?** Propuesta: a Partidas, para que vea enseguida lo que jugaron, con un aviso "¡Listo, Tomi! Ya estás en el grupo." La otra: al inicio del grupo, como cuando entrás normalmente.)
- (Resuelto: entra la HU-07 al final del sprint. **¿Los que entran con el link deberían poder armar partidas?** Hoy solo los administradores arman, comienzan y finalizan. Si en la juntada querés que otro cargue una mesa, hace falta nombrarlo administrador, que es la HU-07 (2 pts, fuera del sprint). Propuesta: para el 22 los carga Santi.)

## Fuera de estos bocetos
- Invitar por email (Resend), nombrar administradores (HU-07), sacar miembros (HU-09) y unir dos jugadores (fuera del MVP).
