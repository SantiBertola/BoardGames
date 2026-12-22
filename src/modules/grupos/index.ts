/**
 * Módulo `grupos`: Grupos, membresías, jugadores e invitaciones.
 *
 * Este archivo es la API pública del módulo: los demás módulos y las pantallas
 * solo pueden importar desde `@/modules/grupos`, nunca desde sus carpetas internas.
 * Ver docs/adr/0002-arquitectura-general.md.
 */
export {
  type CreateGroupResult,
  type GroupDetail,
  type GroupFormResult,
  type GroupPlayer,
  type GroupSummary,
  addGuestPlayer,
  changeRole,
  createGroup,
  getMyGroup,
  getPlayerAvatars,
  listGroupPlayers,
  listMyGroups,
  renameGroup,
  renameGuestPlayer,
} from "./application/groups";
export {
  type CreateGroupInput,
  MAX_GROUP_NAME_LENGTH,
  MAX_PLAYER_NAME_LENGTH,
  type RenameGroupInput,
  type Role,
  canEditGroup,
} from "./domain/group";
export {
  type InvitationLink,
  type InvitationLinkResult,
  type InvitationPlayer,
  type InvitationView,
  type JoinResult,
  getInvitation,
  getInvitationLink,
  joinGroupWithInvitation,
} from "./application/invitations";
export {
  INVITATION_DAYS,
  type JoinChoice,
  PENDING_INVITATION_COOKIE,
  PENDING_INVITATION_MAX_AGE,
  isInvitationCode,
} from "./domain/invitation";
export { ONLY_ADMIN_ERROR, canStopBeingAdmin } from "./domain/admin";
export { type AddGuestPlayerInput, type RenamePlayerInput } from "./domain/player";
export { LAST_GROUP_COOKIE, lastGroupCookie, pickGroupToOpen } from "./domain/last-group";
