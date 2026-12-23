// One scene per role, plus education. The student hall lives in formations.ts.
import { COUNT, hide, put, rand, rgb, smooth, tint, white, type Formation } from "./formations";
import { rounded, voxelize, type Part } from "./voxel";

const red = rgb("#ee3f14"), gold = rgb("#ffb520"), green = rgb("#0fa183"), blue = rgb("#1f6fe5"), cream = rgb("#fff3dc"), pink = rgb("#ff86ab");

// Full stack: a rocket whose stages are the layers of the product.
function rocket(): Formation {
  const R = 0.98, FIRE = 170, SMOKE = 330;
  const round = (r: number): Part["test"] => (x, _y, z) => Math.hypot(x, z) < r;
  const parts: Part[] = [
    { a: [-2.7, -3.75, -2.2], b: [2.7, -3.5, 2.2], c: "#15242d", test: (x, _y, z) => (x / 2.7) ** 2 + (z / 2.2) ** 2 < 1 },
    // Launch tower
    ...[[-2.35, -0.3], [-1.85, -0.3], [-2.35, 0.2], [-1.85, 0.2]].map(([x, z]): Part => ({ a: [x - 0.07, -3.5, z - 0.07], b: [x + 0.07, 2.1, z + 0.07], c: "#15242d" })),
    ...Array.from({ length: 8 }, (_, k): Part => ({ a: [-2.42, -3 + k * 0.7, -0.37], b: [-1.78, -2.87 + k * 0.7, 0.27], c: "#15242d", test: (x, _y, z) => Math.abs(x + 2.1) > 0.17 || Math.abs(z + 0.05) > 0.17 })),
    { a: [-1.8, 1.45, -0.15], b: [-1.15, 1.62, 0.1], c: "#ee3f14" },
    // Stages, bottom to top
    { a: [-0.6, -2.35, -0.6], b: [0.6, -1.95, 0.6], c: "#15242d", tag: 1, test: round(0.6) },
    { a: [-R, -1.95, -R], b: [R, -0.75, R], c: "#1f6fe5", tag: 1, test: round(R) },
    { a: [-R, -0.75, -R], b: [R, -0.6, R], c: "#ffb520", tag: 1, test: round(R + 0.02) },
    { a: [-R, -0.6, -R], b: [R, 0.5, R], c: "#fff3dc", tag: 1, test: round(R) },
    { a: [-R, 0.5, -R], b: [R, 0.65, R], c: "#ffb520", tag: 1, test: round(R + 0.02) },
    { a: [-R, 0.65, -R], b: [R, 1.95, R], c: "#fff3dc", tag: 1, test: round(R) },
    { a: [-R, 1.95, -R], b: [R, 3.6, R], c: "#ee3f14", tag: 1, test: (x, y, z) => Math.hypot(x, z) < R * (1 - ((y - 1.95) / 1.7) ** 1.7) },
    { a: [-0.5, 0.82, 0.7], b: [0.5, 1.82, 1.08], c: "#15242d", tag: 1, test: (x, y) => Math.hypot(x, y - 1.32) < 0.5 },
    { a: [-0.34, 0.98, 0.8], b: [0.34, 1.66, 1.16], c: "#9cd4ff", tag: 1, test: (x, y) => Math.hypot(x, y - 1.32) < 0.34 },
  ];
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const far = 1.8, th = 0.12;
    parts.push({ a: [dx ? Math.min(dx * 0.85, dx * far) : -th, -2.6, dz ? Math.min(dz * 0.85, dz * far) : -th], b: [dx ? Math.max(dx * 0.85, dx * far) : th, -0.7, dz ? Math.max(dz * 0.85, dz * far) : th], c: "#ee3f14", tag: 1, test: (x, y, z) => { const r = Math.abs(dx ? x : z) - 0.85; return y < -0.7 - r * 1.05 && y > -1.75 - r * 0.9; } });
  }
  const { cells, size } = voxelize(parts, COUNT - FIRE - SMOKE, 0.12);
  return {
    bg: "#ff9838", yaw: 0.42, pitch: 0.1, half: [3.2, 4.1], floor: -3.75, sway: 0.24,
    frame: { x: 0.06, y: -0.035, w: 0.5, h: 0.84 }, phone: { x: 0, y: 0.19, w: 0.9, h: 0.44 },
    pins: [[1, 1.55, 0.4], [1, 0.15, 0.4], [1, -1.2, 0.4]],
    write(i, t, o, ptr) {
      const up = 0.32 + 0.16 * Math.sin(t * 1.1), sx = 0.015 * Math.sin(t * 31) + ptr.x * 0.06;
      if (i < cells.length) {
        const c = cells[i], s = size * 0.97;
        put(o, c.p[0] + (c.tag ? sx : 0), c.p[1] + (c.tag ? up : 0), c.p[2], s, s, s);
        return tint(o, c.c, white, rand(i) * 0.05);
      }
      const j = i - cells.length;
      if (j < FIRE) {
        const q = (rand(j) + t * (1.5 + rand(j + 7))) % 1, a = rand(j + 3) * Math.PI * 2, r = (0.48 * Math.sqrt(rand(j + 5))) * (1 - q * 0.55), s = 0.26 * (1 - q * 0.75);
        put(o, Math.cos(a) * r + sx, -2.3 + up - q * 1.35, Math.sin(a) * r, s, s * 1.3, s);
        return tint(o, q < 0.35 ? cream : gold, q < 0.35 ? gold : red, q < 0.35 ? q * 2.8 : (q - 0.35) * 1.5);
      }
      if (j < FIRE + SMOKE) {
        const k = j - FIRE, q = (rand(k + 40) + t * 0.22) % 1, a = rand(k + 43) * Math.PI * 2, r = 0.35 + q * 2.6, s = (0.16 + 0.36 * rand(k + 47)) * smooth(0, 0.12, q) * (1 - smooth(0.6, 1, q));
        put(o, Math.cos(a) * r, -3.4 + s / 2 + q * q * 0.75 * rand(k + 51), Math.sin(a) * r * 0.85, s, s, s);
        return tint(o, cream, white, rand(k));
      }
      hide(o, 0, -3.4, 0);
    },
  };
}

