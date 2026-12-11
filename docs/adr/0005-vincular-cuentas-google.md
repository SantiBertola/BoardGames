# ADR-0005: Vincular la cuenta de Google con una cuenta de email existente

- **Estado:** Aceptado
- **Fecha:** 2026-12-11

## Contexto
- La HU-02 suma "Continuar con Google". Su cuarto criterio pide que, si alguien ya tiene cuenta con email y contraseña y entra con Google con el mismo email, quede en esa misma cuenta.
- Better Auth 1.7 vincula las dos cosas solo si el email de la cuenta de CasiGano **ya está verificado** (opción `requireLocalEmailVerified`, que viene en `true`).
- Hoy no verificamos el email al registrarse (HU-01): ninguna cuenta con contraseña está verificada.
- El riesgo que evita esa regla: alguien crea una cuenta con **tu** email y **su** contraseña. Cuando vos entrás con Google, quedás adentro de esa cuenta y esa persona también puede entrar con su contraseña: ve y modifica todo lo tuyo.

## Alternativas consideradas

### Opción A: Dejar la protección de Better Auth y avisar
- ✅ Sin riesgo de robo de cuenta.
- ✅ Es lo que hace Better Auth por defecto: no hay que mantener nada raro.
- ✅ Cuando sumemos la verificación de email, la vinculación empieza a andar sola.
- ❌ Mientras tanto, quien tiene cuenta con contraseña no puede entrar con Google con el mismo email: ve el mensaje *"Ya tenés una cuenta con ese email. Ingresá con tu email y contraseña."*

### Opción B: Vincular igual (`requireLocalEmailVerified: false`)
- ✅ Se cumple el criterio tal cual está escrito.
- ❌ Abre el robo de cuenta descripto arriba.
- ❌ La opción está deprecada: Better Auth la saca en la próxima versión menor y ahí deja de vincular igual.

## Decisión
Elegimos la **opción A** (lo decidió Santi el 2026-12-11). La configuración está en `src/modules/identidad/infrastructure/auth.ts` y el mensaje en `src/modules/identidad/domain/google.ts`.

## Consecuencias
- El criterio 4 de la HU-02 queda **parcial**: la vinculación funciona para cuentas con el email verificado, que hoy no existen.
- Hace falta una historia nueva para **verificar el email al registrarse** (con Resend, como la HU-03). Con eso, la vinculación queda completa sin tocar este código.
- Quien entra primero con Google y después quiere una contraseña podrá hacerlo con "Recuperar mi contraseña" (HU-03), porque Google ya verificó su email.
