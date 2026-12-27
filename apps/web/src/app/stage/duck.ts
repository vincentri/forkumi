import {
  BufferAttribute,
  BufferGeometry,
  CapsuleGeometry,
  ExtrudeGeometry,
  Group,
  Shape,
  SphereGeometry,
} from "three";

import { BRAND, paint, paintedVinyl, solid, vinyl } from "./materials.ts";
import { meshSdf, smoothMin } from "./surface-nets.ts";

/** Everything the duck reacts to. Angles in radians, `hop` runs 0 to 1, `leap` is its height. */
export type DuckPose = { lookX: number; lookY: number; hop: number; leap: number; time: number };
export type Duck = { root: Group; pose: (pose: DuckPose) => void };

const NECK_X = 0.8;
const NECK_RADIUS = 0.56;

/** Body, neck and head as one skin, traced from the 2D mascot. The duck faces +x. */
function bodyGeometry(): BufferGeometry {
  const tilt = 0.22;
  const cos = Math.cos(tilt);
  const sin = Math.sin(tilt);
  const [a, b, c] = [1.55, 1.2, 1.15];

  const { positions, normals, indices } = meshSdf(
    (x, y, z) => {
      const by = y + 0.42;
      const ex = (x * cos + by * sin) / a;
      const ey = (by * cos - x * sin) / b;
      const ez = z / c;
      const k0 = Math.hypot(ex, ey, ez);
      const k1 = Math.hypot(ex / a, ey / b, ez / c);
      const body = k1 === 0 ? -b : (k0 * (k0 - 1)) / k1;
      const neckY = y - Math.min(Math.max(y, -0.2), 1.62);
      const neck = Math.hypot(x - NECK_X, neckY, z) - NECK_RADIUS;
      return smoothMin(body, neck, 0.42);
    },
    { min: [-1.85, -1.95, -1.4], max: [1.85, 2.45, 1.4] },
    0.07,
  );

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new BufferAttribute(normals, 3));
  geometry.setIndex(indices);
  return geometry;
}

/** A wavy band: a closed rectangle section swept around the head. */
function crownGeometry(): BufferGeometry {
  const around = 120;
  const section: Array<[number, number]> = [
    [0, 0],
    [0.05, -0.02],
    [0.1, 0],
    [0.1, 1],
    [0.05, 1.03],
    [0, 1],
  ];
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= around; i++) {
    const angle = (i / around) * Math.PI * 2;
    const wave = Math.sin(angle * 7);
    for (const [out, up] of section) {
      const flare = 0.56 + out + up * 0.09;
      const y = up * 0.44 + wave * (0.035 + up * 0.05);
      positions.push(Math.cos(angle) * flare, y, Math.sin(angle) * flare);
    }
  }
  const n = section.length;
  for (let i = 0; i < around; i++)
    for (let j = 0; j < n; j++) {
      const a = i * n + j;
      const b = i * n + ((j + 1) % n);
      indices.push(a, b, a + n, b, b + n, a + n);
    }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return paint(geometry, [BRAND.peach, BRAND.roseLight, "#b79be8"], [1, 0, -0.4]);
}

/** Flattened teardrop, round at the shoulder and pointed at the back. */
function wingGeometry(): BufferGeometry {
  const geometry = new SphereGeometry(1, 48, 32);
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const taper = x < 0 ? 1 - 0.62 * x * x : 1;
    position.setXYZ(
      i,
      x * (x < 0 ? 1.12 : 0.8),
      position.getY(i) * 0.72 * taper + (x < 0 ? -0.22 * x * x : 0),
      position.getZ(i) * 0.24,
    );
  }
  geometry.computeVertexNormals();
  return paint(geometry, [BRAND.peach, BRAND.roseLight, "#b99fe9"], [1, 0.7, 0]);
}

function footGeometry(): BufferGeometry {
  const shape = new Shape();
  shape.moveTo(-0.16, 0);
  shape.quadraticCurveTo(0.12, 0.1, 0.42, 0.34);
  shape.quadraticCurveTo(0.4, 0.17, 0.56, 0);
  shape.quadraticCurveTo(0.4, -0.17, 0.42, -0.34);
  shape.quadraticCurveTo(0.12, -0.1, -0.16, 0);
  const geometry = new ExtrudeGeometry(shape, {
    depth: 0.05,
    bevelThickness: 0.04,
    bevelSize: 0.05,
    bevelSegments: 4,
    curveSegments: 10,
  });
  return geometry.rotateX(-Math.PI / 2);
}

