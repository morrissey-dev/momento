import assert from "node:assert/strict";
import test from "node:test";
import { getPosterTheme, posterThemeIds } from "./posterThemes";

test("all creator theme choices resolve to distinct poster palettes", () => {
  const palettes = posterThemeIds.map((id) => getPosterTheme(id));
  assert.equal(palettes.length, 5);
  assert.equal(new Set(palettes.map((palette) => palette.heading)).size, 5);
  assert.ok(palettes.every((palette) => palette.noteBackground && palette.canvasImage));
});

test("unknown or missing theme values fall back to rose", () => {
  assert.equal(getPosterTheme("unknown").id, "rose");
  assert.equal(getPosterTheme(null).id, "rose");
  assert.equal(getPosterTheme(undefined).id, "rose");
});
