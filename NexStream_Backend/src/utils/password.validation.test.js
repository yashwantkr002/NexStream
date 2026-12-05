
import test from "node:test";
import assert from "node:assert/strict";

import {
  getNewPasswordValidationError,
} from "./password.validation.js";

test("rejects missing or invalid password values", () => {
  assert.ok(getNewPasswordValidationError(""));
  assert.ok(getNewPasswordValidationError(null));
  assert.ok(getNewPasswordValidationError(undefined));
  assert.ok(getNewPasswordValidationError(123));
});

test("rejects passwords shorter than 15 characters", () => {
  assert.match(
    getNewPasswordValidationError("a".repeat(14)),
    /at least 15 characters/
  );
});

test("rejects whitespace-only passwords", () => {
  assert.match(
    getNewPasswordValidationError(" ".repeat(15)),
    /only whitespace/
  );
});

test("rejects passwords longer than 72 UTF-8 bytes", () => {
  assert.match(
    getNewPasswordValidationError("a".repeat(73)),
    /72 UTF-8 bytes/
  );
});

test("accepts a password exactly 72 UTF-8 bytes long", () => {
  assert.equal(
    getNewPasswordValidationError("a".repeat(72)),
    null
  );
});

test("accepts valid passphrases containing spaces", () => {
  assert.equal(
    getNewPasswordValidationError("my favourite movie is Interstellar"),
    null
  );
});

test("counts Unicode code points correctly", () => {
  assert.equal(
    getNewPasswordValidationError("😀".repeat(15)),
    null
  );
});

test("rejects Unicode passwords exceeding 72 UTF-8 bytes", () => {
  assert.match(
    getNewPasswordValidationError("😀".repeat(19)),
    /72 UTF-8 bytes/
  );
});
