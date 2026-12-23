// The CTRL scene, built from the same 4,096 blocks as the rest of the site.
import { COUNT, hide, put, rand, rgb, tint, white, type Formation } from "./formations";
import { rounded, voxelize } from "./voxel";

const ink = rgb("#15242d"), gold = rgb("#ffb520"), blue = rgb("#1f6fe5"), cream = rgb("#fff3dc");

// Blocks of a flat disc, used for coins.
const disc = (r: number, s: number) => {
  const out: [number, number][] = [], n = Math.ceil(r / s);
  for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) if (Math.hypot(a, b) * s <= r) out.push([a * s, b * s]);
  return out;
};

// A balance: the value of a retry against the chance the payment recovers by itself.
function scale(): Formation {
  const ARM = 3.1, TOP = 2.25, DROP = 3.3, COINS = 10, S = 0.135, face = disc(0.565, S), CORD = 3 * 22;
  const STACK = face.length * COINS;
  const { cells, size } = voxelize([
    { a: [-1.5, -3, -1.5], b: [1.5, -2.7, 1.5], c: "#15242d", test: (x, _y, z) => Math.hypot(x, z) < 1.5 },
    { a: [-1, -2.7, -1], b: [1, -2.4, 1], c: "#ee3f14", test: (x, _y, z) => Math.hypot(x, z) < 1 },
    { a: [-0.24, -2.4, -0.24], b: [0.24, 2.1, 0.24], c: "#15242d" },
    { a: [-0.45, 1.8, -0.45], b: [0.45, 2.7, 0.45], c: "#ffb520", test: rounded([-0.45, 1.8, -0.45], [0.45, 2.7, 0.45]) },
    { a: [-ARM - 0.1, TOP - 0.16, -0.16], b: [ARM + 0.1, TOP + 0.16, 0.16], c: "#ee3f14", tag: 1, test: (x) => Math.abs(x) > 0.45 },
    { a: [-1.35, 20, -1.35], b: [1.35, 20.14, 1.35], c: "#fff3dc", tag: 2, test: (x, _y, z) => Math.hypot(x, z) < 1.35 },
    { a: [-1.35, 20.14, -1.35], b: [1.35, 20.3, 1.35], c: "#15242d", tag: 2, test: (x, _y, z) => { const r = Math.hypot(x, z); return r < 1.35 && r > 1.18; } },
    { a: [-1.35, 30, -1.35], b: [1.35, 30.14, 1.35], c: "#fff3dc", tag: 3, test: (x, _y, z) => Math.hypot(x, z) < 1.35 },
    { a: [-1.35, 30.14, -1.35], b: [1.35, 30.3, 1.35], c: "#15242d", tag: 3, test: (x, _y, z) => { const r = Math.hypot(x, z); return r < 1.35 && r > 1.18; } },
  ], COUNT - 2 * (STACK + CORD), 0.12);
  return {
    bg: "#ff9db5", yaw: 0.32, pitch: 0.17, half: [4.6, 3.1], floor: -3, sway: 0.22,
    frame: { x: 0, y: 0.105, w: 0.8, h: 0.62 }, phone: { x: 0, y: 0.2, w: 0.96, h: 0.42 },
    pins: [[-4.2, -0.4, 0], [4.2, -0.4, 0]],
    write(i, t, o, ptr) {
      const beat = t * 0.7, w = Math.tanh(3 * Math.sin(beat)), tip = 0.17 * Math.tanh(2 * Math.sin(beat - 0.45)) + 0.05 * ptr.x;
      const end = (side: number) => [side * ARM * Math.cos(tip), TOP + side * ARM * Math.sin(tip)];
      if (i < cells.length) {
        const c = cells[i];
        let [x, y] = c.p;
        if (c.tag === 1) { const dy = y - TOP; y = TOP + x * Math.sin(tip) + dy * Math.cos(tip); x = x * Math.cos(tip) - dy * Math.sin(tip); }
        if (c.tag > 1) { const [ex, ey] = end(c.tag === 2 ? -1 : 1); x += ex; y += ey - DROP - c.tag * 10; }
        put(o, x, y, c.p[2], size * 0.95, size * 0.95, size * 0.95);
        return tint(o, c.c, white, rand(i) * 0.06);
      }
      let j = i - cells.length;
      const side = j < STACK + CORD ? -1 : 1;
      if (side > 0) j -= STACK + CORD;
      if (j >= STACK + CORD) return hide(o, 0, -2.6, 0);
      const [ex, ey] = end(side);
      if (j < CORD) {
        const a = (Math.floor(j / 22) / 3) * Math.PI * 2 + 0.5, q = (j % 22) / 21;
        put(o, ex + Math.cos(a) * 1.27 * q, ey - q * (DROP - 0.2), Math.sin(a) * 1.27 * q, 0.06, 0.16, 0.06);
        return tint(o, ink);
      }
      j -= CORD;
      // Coins drop onto the heavier side and lift off the lighter one.
      const k = Math.floor(j / face.length), [a, b] = face[j % face.length], here = Math.min(1, Math.max(0, 5.5 - side * w * 3.5 - k));
      if (here <= 0) return hide(o, ex, ey - DROP + 0.4, 0);
      const px = k % 2 ? 0.52 : -0.52, pz = k % 2 ? -0.18 : 0.18, edge = Math.hypot(a, b) > 0.42;
      put(o, ex + px + a, ey - DROP + 0.26 + Math.floor(k / 2) * 0.235 + (1 - here) * 1.9, pz + b, S * 0.96 * here, 0.21 * here, S * 0.96 * here);
      tint(o, side < 0 ? gold : blue, cream, edge ? 0 : 0.3);
    },
  };
}

export const ctrl = { scale };
export type CtrlName = keyof typeof ctrl;
