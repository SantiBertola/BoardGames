# Bocetos · La bienvenida del invitado

Pedido de Santi el 2026-12-22, al probar la app con la base vacía: cuando un amigo entra con el link y elige su tarjeta de invitado, hoy le queda el nombre que le puso el administrador y nadie le dice que puede ponerse una foto. Ver [`sprint-03-bienvenida.html`](sprint-03-bienvenida.html).

## Las opciones

- **A · Una pantalla propia, antes de entrar (recomendada):** después de elegir la tarjeta, "¡Hola, Fede!" sin las barras del grupo, con el círculo y la camarita (abre la hoja "Tu foto" de siempre), "¿Con qué nombre jugás?" con el nombre escrito, cuatro meeples a mano, "Entrar al grupo" en dorado y "Ahora no". Después, el inicio del grupo con "¡Listo, Fede! Ya estás en el grupo.", como hoy.
- **B · Una hoja sobre el inicio del grupo:** entra directo al inicio, como hoy, y sube una hoja "¡Bienvenido, Fede!" con el círculo, el nombre, "Listo" y "Ahora no".

En las dos, el nombre es el del jugador en el grupo (el de la Tabla y las partidas) y la foto es la de la cuenta (la de "Vos"). Nada es obligatorio.

## Lo que había que decidir

1. Los que entran con "No, soy nuevo": resuelto por Santi (abajo).
2. Se muestra una sola vez, al entrar al grupo.
3. Si el nombre nuevo ya lo tiene otro del grupo, el mismo aviso que al agregar un jugador, sin salir de la pantalla.

## Lo que eligió Santi

El 2026-12-22 eligió la **A** (la pantalla propia, antes de entrar) y, para los que tocan "No, soy nuevo", que vayan **directo a esa misma pantalla**, que reemplaza a "¿Con qué nombre jugás?": ahí escriben su nombre y se ponen la foto la primera vez. Si el grupo no tiene invitados, también va directo ahí.

## Cómo quedó

- En la lista, el botón dorado pasa a "Soy Fede, seguir" (o "Seguir" con "No, soy nuevo"): todavía no se une. Recién se une con "Entrar al grupo".
- El saludo usa el nombre del invitado o, si es nuevo, el primer nombre de la cuenta ("¡Hola, Federico!"). El campo trae el del invitado; si es nuevo, arranca vacío (pedido por Santi el 2026-12-22: la vieja "¿Con qué nombre jugás?" ya no existe y esta pantalla sirve para los dos casos).
- Debajo de "Entrar al grupo", si eligió un invitado, "Te quedás con sus 6 partidas. No se puede deshacer." (lo que antes decía la lista).
- "Ahora no" está solo si eligió un invitado, y entra con su nombre de antes. Para un nuevo no hay "Ahora no": el nombre es obligatorio y, si toca "Entrar al grupo" con el campo vacío, avisa "Poné un nombre para el jugador." (elegido por Santi el 2026-12-22, entre eso, entrar con el nombre de la cuenta como antes, o mostrar el nombre de la cuenta en gris dentro del campo).
- "‹ Volver" arriba, para volver a la lista (no aparece si el grupo no tiene invitados).
- El texto de arriba dice "Estás entrando a Acá no hay amigos. Fijate si te reconocen.": el boceto decía "Ya estás en…", pero todavía no entró.
- La foto se guarda en la cuenta en el momento de elegirla (como en "Vos"); el nombre, al entrar. Se muestra una sola vez, al unirse.
