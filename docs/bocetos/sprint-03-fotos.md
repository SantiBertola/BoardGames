# Bocetos · Sprint 3: las fotos de perfil

> Estado: **Santi eligió 1A, 2B, 3B, 4B y los meeples con cara (5B)** (2026-12-21). **Construida ese día** (ver al final). Siguen `docs/identidad-visual.md`: azul pizarra y dorado, Fraunces y Figtree, sin emojis y botones de 48 px.

**Ver los bocetos:** abrir [`sprint-03-fotos.html`](sprint-03-fotos.html) en el navegador.

Pedido de Santi el 2026-12-21, después de probar la app como usuario: fotos de perfil, sí o sí antes de la juntada del martes 22.

## Lo mismo en todas
- Sin foto se ve la inicial, como hoy: azul para los que tienen cuenta y gris clarito para los invitados.
- La foto es tuya, no del grupo: la misma en todos tus grupos. Siempre redonda.
- Se sube desde la pantalla "Vos" (tocando tu inicial de arriba a la derecha): tu círculo grande lleva una camarita dorada.

## 1 · De dónde sale la foto
- **A · Un toque y el celu pregunta** (la que recomienda Claude): tocás tu círculo y se abre el menú del propio celu (en el iPhone "Fototeca" o "Tomar foto"; en Android, la cámara o la galería). Si ya tenés foto, debajo del círculo aparece "Sacar la foto".
- **B · Una hoja de CasiGano con dos botones:** "Sacar una foto", "Elegir de la galería" y "Sacar la foto". Un toque más, y en algunos Android "Sacar una foto" abre la cámara de atrás.

## 2 · Acomodarla en el círculo
- **A · Automático, al centro:** se guarda el cuadrado del medio, sin pantalla de más. Bien con selfies; con la cara a un costado queda cortada.
- **B · "Acomodá tu foto"** (la que recomienda Claude): una pantalla oscura con el círculo, se arrastra con el dedo y se acerca con una barrita (o pellizcando), y "Usar esta foto". Como en WhatsApp.

## 3 · Dónde se ve
- **A · Donde hoy hay una inicial:** la barra de arriba, "Vos", Grupo, el perfil, la mesa, la tarjeta azul, el campeón del inicio, el podio y la invitación.
- **B · También en la Tabla y en finalizar** (la que recomienda Claude): lo de A y una foto chica entre el número y el nombre en cada fila (y en las pastillas de "Faltan").

## 4 · Los invitados (sin cuenta)
- **A · Un administrador les pone foto** (la que recomienda Claude): en el perfil del invitado (Grupo → su nombre) está la camarita, solo para administradores. Cuando el invitado entra con el link, se queda con esa foto hasta que suba la suya.
- **B · Sin foto hasta que tengan cuenta:** quedan con la inicial.

## 5 · Dónde se guardan (técnico)
- **En Postgres** (lo que recomienda Claude): el celu achica la foto a 256 × 256 (WebP o JPEG, unos 15 a 30 KB) antes de mandarla, se guarda en una tabla nueva `photos` y la sirve una ruta (`/fotos/<id>`) con caché larga: cada foto nueva tiene otro id, así que nunca se ve una vieja. Con 20 amigos son menos de 1 MB. **Santi no tiene que hacer nada**: la migración solo agrega (la tabla y dos columnas vacías) y producción migra sola en el build.
- **Vercel Blob:** guarda archivos aparte, pensado para esto. Santi tendría que crear el store en Vercel (Storage → Blob), conectarlo al proyecto (eso carga `BLOB_READ_WRITE_TOKEN` en Production y Preview), copiar el token a su `.env.local` y a la CI. Es más trabajo a último momento y una cosa más que puede fallar el 22.

## Lo que eligió Santi (2026-12-21)
- **1A:** un toque y el celu pregunta (cámara o galería).
- **2B:** "Acomodá tu foto", arrastrando y con la barrita.
- **3B:** también en la Tabla y en finalizar.
- **4B:** los invitados sin cuenta no tienen foto.
- **No se usa la foto de Google:** todos arrancan con la inicial y pueden subir una foto o **elegir un avatar** entre unos predeterminados, graciosos y con sentido de juegos (sección 5).

## 5 · Los avatares (pedido de Santi al elegir)
Al tocar tu círculo en "Vos" se abre una hoja "Tu foto" con "Subir una foto" (el menú del celu), "O elegí uno" con ocho avatares y "Volver a la inicial".
- **B · Meeples con cara** (la que recomienda Claude): el muñequito de los juegos de mesa, de colores y con cara: el ganador (con corona), el que casi gana (sudando), el calculador (con anteojos), el mal perdedor, el que llora, el que se duerme, el tramposo y el sorprendido. Dibujos propios.
- **A · Íconos de juegos:** el dado que saca 1, la corona, la gema, el hexágono de Catan, el reloj de arena, la calavera, el trofeo y las espadas, cada uno sobre un color. Santi no los había podido ver (venían de internet): ahora están dibujados en el boceto, y se sumaron el naipe ("El del truco"), el peón, la ficha y el meeple (12 en total).
- **C · Retratos de contacto** (pedido de Santi el 2026-12-21, después de ver la A y la B): retratos ilustrados como los de los contactos del celu en los videojuegos de mundo abierto, con personajes **inventados** para CasiGano (no los del juego): el tahúr (visera verde y bigote), la estratega (anteojos), el abuelo del truco (boina) y la campeona (vincha y medalla). Dibujo plano, contorno marcado y fondo de color fuerte.
- Debajo de las opciones está "Los avatares, en grande", con todos a 104 px. Se pueden mezclar estilos en la misma hoja.

## Preguntas para Santi
- ~~¿Qué estilo va?~~ **Los meeples con cara (B)**, elegidos por Santi el 2026-12-21, con los mismos ocho personajes y nombres.

## Cómo quedó (2026-12-21)
- Tocar tu círculo en "Vos" abre la hoja "Tu foto" (la de la sección 5): "Subir una foto" abre el menú del celu y después "Acomodá tu foto"; "O elegí uno" con los 8 meeples (el elegido con un anillo azul); "Volver a la inicial" solo si tenés foto o meeple. Reemplaza el "Sacar la foto" debajo del círculo de la opción 1A.
- La foto se ve en la barra de arriba, "Vos", Grupo y su hoja, el perfil, la mesa (el que tiene el turno, con un anillo dorado), la partida armada, la tarjeta azul, el campeón del inicio, el podio, la Tabla y finalizar (también en "Faltan"). En el resultado del detalle (la lista con los +) no, porque el boceto no la ponía.
- Decidido por Claude: en la tarjeta azul, el que tiene foto va con un círculo en lugar de la pastilla con la inicial; si le toca, con un anillo dorado.
- Dónde se guarda: en Postgres, como recomendaba Claude (sección 5 técnica). Santi no tuvo que configurar nada.