// AI engineer: messy data goes in one ear and comes out sorted. The eyes follow the cursor.
function android(): Formation {
  const EYE = 5, E = 0.15, FLOW = 260, OUT = 180, MOUTH = 11;
  const eye: [number, number][] = [];
  for (let x = 0; x < EYE; x++) for (let y = 0; y < EYE; y++) if (!((x === 0 || x === EYE - 1) && (y === 0 || y === EYE - 1))) eye.push([(x - 2) * E, (y - 2) * E]);
  const { cells, size } = voxelize([
    { a: [-1.95, -1.45, -1.3], b: [1.95, 1.55, 1.3], c: "#fff3dc", test: rounded([-1.98, -1.48, -1.4], [1.98, 1.58, 1.4]) },
    { a: [-1.55, -0.95, 1.1], b: [1.55, 1.1, 1.4], c: "#15242d", test: rounded([-1.6, -1, -3], [1.6, 1.15, 3]) },
    { a: [-2.35, -0.55, -0.55], b: [-1.8, 0.6, 0.55], c: "#ee3f14", test: (_x, y, z) => Math.hypot(y, z) < 0.56 },
    { a: [1.8, -0.55, -0.55], b: [2.35, 0.6, 0.55], c: "#ee3f14", test: (_x, y, z) => Math.hypot(y, z) < 0.56 },
    { a: [-0.09, 1.5, -0.09], b: [0.09, 2.2, 0.09], c: "#15242d" }, { a: [-0.28, 2.15, -0.28], b: [0.28, 2.7, 0.28], c: "#ffb520", tag: 1, test: rounded([-0.28, 2.15, -0.28], [0.28, 2.7, 0.28]) },
    { a: [-0.65, -1.95, -0.55], b: [0.65, -1.4, 0.55], c: "#15242d" },
    { a: [-1.75, -2.7, -0.95], b: [1.75, -1.9, 0.95], c: "#ee3f14", test: rounded([-1.8, -3.7, -1], [1.8, -1.9, 1]) },
  ], COUNT - eye.length * 2 - MOUTH - FLOW - OUT, 0.12);
  const hues = [red, gold, blue, pink, green], A = cells.length, B = A + eye.length * 2, C = B + MOUTH, D = C + FLOW;
  return {
    bg: "#2cc0bd", yaw: -0.2, pitch: 0.12, half: [4.6, 3.1], floor: -2.7, sway: 0.34,
    frame: { x: -0.21, y: -0.01, w: 0.59, h: 0.8 }, phone: { x: 0, y: 0.2, w: 0.98, h: 0.42 },
    write(i, t, o, ptr) {
      const nod = 0.05 * Math.sin(t * 1.3);
      if (i < A) {
        const c = cells[i], s = size * 0.97;
        put(o, c.p[0], c.p[1] + (c.p[1] > -1.5 ? nod : 0), c.p[2], s, s, s);
        return tint(o, c.c, white, c.tag ? 0.5 + 0.5 * Math.sin(t * 4) : rand(i) * 0.05);
      }
      if (i < B) {
        const j = i - A, side = j < eye.length ? -1 : 1, [x, y] = eye[j % eye.length], blink = 1 - 0.88 * smooth(0.965, 0.985, (t * 0.27) % 1) * (1 - smooth(0.985, 1, (t * 0.27) % 1));
        put(o, side * 0.72 + x + ptr.x * 0.3, 0.27 + y * blink + ptr.y * 0.2 + nod, 1.44, E * 0.96, E * 0.96 * blink, 0.14);
        return tint(o, rgbEye);
      }
      if (i < C) {
        const x = i - B - (MOUTH - 1) / 2, h = 0.08 + 0.2 * Math.abs(Math.sin(t * 5 + x * 0.9)) * (0.5 + 0.5 * Math.sin(t * 0.9));
        put(o, x * 0.13, -0.5 + nod, 1.44, 0.115, h, 0.12);
        return tint(o, gold);
      }
      if (i < D) {
        const j = i - C, q = (rand(j) + t * 0.13) % 1, wide = (1 - q) ** 0.8, s = (0.12 + 0.16 * rand(j + 2)) * smooth(0, 0.1, q) * (1 - smooth(0.94, 1, q) * 0.8);
        put(o, -5.1 + q * 2.9, nod + (rand(j + 5) - 0.5) * 3.9 * wide + 0.1 * Math.sin(t * 2 + j), (rand(j + 9) - 0.5) * 2.4 * wide, s, s, s);
        return tint(o, hues[j % 5]);
      }
      const j = i - D;
      if (j >= OUT) return hide(o, 0, -2.4, 0);
      const lane = j % 5, n = Math.floor(j / 5), q = (n / (OUT / 5) + t * 0.05) % 1, fan = smooth(0, 0.3, q), s = 0.2 * smooth(0, 0.06, q) * (1 - smooth(0.9, 1, q));
      put(o, 2.3 + q * 2.15, nod * (1 - fan) + (lane - 2) * 0.42 * fan, 0, s * 0.3, s, s);
      tint(o, hues[lane]);
    },
  };
}
const rgbEye = rgb("#7df0d0");

