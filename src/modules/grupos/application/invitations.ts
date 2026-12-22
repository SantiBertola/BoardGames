import "server-only";
import { getCurrentUser } from "@/modules/identidad";
import { canEditGroup } from "../domain/group";
import {
  type JoinChoice,
  invitationExpiry,
  isInvitationCode,
  isInvitationExpired,
  takenNameError,
  validateJoinChoice,
} from "../domain/invitation";
import { findRole } from "../infrastructure/group-repository";
import {
  findActiveInvitation,
  findInvitationByCode,
  insertInvitation,
  joinGroup,
} from "../infrastructure/invitation-repository";

/** El link para mostrar en "Invitar amigos": el código y hasta cuándo sirve. */
export type InvitationLink = { code: string; expiresAt: Date };

export type InvitationLinkResult =
  { ok: true; link: InvitationLink } | { ok: false; error: string };

/**
 * El link del grupo (HU-05). Hay uno solo vigente: mientras no venza se muestra
 * el mismo, y cuando vence se crea otro (decidido por Santi el 2026-12-16).
 * Solo los administradores.
 */
export async function getInvitationLink(groupId: string): Promise<InvitationLinkResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Tu sesión se cerró. Volvé a ingresar." };

  const role = await findRole(groupId, user.id);
  if (!role || !canEditGroup(role)) {
    return { ok: false, error: "Solo los administradores pueden invitar." };
  }

  try {
    const now = new Date();
    const link =
      (await findActiveInvitation(groupId, now)) ??
      (await insertInvitation({ groupId, createdById: user.id, expiresAt: invitationExpiry(now) }));
    return { ok: true, link };
  } catch (error) {
    console.error("[grupos] Error al buscar o crear la invitación", error);
    return { ok: false, error: "Algo salió mal. Probá de nuevo en un rato." };
  }
}

/** Un jugador del grupo, como lo ve quien abre el link. */
export type InvitationPlayer = { id: string; name: string; isGuest: boolean };

/**
 * Lo que ve quien abre el link (HU-06):
 * - `not-found`: el código no existe (se muestra la página "no encontrada").
 * - `expired`: "Esta invitación venció".
 * - `member`: ya es miembro, va directo al grupo.
 * - `open`: la invitación, con el grupo y sus jugadores activos. Sin sesión,
 *   `signedIn` es false y se muestran "Crear mi cuenta" y "Ya tengo cuenta".
 */
export type InvitationView =
  | { status: "not-found" }
  | { status: "expired" }
  | { status: "member"; groupId: string }
  | {
      status: "open";
      code: string;
      groupId: string;
      groupName: string;
      invitedBy: string;
      players: InvitationPlayer[];
      signedIn: boolean;
      /** El nombre de la cuenta, para proponerlo si es nuevo. */
      userName: string | null;
    };

export async function getInvitation(code: string): Promise<InvitationView> {
  if (!isInvitationCode(code)) return { status: "not-found" };
  const invitation = await findInvitationByCode(code);
  if (!invitation) return { status: "not-found" };

  const user = await getCurrentUser();
  // Si ya sos miembro, el link te lleva al grupo aunque haya vencido.
  if (user && (await findRole(invitation.groupId, user.id))) {
    return { status: "member", groupId: invitation.groupId };
  }
  if (isInvitationExpired(invitation, new Date())) return { status: "expired" };

  return {
    status: "open",
    code,
    groupId: invitation.groupId,
    groupName: invitation.groupName,
    invitedBy: invitation.invitedBy,
    players: invitation.players.map(({ id, name, userId }) => ({
      id,
      name,
      isGuest: userId === null,
    })),
    signedIn: user !== null,
    userName: user?.name ?? null,
  };
}

export type JoinResult =
  { ok: true; groupId: string; playerName: string } | { ok: false; field?: "name"; error: string };

/**
 * Se une al grupo con el link (HU-06): queda como miembro, con el invitado que
 * eligió vinculado a su cuenta (con todas sus partidas) o con un jugador nuevo.
 */
export async function joinGroupWithInvitation(
  code: string,
  choice: JoinChoice,
): Promise<JoinResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Tu sesión se cerró. Volvé a ingresar." };

  const invitation = isInvitationCode(code) ? await findInvitationByCode(code) : null;
  if (!invitation) return { ok: false, error: "Esta invitación no existe." };
  const { groupId } = invitation;

  // Ya era miembro (por ejemplo, tocó dos veces): no hay nada que hacer.
  if (await findRole(groupId, user.id)) {
    return { ok: true, groupId, playerName: playerNameOf(invitation.players, user.id) };
  }
  if (isInvitationExpired(invitation, new Date())) {
    return { ok: false, error: "Esta invitación venció. Pedile a quien te invitó uno nuevo." };
  }

  const validation = validateJoinChoice(choice, {
    guestIds: invitation.players.filter((p) => p.userId === null).map((p) => p.id),
    playerNames: invitation.playerNames,
    guestNames: Object.fromEntries(
      invitation.players.filter((p) => p.userId === null).map((p) => [p.id, p.name]),
    ),
  });
  if (!validation.ok) return validation;
  const { plan } = validation;

  try {
    const outcome = await joinGroup(groupId, user.id, plan);
    if (outcome === "player-taken") {
      return { ok: false, error: "Ese jugador ya lo eligió otra persona. Elegí otro." };
    }
    if (outcome === "name-taken") {
      const taken = "create" in plan ? plan.create : (plan.rename ?? "");
      return { ok: false, field: "name", error: takenNameError(taken) };
    }
    const playerName =
      "link" in plan
        ? (plan.rename ??
          invitation.players.find((player) => player.id === plan.link)?.name ??
          user.name)
        : plan.create;
    return { ok: true, groupId, playerName };
  } catch (error) {
    // Si tocó dos veces "Unirme" a la vez, la segunda choca con la membresía ya creada.
    if (await findRole(groupId, user.id)) {
      return { ok: true, groupId, playerName: user.name };
    }
    console.error("[grupos] Error al unirse a un grupo", error);
    return { ok: false, error: "Algo salió mal. Probá de nuevo en un rato." };
  }
}

function playerNameOf(players: { name: string; userId: string | null }[], userId: string): string {
  return players.find((player) => player.userId === userId)?.name ?? "";
}
