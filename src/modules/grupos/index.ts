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
  type GroupSummary,
  createGroup,
  getMyGroup,
  listMyGroups,
  renameGroup,
} from "./application/groups";
export {
  type CreateGroupInput,
  MAX_GROUP_NAME_LENGTH,
  type RenameGroupInput,
  type Role,
  canEditGroup,
} from "./domain/group";
