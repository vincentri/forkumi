import {
  CapsuleGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  MeshBasicMaterial,
  Path,
  Shape,
  SphereGeometry,
  SRGBColorSpace,
  TextureLoader,
  TorusGeometry,
  type BufferGeometry,
  type Object3D,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

import { createDuck } from "./duck.ts";
import { BRAND, paint, paintedVinyl, solid, vinyl } from "./materials.ts";

export type StageName =
  | "hero"
  | "cta"
  | "services"
  | "portfolio"
  | "packages"
  | "about"
  | "contact";

/** What a scene sees each frame. Pointer is -1 to 1, scroll progress 0 to 1. */
export type Frame = {
  time: number;
  pointerX: number;
  pointerY: number;
  /** How far the slot has risen into the viewport. */
  enter: number;
  /** How far the slot has left through the top. */
  exit: number;
  /** 0 to 1 while the reaction to a click plays, 0 otherwise. */
  hop: number;
};

export type StageScene = {
  root: Group;
  /** World-space box the camera must keep in view. */
  view: { width: number; height: number };
  update: (frame: Frame) => void;
};

function asteriskGeometry(): BufferGeometry {
  const arms = [0, 1, 2, 3].map((i) =>
    new CapsuleGeometry(0.1, 0.9, 6, 14).rotateZ((i * Math.PI) / 4),
  );
  return mergeGeometries(arms);
}

type Floater = {
  object: Object3D;
  at: [number, number, number];
  /** Parallax depth: larger values drift further with pointer and scroll. */
  depth: number;
  spin: number;
  size: number;
};

/** Bobbing, spinning, and drifting apart as the section scrolls away. */
function float(floaters: Floater[], frame: Frame): void {
  floaters.forEach(({ object, at, depth, spin, size }, i) => {
    const phase = i * 1.7;
    // Shrinks while drifting off, so nothing is cut by the edge of the canvas.
    const spread = 1 + frame.exit * 0.1;
    object.scale.setScalar(size * (1 - frame.exit * 0.8));
    object.position.set(
      at[0] * spread + frame.pointerX * depth * 0.22,
      at[1] * spread + Math.sin(frame.time * 1.1 + phase) * 0.12 + frame.exit * depth * 0.6,
      at[2] + Math.sin(frame.hop * Math.PI) * 0.4,
    );
    object.rotation.z = frame.time * spin + phase + frame.exit * 2.5;
    object.rotation.y = Math.sin(frame.time * 0.8 + phase) * 0.5 + frame.hop * Math.PI * 2;
  });
}

function asterisks(
  places: Array<{ at: [number, number, number]; size: number; color: string }>,
): Floater[] {
  const geometry = asteriskGeometry();
  return places.map(({ at, size, color }, i) => {
    const object = solid(geometry, vinyl(color, 0.35));
    return { object, at, size, depth: 0.6 + (i % 3) * 0.5, spin: i % 2 ? -0.35 : 0.28 };
  });
}

function hero(): StageScene {
  const root = new Group();
  const duck = createDuck();
  const turntable = new Group();
  turntable.add(duck.root);
  duck.root.position.x = -0.1;
  root.add(turntable);
  root.position.y = -0.4;

  const floaters = asterisks([
    { at: [-2.05, 1.75, -0.6], size: 0.72, color: BRAND.purple },
    { at: [1.85, 2.15, -1], size: 0.52, color: BRAND.rose },
    { at: [2.05, -1.2, 0.5], size: 0.6, color: BRAND.gold },
    { at: [-2.2, -1.75, 0.6], size: 0.42, color: BRAND.rose },
    { at: [-0.75, 2.45, -1.4], size: 0.34, color: BRAND.gold },
  ]);
  root.add(...floaters.map((f) => f.object));

  return {
    root,
    // Taller than the duck, and set low, to leave headroom for its jump.
    view: { width: 4.9, height: 5.95 },
    update(frame) {
      // Lands on its feet once, then follows the pointer; scrolling spins it away.
      const landed = Math.min(frame.time / 0.9, 1);
      const ease = 1 - (1 - landed) ** 3;
      turntable.scale.setScalar(0.6 + 0.4 * ease);
      turntable.rotation.y =
        -0.62 + (1 - ease) * 2.4 + frame.pointerX * 0.22 + frame.exit * 2.2 + spin(frame.hop);
      turntable.rotation.x = frame.pointerY * 0.08 + frame.exit * 0.3;
      turntable.position.y = frame.exit * 0.9;
      duck.pose({
        lookX: frame.pointerX * 0.6,
        lookY: frame.pointerY,
        hop: landed < 1 ? landed : frame.hop,
        leap: 0.6,
        time: frame.time,
      });
      duck.root.position.x = -0.1;
      float(floaters, frame);
    },
  };
}

function spin(hop: number): number {
  const eased = hop * hop * (3 - 2 * hop);
  return eased * Math.PI * 2;
}

/** The duck rises from behind the bottom edge and faces the visitor. */
function cta(): StageScene {
  const root = new Group();
  const duck = createDuck();
  const turntable = new Group();
  turntable.add(duck.root);
  duck.root.position.x = -0.55;
  root.add(turntable);

  const floaters = asterisks([
    { at: [-4.3, 0.5, -1], size: 0.8, color: BRAND.gold },
    { at: [4.2, 0.9, -1], size: 0.7, color: BRAND.rose },
    { at: [-2.7, -0.55, 0.4], size: 0.42, color: BRAND.purpleLight },
    { at: [2.8, -0.7, 0.5], size: 0.5, color: BRAND.purple },
  ]);
  root.add(...floaters.map((f) => f.object));

  return {
    root,
    view: { width: 4.4, height: 3.1 },
    update(frame) {
      const rise = Math.min(Math.max((frame.enter - 0.35) / 0.6, 0), 1);
      const ease = 1 - (1 - rise) ** 3;
      turntable.position.y = -4.6 + ease * 3.25;
      turntable.rotation.y = -1.15 + (1 - ease) * 1.6 + frame.pointerX * 0.3 + spin(frame.hop);
      duck.pose({
        lookX: frame.pointerX * 0.7,
        lookY: frame.pointerY,
        hop: frame.hop,
        leap: 0.25,
        time: frame.time,
      });
      float(floaters, frame);
    },
  };
}

/** Rounded rectangle centred on the origin; `corner` squares off the bottom right, as in the logo. */
function roundedRect(w: number, h: number, r: number, corner = r): Shape {
  const [x, y] = [w / 2, h / 2];
  const shape = new Shape();
  shape.moveTo(-x + r, y);
  shape.lineTo(x - r, y);
  shape.quadraticCurveTo(x, y, x, y - r);
  shape.lineTo(x, -y + corner);
  if (corner > 0) shape.quadraticCurveTo(x, -y, x - corner, -y);
  shape.lineTo(-x + r, -y);
  shape.quadraticCurveTo(-x, -y, -x, -y + r);
  shape.lineTo(-x, y - r);
  shape.quadraticCurveTo(-x, y, -x + r, y);
  return shape;
}

function extrude(shape: Shape, depth: number, bevel = 0.06): BufferGeometry {
  return new ExtrudeGeometry(shape, {
    depth,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 5,
    curveSegments: 18,
  }).translate(0, 0, -depth / 2);
}

/** The brand mark: white leaf plate with three slanted stripes forming the F. */
function logoMark(): Group {
  const mark = new Group();
  mark.add(solid(extrude(roundedRect(2.6, 2.6, 0.85, 0), 0.3, 0.1), vinyl(BRAND.white, 0.5)));

  // Stripe coordinates come from logo.svg (200 units wide, y down).
  const unit = (value: number): number => ((value - 100) / 200) * 2.6;
  const stripes: Array<[number, number, number, string, string]> = [
    [58, 150, 134, "#ab8cdb", "#6e51a6"],
    [96, 130, 114, "#f4b0bc", "#dd7b91"],
    [134, 112, 96, "#f8dd8e", "#ecbc50"],
  ];
  for (const [top, right, slant, from, to] of stripes) {
    const [y0, y1] = [-unit(top), -unit(top + 28)];
    const left = unit(84);
    const shape = new Shape();
    shape.moveTo(left, y0);
    shape.lineTo(unit(right), y0);
    shape.lineTo(unit(slant), y1);
    shape.lineTo(left, y1);
    shape.absarc(left, (y0 + y1) / 2, (y0 - y1) / 2, -Math.PI / 2, -Math.PI * 1.5, true);
    const stripe = solid(paint(extrude(shape, 0.16, 0.04), [from, to], [1, 0, 0]), paintedVinyl());
    stripe.position.z = 0.32;
    mark.add(stripe);
  }
  return mark;
}

function pencil(): Group {
  const group = new Group();
  const part = (geometry: BufferGeometry, color: string, y: number): void => {
    const mesh = solid(geometry, vinyl(color));
    mesh.position.y = y;
    group.add(mesh);
  };
  part(new CylinderGeometry(0.24, 0.24, 1.3, 6), BRAND.gold, 0);
  part(new CylinderGeometry(0.24, 0.07, 0.36, 6), BRAND.peach, -0.83);
  part(new CylinderGeometry(0.075, 0.01, 0.14, 12), BRAND.navy, -1.07);
  part(new CylinderGeometry(0.25, 0.25, 0.14, 24), BRAND.purpleLight, 0.72);
  part(new SphereGeometry(0.235, 24, 16).scale(1, 0.8, 1), BRAND.rose, 0.82);
  return group;
}

function heart(): Object3D {
  const shape = new Shape();
  shape.moveTo(0, -0.62);
  shape.bezierCurveTo(-0.95, 0, -0.72, 0.62, -0.34, 0.62);
  shape.bezierCurveTo(-0.14, 0.62, 0, 0.48, 0, 0.32);
  shape.bezierCurveTo(0, 0.48, 0.14, 0.62, 0.34, 0.62);
  shape.bezierCurveTo(0.72, 0.62, 0.95, 0, 0, -0.62);
  const geometry = extrude(shape, 0.2, 0.14);
  return solid(
    paint(geometry, [BRAND.rose, BRAND.roseLight, BRAND.purpleLight], [1, 1, 0]),
    paintedVinyl(),
  );
}

/** Browser window; shows `image` on its screen once it has loaded. */
function browserWindow(width: number, tint: string, image?: string): Group {
  const height = width * 0.75;
  const group = new Group();
  group.add(solid(extrude(roundedRect(width, height, 0.16), 0.12, 0.04), vinyl(BRAND.white, 0.5)));

  const bar = 0.26;
  const screenShape = roundedRect(width - 0.16, height - bar - 0.12, 0.08);
  const screen = solid(extrude(screenShape, 0.02, 0.01), vinyl(tint));
  screen.position.set(0, -bar / 2 + 0.02, 0.11);
  screen.castShadow = false;
  group.add(screen);

  [BRAND.rose, BRAND.gold, BRAND.purple].forEach((color, i) => {
    const dot = solid(new SphereGeometry(0.045, 16, 12), vinyl(color));
    dot.position.set(-width / 2 + 0.18 + i * 0.14, height / 2 - 0.15, 0.11);
    group.add(dot);
  });

  if (image) {
    new TextureLoader().setCrossOrigin("anonymous").load(image, (texture) => {
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = 8;
      const [w, h] = [width - 0.16, height - bar - 0.12];
      const ratio = texture.image.width / texture.image.height;
      // ExtrudeGeometry UVs are in shape units; map them to a top-aligned cover crop.
      const scale = Math.max(w / ratio, h);
      texture.repeat.set(1 / (scale * ratio), 1 / scale);
      texture.offset.set(0.5, 1 - h / 2 / scale);
      const shot = solid(screen.geometry, vinyl(tint));
      shot.material = new MeshBasicMaterial({ map: texture, toneMapped: false });
      shot.position.copy(screen.position);
      shot.position.z += 0.012;
      shot.castShadow = false;
      group.add(shot);
    });
  }
  return group;
}

/** One object per service category: branding, graphic, social and website. */
function services(): StageScene {
  const root = new Group();
  const logo = logoMark();
  logo.scale.setScalar(0.62);
  const items: Array<{ object: Object3D; at: [number, number, number]; turn: number }> = [
    { object: logo, at: [-0.95, 0.75, 0], turn: 0.35 },
    { object: pencil(), at: [1, 0.85, 0.2], turn: -0.5 },
    { object: browserWindow(1.7, BRAND.purpleLight), at: [0.85, -0.95, 0], turn: -0.3 },
    { object: heart(), at: [-1, -1, 0.3], turn: 0.4 },
  ];
  const floaters = asterisks([
    { at: [0, 0, -0.8], size: 0.5, color: BRAND.gold },
    { at: [2.2, 0, -0.8], size: 0.36, color: BRAND.rose },
    { at: [-2.2, -0.1, -0.6], size: 0.34, color: BRAND.purple },
  ]);
  root.add(...items.map((item) => item.object), ...floaters.map((f) => f.object));

  return {
    root,
    view: { width: 5, height: 4.1 },
    update(frame) {
      items.forEach(({ object, at, turn }, i) => {
        const phase = i * 1.4;
        const spread = 1 + frame.exit * 0.5;
        object.position.set(
          at[0] * spread,
          at[1] * spread + Math.sin(frame.time * 1.2 + phase) * 0.09,
          at[2],
        );
        object.rotation.set(
          frame.pointerY * -0.25 + Math.sin(frame.time * 0.9 + phase) * 0.12,
          turn + frame.pointerX * 0.45 + frame.exit * 1.5 + spin(frame.hop),
          (i === 1 ? -0.5 : turn * -0.25) + Math.sin(frame.time * 0.7 + phase) * 0.06,
        );
      });
      float(floaters, frame);
    },
  };
}

/** Client work in a loose stack of browser windows. */
function portfolio(images: string[]): StageScene {
  const root = new Group();
  const fan = new Group();
  root.add(fan);
  const tints = [BRAND.purpleLight, BRAND.roseLight, BRAND.gold];
  const windows = tints.map((tint, i) => {
    const object = browserWindow(2.7, tint, images[i]);
    fan.add(object);
    return object;
  });
  const floaters = asterisks([
    { at: [-2.2, 1.35, 0.2], size: 0.46, color: BRAND.gold },
    { at: [2.2, -1.3, 0.6], size: 0.5, color: BRAND.rose },
  ]);
  root.add(...floaters.map((f) => f.object));

  return {
    root,
    view: { width: 5, height: 4 },
    update(frame) {
      fan.rotation.set(0.1 - frame.pointerY * 0.12, -0.45 + frame.pointerX * 0.3, 0.04);
      const open = 1 + frame.exit * 1.2 + Math.sin(frame.hop * Math.PI) * 0.5;
      windows.forEach((object, i) => {
        object.position.set(
          (i - 1) * -0.62 * open,
          (i - 1) * 0.42 * open + Math.sin(frame.time + i) * 0.05,
          (1 - i) * 0.75 * open,
        );
        object.rotation.z = (i - 1) * 0.07 * open;
      });
      float(floaters, frame);
    },
  };
}

/** Three plans as a podium, with the duck on the popular one. */
function packages(): StageScene {
  const root = new Group();
  const podium = new Group();
  root.add(podium);
  const blocks: Array<[number, number, string]> = [
    [-1.3, 0.85, BRAND.roseLight],
    [0, 1.45, BRAND.purple],
    [1.3, 1.1, BRAND.gold],
  ];
  const columns = blocks.map(([x, height, color]) => {
    const block = solid(new RoundedBoxGeometry(1.22, height, 1.22, 6, 0.14), vinyl(color));
    podium.add(block);
    return { block, x, height };
  });
  const duck = createDuck();
  const perch = new Group();
  duck.root.position.x = -0.12;
  perch.scale.setScalar(0.42);
  perch.rotation.y = -0.2;
  perch.add(duck.root);
  podium.add(perch);
  const floaters = asterisks([
    { at: [-1.7, 1.2, -0.5], size: 0.44, color: BRAND.gold },
    { at: [1.75, 1.25, -0.5], size: 0.4, color: BRAND.rose },
  ]);
  root.add(...floaters.map((f) => f.object));

  return {
    root,
    view: { width: 5, height: 4.4 },
    update(frame) {
      podium.rotation.set(0.16, -0.38 + frame.pointerX * 0.3 + frame.exit * 0.9, 0);
      columns.forEach(({ block, x, height }, i) => {
        const grown = Math.min(Math.max((frame.time - i * 0.14) / 0.8, 0.02), 1);
        const ease = 1 - (1 - grown) ** 3;
        block.scale.y = ease;
        block.position.set(x, -1.9 + (height * ease) / 2, 0);
        if (i === 1) perch.position.y = -1.9 + height * ease + 0.93;
      });
      duck.pose({
        lookX: frame.pointerX * 0.7,
        lookY: frame.pointerY,
        hop: frame.hop,
        leap: 1,
        time: frame.time,
      });
      float(floaters, frame);
    },
  };
}

function about(): StageScene {
  const root = new Group();
  const mark = logoMark();
  const ring = solid(new TorusGeometry(2, 0.07, 16, 90), vinyl(BRAND.gold));
  root.add(mark, ring);
  const floaters = asterisks([
    { at: [-1.9, 1.2, 0.3], size: 0.42, color: BRAND.rose },
    { at: [1.95, -1.1, 0.4], size: 0.5, color: BRAND.purple },
  ]);
  root.add(...floaters.map((f) => f.object));

  return {
    root,
    view: { width: 4.9, height: 4.2 },
    update(frame) {
      mark.position.y = Math.sin(frame.time * 1.1) * 0.08;
      mark.rotation.set(
        -frame.pointerY * 0.3,
        -0.5 +
          frame.pointerX * 0.5 +
          Math.sin(frame.time * 0.6) * 0.15 +
          frame.exit * 2 +
          spin(frame.hop),
        0,
      );
      ring.rotation.set(1.25 + frame.pointerY * 0.15, 0.35 + Math.sin(frame.time * 0.5) * 0.2, 0);
      float(floaters, frame);
    },
  };
}

function contact(): StageScene {
  const root = new Group();
  const bubble = (width: number, color: string, tail: 1 | -1): Group => {
    const group = new Group();
    const shape = roundedRect(width, width * 0.62, width * 0.24);
    const tailPath = new Path()
      .moveTo(tail * width * 0.12, -width * 0.24)
      .lineTo(tail * width * 0.4, -width * 0.52)
      .lineTo(tail * width * 0.38, -width * 0.2);
    group.add(
      solid(extrude(shape, 0.3, 0.12), vinyl(color)),
      solid(extrude(new Shape(tailPath.getPoints()), 0.18, 0.05), vinyl(color)),
    );
    return group;
  };
  const front = bubble(2.6, BRAND.white, -1);
  const back = bubble(1.7, BRAND.purple, 1);
  const dots = [BRAND.purple, BRAND.rose, BRAND.gold].map((color, i) => {
    const dot = solid(new SphereGeometry(0.17, 28, 20), vinyl(color));
    dot.position.set((i - 1) * 0.55, 0, 0.32);
    front.add(dot);
    return dot;
  });
  root.add(back, front);
  const floaters = asterisks([
    { at: [-1.9, 1.1, -0.2], size: 0.44, color: BRAND.gold },
    { at: [2, -1.2, 0.3], size: 0.46, color: BRAND.rose },
  ]);
  root.add(...floaters.map((f) => f.object));

  return {
    root,
    view: { width: 4.9, height: 4 },
    update(frame) {
      const sway = frame.pointerX * 0.4 + frame.exit * 1.4;
      front.position.set(-0.35, -0.35 + Math.sin(frame.time * 1.2) * 0.07, 0.5);
      front.rotation.set(-frame.pointerY * 0.2, -0.3 + sway + spin(frame.hop), 0.03);
      back.position.set(0.95, 0.95 + Math.sin(frame.time * 1.2 + 1.5) * 0.09, -0.6);
      back.rotation.set(-frame.pointerY * 0.2, -0.45 + sway, -0.06);
      // Typing indicator.
      dots.forEach((dot, i) => {
        dot.position.y = Math.max(Math.sin(frame.time * 4 - i * 0.7), 0) * 0.18;
      });
      float(floaters, frame);
    },
  };
}

export function createScene(name: StageName, images: string[]): StageScene {
  switch (name) {
    case "hero":
      return hero();
    case "cta":
      return cta();
    case "services":
      return services();
    case "portfolio":
      return portfolio(images);
    case "packages":
      return packages();
    case "about":
      return about();
    case "contact":
      return contact();
  }
}
