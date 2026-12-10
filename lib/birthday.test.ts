import assert from "node:assert/strict";
import test from "node:test";
import { formatBirthdayBadge, isValidBirthday } from "./birthday";

test("birthday fields may both be omitted", () => {
  assert.equal(isValidBirthday(null, null), true);
  assert.equal(formatBirthdayBadge(null, null), null);
});

test("validates month/day combinations without requiring a birth year", () => {
  assert.equal(isValidBirthday(29, 2), true);
  assert.equal(isValidBirthday(30, 2), false);
  assert.equal(isValidBirthday(31, 4), false);
  assert.equal(isValidBirthday(31, 12), true);
  assert.equal(isValidBirthday(1, 0), false);
  assert.equal(isValidBirthday(1, 13), false);
  assert.equal(isValidBirthday(8, null), false);
  assert.equal(isValidBirthday(null, 2), false);
});

test("formats a date badge with an ordinal day and abbreviated month", () => {
  assert.equal(formatBirthdayBadge(8, 2), "08TH FEB");
  assert.equal(formatBirthdayBadge(1, 1), "01ST JAN");
  assert.equal(formatBirthdayBadge(22, 3), "22ND MAR");
  assert.equal(formatBirthdayBadge(13, 12), "13TH DEC");
  assert.equal(formatBirthdayBadge(30, 2), null);
});
