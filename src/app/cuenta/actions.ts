"use server";

import { refresh } from "next/cache";
import {
  clearMyAvatar,
  MAX_PHOTO_BYTES,
  PHOTO_ERROR,
  type PhotoResult,
  setMyPhoto,
  setMyPresetAvatar,
} from "@/modules/identidad";

/**
 * Tu foto de perfil (docs/bocetos/sprint-03-fotos.md): llega ya recortada y achicada
 * por el celu, en el campo `foto`. `refresh()` vuelve a pedir "Vos" con la foto nueva.
 */
export async function uploadPhotoAction(formData: FormData): Promise<PhotoResult> {
  const file = formData.get("foto");
  if (!(file instanceof File) || file.size > MAX_PHOTO_BYTES) {
    return { ok: false, error: PHOTO_ERROR };
  }
  const result = await setMyPhoto(new Uint8Array(await file.arrayBuffer()));
  if (result.ok) refresh();
  return result;
}

/** Uno de los meeples de la hoja "Tu foto". */
export async function choosePresetAction(key: string): Promise<PhotoResult> {
  const result = await setMyPresetAvatar(key);
  if (result.ok) refresh();
  return result;
}

/** "Volver a la inicial": sin foto ni avatar. */
export async function clearAvatarAction(): Promise<void> {
  await clearMyAvatar();
  refresh();
}
