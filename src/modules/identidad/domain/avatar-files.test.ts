import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PRESET_AVATARS, presetAvatarUrl } from "./avatar";

describe("los avatares predeterminados", () => {
  it.each(PRESET_AVATARS.map((preset) => preset.key))("%s tiene su dibujo en public/", (key) => {
    expect(existsSync(`public${presetAvatarUrl(key)}`)).toBe(true);
  });
});
