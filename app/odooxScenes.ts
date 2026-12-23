// The OdooX scene, built from the same 4,096 blocks as the rest of the site.
import { hide, put, rgb, smooth, tint, type Formation, type Out, type V3 } from "./formations";
import { voxelize } from "./voxel";

const ink = rgb("#15242d"), red = rgb("#ee3f14"), gold = rgb("#ffb520"), green = rgb("#0fa183"), blue = rgb("#1f6fe5"), cream = rgb("#fff3dc");
const mix = [red, gold, green, blue];

// A robot arm lifts crates off a belt and stacks them.
function robot(): Formation {
  const S = 1.0, N = 5, U = S / N, shell: V3[] = [];
  for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (let z = 0; z < N; z++)
    if ([x, y, z].some((v) => v === 0 || v === N - 1)) shell.push([(x - 2) * U, (y - 2) * U, (z - 2) * U]);
  const CR = shell.length, STACK = 9, BELT = 4, L1 = 2.45, L2 = 2.25, Y0 = 1.15, T = 4.4;
  const base = voxelize([
    { a: [-1, 0, -1], b: [1, 0.35, 1], c: "#15242d", test: (x, _y, z) => Math.hypot(x, z) < 1 },
    { a: [-0.62, 0.35, -0.62], b: [0.62, 0.95, 0.62], c: "#fff3dc", test: (x, _y, z) => Math.hypot(x, z) < 0.62 },
  ], 560, 0.13);
  const slot = (k: number): V3 => [3.35, S / 2 + Math.floor(k / 3) * (S + 0.04), ((k % 3) - 1) * (S + 0.06)];
  const pick: V3 = [-3.3, 0.35 + S / 2, 0.35];
  const colorOf = (k: number) => mix[(k * 7 + 1) % 4];
  const crate = (o: Out, j: number, x: number, y: number, z: number, c: typeof ink, s = 1) => {
    const [a, b, d] = shell[j];
    put(o, x + a * s, y + b * s, z + d * s, U * 0.95 * s, U * 0.95 * s, U * 0.95 * s);
    tint(o, Math.abs(b) < U * 0.5 ? cream : c);
  };
  // Where the hand is at time t, worked out once per frame.
  let seen = -1, hand: V3 = [0, 0, 0], yaw = 0, elbow = [0, 0], wrist = [0, 0], n = 0, holding = false, u = 0;
  const pose = (t: number) => {
    if (seen === t) return;
    seen = t;
    t += T * 5; // start with a stack already going
    n = Math.floor(t / T) % STACK; u = (t / T) % 1;
    const to = slot(n), go = smooth(0.16, 0.5, u) - smooth(0.66, 0.96, u), dip = 1 - smooth(0.02, 0.1, u) + smooth(0.95, 1, u) * 0;
    const a0 = Math.atan2(pick[2], pick[0]), a1 = Math.atan2(to[2], to[0]);
    const r = Math.hypot(pick[0], pick[2]) * (1 - go) + Math.hypot(to[0], to[2]) * go;
    yaw = a0 + (a1 - a0) * go;
    const low = pick[1] * (1 - go) + to[1] * go, lift = Math.sin(Math.min(1, Math.max(0, go)) * Math.PI) * 1.1;
    const up = lift + dip * 0.35;
    hand = [Math.cos(yaw) * r, low + up, Math.sin(yaw) * r];
    holding = u > 0.1 && u < 0.58;
    const wx = r, wy = hand[1] + S / 2 + 0.42 - Y0, d = Math.min(L1 + L2 - 0.02, Math.hypot(wx, wy));
    const q = Math.atan2(wy, wx) + Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
    elbow = [Math.cos(q) * L1, Math.sin(q) * L1 + Y0]; wrist = [wx, wy + Y0];
  };
  const LIMB = 440, JOINT = 324, GRIP = 60, A = CR * STACK, B = A + CR, C = B + CR * BELT, D = C + 288, E = D + base.cells.length, F = E + LIMB * 2, G = F + JOINT, H = G + GRIP;
  const orange = rgb("#ff5a1f");
  return {
    bg: "#6fc0f2", yaw: 0.2, pitch: 0.3, half: [5, 3], floor: -1.6, sway: 0.22,
    frame: { x: 0.03, y: -0.1, w: 0.86, h: 0.66 }, phone: { x: 0, y: 0.19, w: 0.78, h: 0.42 },
    write(i, t, o) {
      pose(t);
      if (i < A) {
        const k = Math.floor(i / CR), [x, y, z] = slot(k), old = n === 0 ? 1 - smooth(0, 0.12, u) : 0;
        const s = k < n || (k === n && u >= 0.58) ? 1 : old;
        return s > 0 ? crate(o, i % CR, x, y - 1.6 + (1 - s) * 0.6, z, colorOf(k), s) : hide(o, x, y - 1.6, z);
      }
      if (i < B) return holding ? crate(o, i - A, hand[0], hand[1] - 1.6, hand[2], colorOf(n)) : crate(o, i - A, pick[0], pick[1] - 1.6, pick[2], colorOf((n + (u < 0.3 ? 0 : 1)) % STACK), u < 0.3 ? 1 : smooth(0.8, 0.95, u));
      if (i < C) {
        const j = i - B, k = Math.floor(j / CR) + 1, slide = smooth(0.6, 0.9, u) * 0;
        return crate(o, j % CR, pick[0] - k * 1.25 + slide, pick[1] - 1.6, pick[2], colorOf((n + k) % STACK), 1 - smooth(3, 4, k) * 0.5);
      }
      if (i < D) {
        const j = i - C, x = -8.1 + (((j % 48) / 48 + t * 0.02) % 1) * 5.5;
        put(o, x, -1.42, pick[2] + (Math.floor(j / 48) - 2.5) * 0.21, 0.105, 0.24, 0.2);
        return tint(o, ink, cream, j % 8 === 0 ? 0.8 : 0.12);
      }
      if (i < E) { const c = base.cells[i - D], s = base.size * 0.95; put(o, c.p[0], c.p[1] - 1.6, c.p[2], s, s, s); return tint(o, c.c); }
      const place = (r: number, y: number, side: number, s: number) => put(o, Math.cos(yaw) * r - Math.sin(yaw) * side, y - 1.6, Math.sin(yaw) * r + Math.cos(yaw) * side, s, s, s);
      if (i < F) {
        // Each limb is a hollow square tube.
        const j = i - E, k = Math.floor(j / LIMB), m = j % LIMB, ring = m % 20, along = Math.floor(m / 20) / 21;
        const e = Math.floor(ring / 5), f = (ring % 5) / 2.5 - 1, [p, q] = [[f, 1], [1, -f], [-f, -1], [-1, f]][e], w = k ? 0.22 : 0.3;
        const [x0, y0] = k ? elbow : [0, Y0], [x1, y1] = k ? wrist : elbow, d = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / d, ny = (x1 - x0) / d;
        place(x0 + (x1 - x0) * along + nx * p * w, y0 + (y1 - y0) * along + ny * p * w, q * w, k ? 0.135 : 0.16);
        return tint(o, orange, cream, along > 0.42 && along < 0.55 ? 1 : 0);
      }
      if (i < G) {
        // Shoulder, elbow and wrist: short drums lying on their side.
        const j = i - F, k = Math.floor(j / 108), m = j % 108, ring = m % 18, a = (ring / 18) * Math.PI * 2, w = Math.floor(m / 18) / 2.5 - 1;
        const [x, y] = [[0, Y0], elbow, wrist][k], R = [0.42, 0.34, 0.25][k], full = Math.abs(w) > 0.9 ? 0.55 : 1;
        place(x + Math.cos(a) * R * full, y + Math.sin(a) * R * full, w * [0.42, 0.36, 0.28][k], [0.17, 0.15, 0.12][k]);
        return tint(o, ink);
      }
      if (i < H) {
        const j = i - G, side = j < 30 ? 1 : -1, m = j % 30, grip = holding ? S / 2 + 0.07 : S / 2 + 0.2;
        const [r, y] = m < 14 ? [0, wrist[1] - 0.2 - (m % 2) * 0.1] : [0, wrist[1] - 0.3 - Math.floor((m - 14) / 4) * 0.13];
        const across = m < 14 ? (Math.floor(m / 2) / 6) * grip : grip;
        place(wrist[0] + r + (m < 14 ? 0 : ((m - 14) % 4) * 0.1 - 0.15), y, side * across, 0.13);
        return tint(o, ink);
      }
      return hide(o, 0, -1.4, 0);
    },
  };
}

export const odoox = { robot };
export type OdooxName = keyof typeof odoox;
