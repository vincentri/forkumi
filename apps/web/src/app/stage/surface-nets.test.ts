import assert from "node:assert/strict";
import test from "node:test";

import { meshSdf, smoothMin } from "./surface-nets.ts";

const sphere = meshSdf(
  (x, y, z) => Math.hypot(x, y, z) - 1,
  { min: [-1.3, -1.3, -1.3], max: [1.3, 1.3, 1.3] },
  0.1,
);

test("meshes a sphere with every vertex near the surface", () => {
  assert.ok(sphere.positions.length > 300);
  for (let i = 0; i < sphere.positions.length; i += 3) {
    const radius = Math.hypot(...sphere.positions.subarray(i, i + 3));
    assert.ok(Math.abs(radius - 1) < 0.03, `radius ${radius}`);
  }
});

test("closed surface: every edge is shared by exactly two triangles, facing outwards", () => {
  const edges = new Map<string, number>();
  let volume = 0;
  const p = sphere.positions;
  for (let i = 0; i < sphere.indices.length; i += 3) {
    const [a, b, c] = sphere.indices.slice(i, i + 3);
    for (const [s, e] of [
      [a, b],
      [b, c],
      [c, a],
    ]) {
      const key = s < e ? `${s}-${e}` : `${e}-${s}`;
      edges.set(key, (edges.get(key) ?? 0) + 1);
    }
    const [ax, ay, az] = p.subarray(a * 3, a * 3 + 3);
    const [bx, by, bz] = p.subarray(b * 3, b * 3 + 3);
    const [cx, cy, cz] = p.subarray(c * 3, c * 3 + 3);
    volume += (ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx)) / 6;
  }
  assert.ok([...edges.values()].every((count) => count === 2));
  // Positive signed volume means outward winding; a unit sphere holds about 4.19.
  assert.ok(Math.abs(volume - 4.19) < 0.15, `volume ${volume}`);
});

test("smoothMin only blends within its radius", () => {
  assert.equal(smoothMin(1, 5, 0.5), 1);
  assert.ok(smoothMin(1, 1, 0.5) < 1);
});
