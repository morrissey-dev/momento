import assert from "node:assert/strict";
import test from "node:test";
import { getOccasionEffectProfile, normalizeCelebrationIntensity } from "./celebration";

test("unknown and missing intensity values use the festive default", () => {
  assert.equal(normalizeCelebrationIntensity(undefined), "festive");
  assert.equal(normalizeCelebrationIntensity("unexpected"), "festive");
});

test("birthday effects scale with intensity", () => {
  assert.deepEqual(getOccasionEffectProfile("Birthday", "elegant"), {
    ribbons: 0,
    confetti: 2,
    fireworks: 0,
    petals: 3,
    balloons: 0,
    flowers: true,
    laurel: false,
    medal: false,
  });
  assert.equal(getOccasionEffectProfile("Birthday", "festive").balloons, 3);
  assert.equal(getOccasionEffectProfile("Birthday", "grand").fireworks, 3);
});

test("graduation keeps gold-themed motifs without birthday decorations", () => {
  const graduation = getOccasionEffectProfile("Graduation", "festive");
  assert.equal(graduation.laurel, true);
  assert.equal(graduation.confetti, 10);
  assert.equal(graduation.balloons, 0);
  assert.equal(graduation.petals, 0);
});

test("appreciation uses flowers and petals rather than ribbons or fireworks", () => {
  const appreciation = getOccasionEffectProfile("Appreciation", "grand");
  assert.equal(appreciation.flowers, true);
  assert.equal(appreciation.ribbons, 0);
  assert.equal(appreciation.fireworks, 0);
  assert.equal(appreciation.balloons, 0);
});
