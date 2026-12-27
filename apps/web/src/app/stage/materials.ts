import {
  BufferAttribute,
  Color,
  DoubleSide,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type BufferGeometry,
  type ColorRepresentation,
  type Material,
} from "three";

/** Mirrors the brand tokens in forkumi.css. */
export const BRAND = {
  navy: "#1e2a56",
  purple: "#8e6fc6",
  purpleLight: "#c9b6e8",
  rose: "#e58fa0",
  roseLight: "#ffb3bf",
  gold: "#f5d257",
  goldDeep: "#f0b94a",
  peach: "#f3cf9b",
  white: "#ffffff",
} as const;

/** Soft vinyl-toy finish shared by everything on the stage. */
export function vinyl(color: ColorRepresentation, roughness = 0.42): Material {
  return new MeshPhysicalMaterial({
    color,
    roughness,
    clearcoat: 0.45,
    clearcoatRoughness: 0.35,
  });
}

/** Same finish, coloured by the vertex colours that `paint` writes. */
export function paintedVinyl(): Material {
  return new MeshStandardMaterial({ vertexColors: true, roughness: 0.42, side: DoubleSide });
}

/** Writes a gradient into vertex colours along `direction`, spanning the geometry's extent. */
export function paint<T extends BufferGeometry>(
  geometry: T,
  stops: readonly string[],
  direction: readonly [number, number, number],
): T {
  const position = geometry.getAttribute("position");
  const along = (i: number): number =>
    position.getX(i) * direction[0] +
    position.getY(i) * direction[1] +
    position.getZ(i) * direction[2];

  let low = Infinity;
  let high = -Infinity;
  for (let i = 0; i < position.count; i++) {
    low = Math.min(low, along(i));
    high = Math.max(high, along(i));
  }

  const colors = stops.map((stop) => new Color(stop));
  const mixed = new Color();
  const data = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    const t = ((along(i) - low) / (high - low || 1)) * (colors.length - 1);
    const index = Math.min(Math.floor(t), colors.length - 2);
    mixed.lerpColors(colors[index], colors[index + 1], t - index).toArray(data, i * 3);
  }
  geometry.setAttribute("color", new BufferAttribute(data, 3));
  return geometry;
}

export function solid(geometry: BufferGeometry, material: Material): Mesh {
  const mesh = new Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
