# ADR-0004: Estrategia de autenticación

- **Estado:** Aceptado
- **Fecha:** 2026-12-01

## Contexto
- Hay que permitir entrar **con Google** o con **email y contraseña**.
- Con email y contraseña hacen falta, como mínimo, **recuperar la contraseña por mail** y guardar las contraseñas de forma segura.
- La **autorización** (qué puede hacer cada uno) depende del **rol en cada grupo**: administrador o miembro. Eso es lógica de nuestro dominio, no del proveedor de login.
- Hacer todo esto desde cero es difícil y peligroso: es fácil equivocarse en algo de seguridad.

## Alternativas consideradas

### Opción A: Hacerlo desde cero
- ✅ Se aprende mucho.
- ❌ Alto riesgo de errores de seguridad y mucho tiempo invertido en algo que no es el núcleo de la app.

### Opción B: Auth.js (NextAuth)
- ✅ Muy conocido en el mundo Next.js; Google se configura fácil.
- ❌ El login con email y contraseña está desaconsejado por sus propios autores y no trae recuperación de contraseña: habría que hacerla a mano.

### Opción C: Better Auth (librería dentro de nuestra app)
- ✅ Trae email y contraseña, recuperación por mail, verificación de mail y login con Google.
- ✅ Los usuarios quedan en **nuestra** base de datos (PostgreSQL + Prisma): no dependemos de un proveedor externo.
- ✅ Gratis y de código abierto.
- ❌ Es más nueva que Auth.js, así que hay menos material.
- ❌ Para mandar los mails (recuperar contraseña) hace falta un servicio de envío.

### Opción D: Servicio externo administrado (Clerk, Supabase Auth, Auth0)
- ✅ Lo más rápido: pantallas de login listas y todo resuelto.
- ❌ Los usuarios viven en el servicio del proveedor; si cambian los precios o los límites, migrar cuesta.
- ❌ Se aprende menos de cómo funciona.

## Decisión
**Opción C: Better Auth**, con:
- **Google** como proveedor social.
- **Email y contraseña** con recuperación de contraseña por mail.
- **Resend** (plan gratuito) para enviar los mails.

**Autorización** (separada de la autenticación):
- La sesión dice **quién** es el usuario.
- **Qué puede hacer** lo decide nuestro módulo `grupos` según su membresía: por ejemplo, solo un administrador del grupo puede crear o finalizar partidas.
- Toda acción se valida **en el servidor**. Ocultar un botón en la pantalla no alcanza.

## Consecuencias
- ✅ Los usuarios quedan en nuestra base, al lado del resto de los datos.
- ✅ Las reglas de permisos son nuestras y se pueden testear.
- ⚠️ Hay que configurar el proyecto en Google Cloud para el login con Google y un dominio o remitente en Resend para los mails.
- ⚠️ Si Better Auth trae problemas, la alternativa más rápida es Clerk (Opción D). Por eso conviene que el resto de la app use la sesión a través de una función nuestra (por ejemplo, `obtenerUsuarioActual()`) y no la librería directamente.
