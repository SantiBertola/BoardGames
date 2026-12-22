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
export {
  type PhotoResult,
  clearMyAvatar,
  findAvatarUrls,
  findPhoto,
  getMyAvatarUrl,
  setMyPhoto,
  setMyPresetAvatar,
} from "./application/photos";
export {
  type WelcomeResult,
  finishWelcome,
  needsWelcome,
  welcomeFromInvitation,
} from "./application/welcome";
export { avatarUrl, MAX_PHOTO_BYTES, PHOTO_ERROR } from "./domain/avatar";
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
