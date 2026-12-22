import "server-only";
import { cache } from "react";
import { getDb } from "@/shared/db";
import {
  avatarUrl,
  detectPhotoType,
  isPresetAvatar,
  PHOTO_ERROR,
  photoAvatar,
} from "../domain/avatar";
import { getCurrentUser } from "./account";

/**
 * Las fotos de perfil (docs/bocetos/sprint-03-fotos.md). El celu achica la foto
 * antes de mandarla; acá se revisa que sea una foto de verdad y se guarda.
 */

export type PhotoResult = { ok: true } | { ok: false; error: string };

/** La dirección de tu foto o avatar, o null si va tu inicial. */
export const getMyAvatarUrl = cache(async (): Promise<string | null> => {
  const user = await getCurrentUser();
  if (!user) return null;
  const row = await getDb().user.findUnique({ where: { id: user.id }, select: { avatar: true } });
  return avatarUrl(row?.avatar ?? null);
});

/**
 * Guarda tu foto nueva y la deja como tu avatar. Las fotos viejas se borran en la
 * misma transacción: cada uno tiene una sola.
 */
export async function setMyPhoto(bytes: Uint8Array<ArrayBuffer>): Promise<PhotoResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: PHOTO_ERROR };
  const contentType = detectPhotoType(bytes);
  if (!contentType) return { ok: false, error: PHOTO_ERROR };

  await getDb().$transaction(async (tx) => {
    const photo = await tx.userPhoto.create({
      data: { userId: user.id, data: bytes, contentType },
      select: { id: true },
    });
    await tx.user.update({ where: { id: user.id }, data: { avatar: photoAvatar(photo.id) } });
    await tx.userPhoto.deleteMany({ where: { userId: user.id, id: { not: photo.id } } });
  });
  return { ok: true };
}

/** Elegís uno de los avatares predeterminados (los meeples): tu foto, si tenías, se borra. */
export async function setMyPresetAvatar(key: string): Promise<PhotoResult> {
  const user = await getCurrentUser();
  if (!user || !isPresetAvatar(key)) return { ok: false, error: PHOTO_ERROR };
  await getDb().$transaction([
    getDb().user.update({ where: { id: user.id }, data: { avatar: key } }),
    getDb().userPhoto.deleteMany({ where: { userId: user.id } }),
  ]);
  return { ok: true };
}

/** Saca tu foto o avatar: vuelve tu inicial. */
export async function clearMyAvatar(): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;
  await getDb().$transaction([
    getDb().user.update({ where: { id: user.id }, data: { avatar: null } }),
    getDb().userPhoto.deleteMany({ where: { userId: user.id } }),
  ]);
}

/** Los bytes de una foto, para servirla en `/fotos/<id>`. */
export async function findPhoto(
  photoId: string,
): Promise<{ data: Uint8Array; contentType: string } | null> {
  return getDb().userPhoto.findUnique({
    where: { id: photoId },
    select: { data: true, contentType: true },
  });
}

/**
 * La foto o el avatar de varios usuarios a la vez, por id de usuario. Los que van
 * con su inicial no están en el mapa.
 */
export async function findAvatarUrls(userIds: readonly string[]): Promise<Map<string, string>> {
  if (userIds.length === 0) return new Map();
  const users = await getDb().user.findMany({
    where: { id: { in: [...userIds] }, avatar: { not: null } },
    select: { id: true, avatar: true },
  });
  const urls = new Map<string, string>();
  for (const user of users) {
    const url = avatarUrl(user.avatar);
    if (url) urls.set(user.id, url);
  }
  return urls;
}
