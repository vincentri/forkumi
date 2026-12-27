import assert from "node:assert/strict";
import test from "node:test";

import { scrollProgress } from "./scroll-progress.ts";

test("starts at zero below the viewport and finishes above it", () => {
  assert.deepEqual(scrollProgress(1000, 400, 1000), { enter: 0, pass: 0, exit: 0 });
  assert.deepEqual(scrollProgress(-400, 400, 1000), { enter: 1, pass: 1, exit: 1 });
});

test("entering completes before the element starts leaving", () => {
  assert.deepEqual(scrollProgress(340, 400, 1000), { enter: 1, pass: 660 / 1400, exit: 0 });
});

test("an element without height does not divide by zero", () => {
  assert.deepEqual(scrollProgress(0, 0, 1000), { enter: 1, pass: 1, exit: 0 });
});
