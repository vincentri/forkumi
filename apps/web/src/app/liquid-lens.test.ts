import assert from "node:assert/strict";
import test from "node:test";

import { lensMap } from "./liquid-lens.ts";

const shape = { width: 100, height: 40, radius: 20, bezel: 10 };
const map = lensMap(shape);
const at = (x: number, y: number): [number, number] => {
  const i = (y * shape.width + x) * 4;
  return [map[i], map[i + 1]];
};

test("the middle of the glass does not distort", () => {
  assert.deepEqual(at(50, 20), [128, 128]);
  assert.deepEqual(at(30, 15), [128, 128]);
});

test("the rim bends inwards on every side, more strongly at the border", () => {
  assert.ok(at(0, 20)[0] > at(4, 20)[0] && at(4, 20)[0] > 128);
  assert.ok(at(99, 20)[0] < 128);
  assert.ok(at(50, 0)[1] > 128);
  assert.ok(at(50, 39)[1] < 128);
});
