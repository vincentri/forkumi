/** Signed distance: negative inside the shape, positive outside. */
export type Sdf = (x: number, y: number, z: number) => number;
export type Bounds = {
  min: [number, number, number];
  max: [number, number, number];
};
export type SurfaceMesh = { positions: Float32Array; normals: Float32Array; indices: number[] };

/** Union of two distances with a soft fillet of radius `k` where they meet. */
export function smoothMin(a: number, b: number, k: number): number {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

/** Naive surface nets: one vertex per cell that crosses the surface, one quad per crossing edge. */
export function meshSdf(sdf: Sdf, { min, max }: Bounds, step: number): SurfaceMesh {
  const nx = Math.ceil((max[0] - min[0]) / step) + 1;
  const ny = Math.ceil((max[1] - min[1]) / step) + 1;
  const nz = Math.ceil((max[2] - min[2]) / step) + 1;
  const strides = [1, nx, nx * ny] as const;
  const at = (i: number, j: number, k: number): number => i + nx * (j + ny * k);

  const field = new Float32Array(nx * ny * nz);
  for (let k = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++)
        field[at(i, j, k)] = sdf(min[0] + i * step, min[1] + j * step, min[2] + k * step);

  const vertexOf = new Int32Array(field.length).fill(-1);
  const positions: number[] = [];
  const normals: number[] = [];

  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const cell = at(i, j, k);
        const sum = [0, 0, 0];
        let crossings = 0;
        for (let axis = 0; axis < 3; axis++) {
          const u = (axis + 1) % 3;
          const v = (axis + 2) % 3;
          for (let corner = 0; corner < 4; corner++) {
            const du = corner & 1;
            const dv = corner >> 1;
            const start = cell + du * strides[u] + dv * strides[v];
            const a = field[start];
            const b = field[start + strides[axis]];
            if (a < 0 === b < 0) continue;
            sum[axis] += a / (a - b);
            sum[u] += du;
            sum[v] += dv;
            crossings++;
          }
        }
        if (crossings === 0) continue;

        const x = min[0] + (i + sum[0] / crossings) * step;
        const y = min[1] + (j + sum[1] / crossings) * step;
        const z = min[2] + (k + sum[2] / crossings) * step;
        const e = step * 0.5;
        const gx = sdf(x + e, y, z) - sdf(x - e, y, z);
        const gy = sdf(x, y + e, z) - sdf(x, y - e, z);
        const gz = sdf(x, y, z + e) - sdf(x, y, z - e);
        const length = Math.hypot(gx, gy, gz) || 1;
        vertexOf[cell] = positions.length / 3;
        positions.push(x, y, z);
        normals.push(gx / length, gy / length, gz / length);
      }

  const indices: number[] = [];
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const cell = at(i, j, k);
        for (let axis = 0; axis < 3; axis++) {
          const inside = field[cell] < 0;
          if (inside === field[cell + strides[axis]] < 0) continue;
          const u = strides[(axis + 1) % 3];
          const v = strides[(axis + 2) % 3];
          const a = vertexOf[cell - u - v];
          const b = vertexOf[cell - v];
          const c = vertexOf[cell];
          const d = vertexOf[cell - u];
          if (inside) indices.push(a, b, c, a, c, d);
          else indices.push(a, c, b, a, d, c);
        }
      }

  return { positions: new Float32Array(positions), normals: new Float32Array(normals), indices };
}
