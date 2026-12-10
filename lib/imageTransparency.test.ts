import assert from "node:assert/strict";
import test from "node:test";
import { getEligibleFilmstripPhotos, mayContainTransparency } from "./imageTransparency";

test("image transparency is never inferred from JPEG filenames", () => {
  assert.equal(mayContainTransparency("https://example.com/photo.jpg"), false);
  assert.equal(mayContainTransparency("https://example.com/photo.jpeg?token=1"), false);
});

test("PNG and WebP may contain transparency but still require pixel inspection", () => {
  assert.equal(mayContainTransparency("https://example.com/photo.png"), true);
  assert.equal(mayContainTransparency("blob:preview"), true);
  assert.equal(mayContainTransparency("https://example.com/photo.webp?download=1"), true);
});

test("only explicitly face-free memories enter the filmstrip", () => {
  const photos = [
    { id: "a", use_in_filmstrip: true },
    { id: "b", use_in_filmstrip: false },
    { id: "c", use_in_filmstrip: null },
  ];
  assert.deepEqual(getEligibleFilmstripPhotos(photos).map((photo) => photo.id), ["a"]);
});
