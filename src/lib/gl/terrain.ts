// Deterministic terrain + route geometry, built once on the CPU.
// The same height function places the route ribbon, the milestones and the HTML labels.

export type XZ = [number, number];

function hash(x: number, y: number) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function noise(x: number, y: number) {
  const xi = Math.floor(x),
    yi = Math.floor(y);
  const xf = x - xi,
    yf = y - yi;
  const u = xf * xf * (3 - 2 * xf),
    v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi),
    b = hash(xi + 1, yi),
    c = hash(xi, yi + 1),
    d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x: number, y: number) {
  let s = 0,
    amp = 0.5,
    f = 1;
  for (let i = 0; i < 5; i++) {
    s += amp * noise(x * f, y * f);
    f *= 2.03;
    amp *= 0.5;
  }
  return s;
}

/** Catmull-Rom through control points, `n` samples. */
export function spline(points: XZ[], n: number): XZ[] {
  const out: XZ[] = [];
  const seg = points.length - 1;
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1)) * seg;
    const k = Math.min(seg - 1, Math.floor(t));
    const f = t - k;
    const p0 = points[Math.max(0, k - 1)],
      p1 = points[k],
      p2 = points[k + 1],
      p3 = points[Math.min(seg, k + 2)];
    const c = (a: number, b: number, cc: number, d: number) =>
      0.5 *
      (2 * b +
        (-a + cc) * f +
        (2 * a - 5 * b + 4 * cc - d) * f * f +
        (-a + 3 * b - 3 * cc + d) * f * f * f);
    out.push([c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])]);
  }
  return out;
}

function distToPath(x: number, z: number, path: XZ[]) {
  let best = Infinity;
  for (let i = 0; i < path.length - 1; i++) {
    const [ax, az] = path[i],
      [bx, bz] = path[i + 1];
    const dx = bx - ax,
      dz = bz - az;
    const t = Math.max(
      0,
      Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)),
    );
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return best;
}

/** Height field: rolling hills with a valley carved along the route. */
export function makeHeight(path: XZ[]) {
  const coarse = path.filter((_, i) => i % 4 === 0);
  return (x: number, z: number) => {
    const base = fbm(x * 0.22 + 7.3, z * 0.22 + 1.7) * 2.1 - 0.75;
    const d = distToPath(x, z, coarse);
    const valley = Math.exp(-(d * d) / 1.4);
    return base * (1 - valley * 0.75) - valley * 0.12;
  };
}

export type Bounds = { x0: number; x1: number; z0: number; z1: number };

/** Interleaved [x, y, z, nx, ny, nz] grid + Uint16 indices (≤ 256×256). */
export function buildTerrain(
  height: (x: number, z: number) => number,
  b: Bounds,
  res: number,
) {
  const n = res + 1;
  const data = new Float32Array(n * n * 6);
  const e = 0.05;
  let o = 0;
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const x = b.x0 + ((b.x1 - b.x0) * i) / res;
      const z = b.z0 + ((b.z1 - b.z0) * j) / res;
      const y = height(x, z);
      const nx = height(x - e, z) - height(x + e, z);
      const nz = height(x, z - e) - height(x, z + e);
      const l = Math.hypot(nx, 2 * e, nz);
      data.set([x, y, z, nx / l, (2 * e) / l, nz / l], o);
      o += 6;
    }
  }
  const idx = new Uint16Array(res * res * 6);
  o = 0;
  for (let j = 0; j < res; j++)
    for (let i = 0; i < res; i++) {
      const a = j * n + i,
        c = a + n;
      idx.set([a, c, a + 1, a + 1, c, c + 1], o);
      o += 6;
    }
  return { data, idx };
}

/** Flat ribbon following the route, lifted above the ground: [x, y, z, t, side]. */
export function buildRibbon(
  path: XZ[],
  height: (x: number, z: number) => number,
  width: number,
  lift: number,
) {
  const data = new Float32Array(path.length * 2 * 5);
  let o = 0;
  for (let i = 0; i < path.length; i++) {
    const p = path[Math.min(i + 1, path.length - 1)],
      q = path[Math.max(i - 1, 0)];
    let dx = p[0] - q[0],
      dz = p[1] - q[1];
    const l = Math.hypot(dx, dz) || 1;
    dx /= l;
    dz /= l;
    const t = i / (path.length - 1);
    for (const side of [-1, 1]) {
      const x = path[i][0] - dz * width * side;
      const z = path[i][1] + dx * width * side;
      data.set([x, height(x, z) + lift, z, t, side], o);
      o += 5;
    }
  }
  return data;
}
