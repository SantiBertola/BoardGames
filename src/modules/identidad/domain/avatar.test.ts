import { describe, expect, it } from "vitest";
import { MAX_PHOTO_BYTES, avatarUrl, detectPhotoType, photoAvatar, photoIdOf } from "./avatar";

describe("avatarUrl", () => {
  it("una foto subida se sirve en /fotos/<id>", () => {
    expect(avatarUrl(photoAvatar("cm123abc"))).toBe("/fotos/cm123abc");
  });

  it("un avatar predeterminado se sirve en /avatares/<clave>.svg", () => {
    expect(avatarUrl("casi-gana")).toBe("/avatares/casi-gana.svg");
  });

  it("sin avatar, o con uno que no existe, va la inicial", () => {
    expect(avatarUrl(null)).toBeNull();
    expect(avatarUrl("")).toBeNull();
    expect(avatarUrl("no-existe")).toBeNull();
  });

  it("no arma una dirección con un id raro", () => {
    expect(photoIdOf("foto:../../etc")).toBeNull();
    expect(avatarUrl("foto:")).toBeNull();
  });
});

describe("detectPhotoType", () => {
  const withHeader = (header: number[], size = 64) => {
    const bytes = new Uint8Array(size);
    bytes.set(header);
    return bytes;
  };

  it("reconoce JPEG, PNG y WebP por sus primeros bytes", () => {
    expect(detectPhotoType(withHeader([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
    expect(detectPhotoType(withHeader([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe(
      "image/png",
    );
    expect(
      detectPhotoType(withHeader([0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x45, 0x42, 0x50])),
    ).toBe("image/webp");
  });

  it("rechaza lo que no es una foto, aunque diga que sí", () => {
    expect(detectPhotoType(new TextEncoder().encode("<svg onload=alert(1)>"))).toBeNull();
    expect(detectPhotoType(new Uint8Array())).toBeNull();
  });

  it("rechaza una foto demasiado pesada", () => {
    expect(detectPhotoType(withHeader([0xff, 0xd8, 0xff], MAX_PHOTO_BYTES + 1))).toBeNull();
  });
});