// Education: a graduation cap on a stack of books.
function cap(): Formation {
  const TASSEL = 46, books: [string, number, number, number][] = [["#1f6fe5", 2.5, 0.1, 1.7], ["#ffb520", 2.2, -0.15, 1.55], ["#0fa183", 2.35, 0.12, 1.6], ["#ee3f14", 2, -0.05, 1.45]];
  const parts: Part[] = books.flatMap(([c, w, dx, d], k): Part[] => {
    const y = -2.55 + k * 0.56;
    return [
      { a: [dx - w, y, -d], b: [dx + w, y + 0.52, d], c },
      { a: [dx - w + 0.26, y + 0.13, -d - 0.02], b: [dx + w + 0.02, y + 0.39, d + 0.02], c: "#fff3dc" },
    ];
  });
  parts.push(
    { a: [-1.15, 0, -1.15], b: [1.15, 0.72, 1.15], c: "#28495c", tag: 1, test: (x, _y, z) => Math.hypot(x, z) < 1.15 },
    { a: [-2.35, 0.72, -2.35], b: [2.35, 0.94, 2.35], c: "#15242d", tag: 1, test: (x, _y, z) => Math.abs(x) + Math.abs(z) < 2.35 },
    { a: [-0.16, 0.94, -0.16], b: [0.16, 1.12, 0.16], c: "#ffb520", tag: 1 },
  );
  const { cells, size } = voxelize(parts, COUNT - TASSEL * 4, 0.12);
  return {
    bg: "#ff9db5", yaw: 0.4, pitch: 0.36, half: [3.2, 3.5], floor: -2.55, sway: 0.28,
    frame: { x: 0, y: 0.125, w: 0.6, h: 0.6 }, phone: { x: 0, y: 0.2, w: 0.9, h: 0.46 },
    write(i, t, o) {
      const up = 0.16 + 0.1 * Math.sin(t * 1.4);
      if (i < cells.length) {
        const c = cells[i], s = size * 0.97;
        put(o, c.p[0], c.p[1] + (c.tag ? up : 0), c.p[2], s, s, s);
        return tint(o, c.c, white, rand(i) * 0.05);
      }
      const j = i - cells.length, k = Math.floor(j / 4);
      if (k >= TASSEL) return hide(o, 0, -2, 0);
      // Along the board to its corner, then hanging and swinging.
      const a = (j % 4) * Math.PI / 2, swing = Math.sin(t * 1.9) * 0.22, flat = 20, brush = k > 36 ? 0.12 : 0.045;
      if (k < flat) put(o, (k / flat) * 1.72, 1.02 + up, (k / flat) * 0.6 + (j % 4 < 2 ? 0.03 : -0.03), 0.1, 0.09, 0.09);
      else { const d = (k - flat) * 0.062; put(o, 1.76 + Math.sin(swing) * d + Math.cos(a) * brush, 1 + up - Math.cos(swing) * d, 0.62 + Math.sin(a) * brush, 0.09, 0.1, 0.09); }
      tint(o, k > 34 && k < 38 ? red : gold);
    },
  };
}
export const roleScenes = { rocket, android, cap };
export type RoleName = keyof typeof roleScenes;
