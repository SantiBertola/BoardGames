/**
 * Módulo `identidad`: Usuarios, login y sesiones.
 *
 * Este archivo es la API pública del módulo: los demás módulos y las pantallas
 * solo pueden importar desde `@/modules/identidad`, nunca desde sus carpetas internas.
 * Ver docs/adr/0002-arquitectura-general.md.
 */
export {
  type CurrentUser,
  type FormResult,
  getCurrentUser,
  isGoogleSignInEnabled,
  registerWithEmail,
  signInWithEmail,
  signOut,
  startGoogleSignIn,
} from "./application/account";
export { authRouteHandler } from "./infrastructure/route-handler";
export {
  MIN_PASSWORD_LENGTH,
  type RegistrationInput,
  type SignInInput,
} from "./domain/credentials";
export {
  type GoogleSignInOrigin,
  googleSignInErrorMessage,
  googleSignInOrigin,
} from "./domain/google";