export function createDuck(): Duck {
  const root = new Group();
  const torso = new Group();
  const head = new Group();
  const gold = vinyl(BRAND.goldDeep);
  const painted = paintedVinyl();
  root.add(torso);

  torso.add(solid(bodyGeometry(), vinyl(BRAND.white, 0.5)));

  const wings = [1, -1].map((side) => {
    const wing = solid(wingGeometry(), painted);
    wing.position.set(-0.12, -0.42, side * 1.1);
    wing.rotation.set(side * 0.08, side * -0.06, 0.32);
    torso.add(wing);
    return { wing, side };
  });

  const tail = solid(new SphereGeometry(1, 32, 24).scale(0.2, 0.34, 0.2), gold);
  tail.position.set(-1.62, 0, 0);
  tail.rotation.z = 0.55;
  torso.add(tail);

  // The neck is round, so the face can turn around its axis without deforming the body.
  head.position.set(NECK_X, 1.4, 0);
  torso.add(head);

  const crown = solid(crownGeometry(), painted);
  crown.position.set(0, 0.42, 0);
  crown.rotation.z = 0.14;
  head.add(crown);

  const beak = new Group();
  const upper = solid(new SphereGeometry(1, 40, 24).scale(0.52, 0.12, 0.34), gold);
  upper.position.set(0.32, 0.04, 0);
  upper.rotation.z = 0.08;
  const lower = solid(new SphereGeometry(1, 40, 24).scale(0.38, 0.09, 0.27), gold);
  lower.position.set(0.26, -0.08, 0);
  lower.rotation.z = -0.1;
  beak.add(upper, lower);
  beak.position.set(0.46, -0.14, 0);
  head.add(beak);

  const eyeMaterial = vinyl("#0c0f1d", 0.15);
  const eyes = [0.56, -0.56].map((angle) => {
    const eye = solid(new SphereGeometry(1, 24, 16).scale(0.05, 0.125, 0.075), eyeMaterial);
    eye.position.set(Math.cos(angle) * 0.555, 0.17, Math.sin(angle) * 0.555);
    eye.rotation.y = -angle;
    head.add(eye);
    return eye;
  });

  const feet = [0.42, -0.42].map((z) => {
    const foot = new Group();
    const leg = solid(new CapsuleGeometry(0.075, 0.7, 6, 12), gold);
    leg.position.y = 0.42;
    foot.add(leg, solid(footGeometry(), gold));
    foot.position.set(0.12, -2.12, z);
    root.add(foot);
    return foot;
  });

  return {
    root,
    pose({ lookX, lookY, hop, leap, time }) {
      const jump = Math.sin(hop * Math.PI);
      const breathe = Math.sin(time * 2.1);
      // Squash on take-off and landing, stretch at the top.
      const squash = 1 + breathe * 0.012 + jump * 0.08 - Math.sin(hop * Math.PI * 2) ** 2 * 0.1;

      root.position.y = jump * leap;
      torso.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
      torso.position.y = (squash - 1) * 1.6;
      torso.rotation.z = Math.sin(time * 1.05) * 0.025;

      head.rotation.y = -lookX;
      head.rotation.z = -lookY * 0.12;
      beak.rotation.z = -lookY * 0.25;
      lower.rotation.z = -0.1 - jump * 0.45;
      crown.position.y = 0.42 + jump * 0.22;

      // Two quick blinks roughly every four seconds.
      const cycle = time % 4.1;
      const blink = cycle < 0.13 || (cycle > 0.28 && cycle < 0.38) ? 0.12 : 1;
      for (const eye of eyes) eye.scale.y = blink;

      const flap = jump * Math.sin(time * 34) * 0.35 + jump * 0.6 + (breathe + 1) * 0.02;
      for (const { wing, side } of wings) wing.rotation.x = side * (0.08 - flap);
      feet.forEach((foot, i) => {
        foot.rotation.z = -jump * (0.7 + i * 0.2);
      });
      tail.rotation.x = Math.sin(time * 3.3) * 0.16;
    },
  };
}
