// The two About scenes, built from the same 4,096 blocks as the rest of the site.
import { COUNT, hide, put, rand, rgb, smooth, tint, white, type Formation, type V3 } from "./formations";
import { rounded, voxelize, type Part } from "./voxel";

// Raw blocks pass three gates and leave as a finished product.
function line(): Formation {
  const small = innerWidth <= 900;
  const colors = ["#ee3f14", "#ffb000", "#1769ff", "#00a07f"].map(rgb), raw = rgb("#8fa1ab"), ink = rgb("#1d2b36"), steel = rgb("#b9c8d0");
  const FLOW = 1740, GATE = 252, BELT = 1000, X0 = -7, X1 = 3.5, gates = [-3.6, -0.6, 2.4], gateColor = [colors[2], colors[1], colors[0]];
  return {
    bg: "#dbe6ea", yaw: small ? -0.62 : -0.34, pitch: 0.3, half: small ? [6.7, 3] : [7.3, 2.6], floor: -1.72, sway: 0.1,
    frame: { x: 0, y: -0.02, w: 0.97, h: 0.5 }, phone: { x: 0, y: 0.2, w: 1, h: 0.44 },
    pins: gates.map((x) => [x, -1.7, 1.45] as V3),
    write(i, t, o) {
      if (i < FLOW) {
        const lane = i % 30, q = (Math.floor(i / 30) / 58 + t * 0.028) % 1, x = X0 + q * (X1 - X0);
        const u = (lane % 6) - 2.5, v = Math.floor(lane / 6) - 2;
        const mess = 1 - smooth(gates[0] - 0.5, gates[1] - 0.6, x), color = smooth(gates[0] - 0.1, gates[0] + 0.3, x), fit = smooth(gates[1] - 0.2, gates[1] + 0.6, x);
        const w = mess * (1.05 + 0.15 * Math.sin(t + i));
        const p = 0.33 - fit * 0.09;
        const s = (0.1 + 0.15 * rand(i)) * (1 - fit) + 0.225 * fit, edge = smooth(0, 0.05, q);
        const jx = (rand(i + 50) - 0.5) * mess * 0.6;
        put(o, x + jx, v * p + (rand(i + 7) - 0.5) * 2.2 * w, u * p + (rand(i + 19) - 0.5) * 2.2 * w, (s + fit * 0.02) * edge, s * edge, s * edge);
        return tint(o, raw, colors[lane % 4], color);
      }
      if (i < FLOW + GATE * 3) {
        const j = i - FLOW, g = Math.floor(j / GATE), k = j % 84, layer = Math.floor((j % GATE) / 84), side = Math.floor(k / 21), a = k % 21;
        const e = 1.42, d = -e + (a / 21) * 2 * e, p = [[d, e], [e, -d], [-d, -e], [-e, d]][side];
        const pass = 0.5 + 0.5 * Math.sin(t * 2.4 - g * 1.6 - a * 0.12);
        put(o, gates[g] + (layer - 1) * 0.15, p[1], p[0], 0.14, 0.14 + pass * 0.03, 0.14 + pass * 0.03);
        return tint(o, white, gateColor[g], layer === 1 ? 1 : 0.12);
      }
      if (i < FLOW + GATE * 3 + BELT) {
        const j = i - FLOW - GATE * 3, w = (X1 - X0) / 100;
        const x = X0 + (((j % 100) / 100 + t * 0.028) % 1) * (X1 - X0);
        put(o, x, -1.63, (Math.floor(j / 100) - 4.5) * 0.2, w * 0.86, 0.1, 0.18);
        return tint(o, steel, ink, j % 10 === 0 ? 0.7 : 0);
      }
      // The product: an app window, 30 by 20.
      const j = i - FLOW - GATE * 3 - BELT;
      if (j >= 600) return hide(o, 5.2, 0, 0);
      const u = j % 30, v = Math.floor(j / 30), p = 0.128;
      const bar = v < 2, side = u < 7, hero = !bar && u > 8 && v > 3 && v < 10, card = v > 11 && v < 18 && u > 8 && (u - 9) % 7 < 6 && u < 29;
      const rise = card && 17 - v <= 1 + 5 * (0.5 + 0.5 * Math.sin(t * 1.3 + Math.floor((u - 9) / 7) * 2));
      const h = hero ? 0.34 : rise ? 0.36 : bar || side ? 0.22 : 0.12;
      put(o, 5.35 + (u - 14.5) * p, (9.5 - v) * p + 0.05, h / 2, p * 0.94, p * 0.94, h);
      tint(o, white, bar ? ink : hero ? colors[0] : rise ? colors[1 + (Math.floor((u - 9) / 7) % 3)] : side && v % 3 === 0 && u > 0 && u < 6 ? raw : white, 1);
    },
  };
}

// Someone at a desk, seen over the shoulder, with a live screen.
function desk(): Formation {
  const parts: Part[] = [
    { a: [-3.5, -0.2, -1.5], b: [3.5, 0, 0.75], c: "#e9b878" }, // desk
    { a: [-3.3, -2.5, -1.3], b: [-3.0, -0.2, 0.55], c: "#fff0dc" }, { a: [3.0, -2.5, -1.3], b: [3.3, -0.2, 0.55], c: "#fff0dc" },
    { a: [-0.35, 0, -1.2], b: [0.35, 0.5, -0.95], c: "#23312f" }, // screen stand
    { a: [-1.15, 0, -0.15], b: [1.15, 0.12, 0.35], c: "#fff0dc" }, // keyboard
    { a: [-0.75, -0.95, 1.05], b: [0.75, 0.62, 1.75], c: "#ee3f14", test: rounded([-0.75, -0.95, 1.05], [0.75, 0.62, 1.75]) }, // torso
    { a: [-0.2, 0.55, 1.2], b: [0.2, 0.85, 1.6], c: "#b9764f" }, // neck
    { a: [-0.52, 0.8, 0.95], b: [0.52, 1.85, 1.85], c: "#2a1610", test: rounded([-0.52, 0.8, 0.95], [0.52, 1.85, 1.85]) }, // hair
    { a: [-1.08, -0.15, 0.95], b: [-0.75, 0.45, 1.65], c: "#d63208" }, { a: [0.75, -0.15, 0.95], b: [1.08, 0.45, 1.65], c: "#d63208" },
    { a: [-1.02, 0.12, 0.3], b: [-0.72, 0.4, 1.1], c: "#d63208", tag: 1 }, { a: [0.72, 0.12, 0.3], b: [1.02, 0.4, 1.1], c: "#d63208", tag: 2 },
    { a: [-0.95, 0.12, 0.02], b: [-0.6, 0.38, 0.3], c: "#b9764f", tag: 1 }, { a: [0.6, 0.12, 0.02], b: [0.95, 0.38, 0.3], c: "#b9764f", tag: 2 },
    { a: [-0.9, -1.25, 0.7], b: [0.9, -0.95, 2.1], c: "#ffb520" }, { a: [-0.15, -2.5, 1.25], b: [0.15, -1.25, 1.55], c: "#23312f" }, { a: [-0.75, -2.5, 0.9], b: [0.75, -2.32, 1.95], c: "#23312f" }, // stool
    { a: [2.5, 0, -0.35], b: [2.9, 0.48, 0.05], c: "#fff0dc" }, // mug
    { a: [-3.2, 0, -0.9], b: [-2.45, 0.18, 0.1], c: "#1769ff" }, { a: [-3.1, 0.18, -0.85], b: [-2.5, 0.36, 0.05], c: "#fff0dc" }, { a: [-3.15, 0.36, -0.9], b: [-2.45, 0.54, 0], c: "#ffb520" }, // books
  ];
  const W = 44, H = 26, SCREEN = W * H;
  const { cells, size } = voxelize(parts, COUNT - SCREEN, 0.11);
  const glass = rgb("#10211f"), code = ["#ff7a45", "#ffc845", "#fff0dc", "#57c7b0"].map(rgb), P = 0.112;
  return {
    bg: "#0f5148", yaw: 0.5, pitch: 0.24, half: [4, 3.5], floor: -2.5, sway: 0.28,
    frame: { x: -0.19, y: 0, w: 0.58, h: 0.8 }, phone: { x: 0, y: 0.19, w: 0.94, h: 0.42 },
    write(i, t, o) {
      if (i < SCREEN) {
        const u = i % W, v = Math.floor(i / W), x = (u - (W - 1) / 2) * P, y = 0.5 + (H - v) * P;
        const edge = u === 0 || v === 0 || u === W - 1 || v === H - 1;
        let on = 0, c = white;
        if (!edge && u > 1 && u < 23 && v > 1 && v < H - 2) {
          // Code types itself on the left, scrolling as it goes.
          const typed = (t * 1.6) % 40, row = Math.floor((v - 2) / 2), id = row + Math.floor(t * 0.04);
          const indent = 2 + Math.floor(rand(id) * 3) * 2, len = 5 + rand(id + 31) * 12;
          const seen = row < Math.floor(typed / 1.5) ? 1 : row === Math.floor(typed / 1.5) ? (typed / 1.5) % 1 : 0;
          if (v % 2 === 0 && u >= indent && u < indent + len * seen) { on = 1; c = code[Math.floor(rand(id * 7 + Math.floor(u / 5)) * 4)]; }
        } else if (!edge && u > 24 && v > 1 && v < H - 2) {
          // The result appears on the right.
          const bar = Math.floor((u - 26) / 4), h = 3 + 7 * (0.5 + 0.5 * Math.sin(t * 1.1 + bar * 1.4));
          if (v < 10 && u > 25 && u < W - 2) { on = 1; c = code[0]; }
          else if (v > 11 && u > 25 && u < W - 2 && (u - 26) % 4 < 3 && H - 3 - v < h) { on = 1; c = code[1 + (bar % 3)]; }
        }
        put(o, x, y, -1.05 + (on ? 0.04 : 0), P * 0.95, P * 0.95, edge ? 0.24 : 0.12);
        return edge ? tint(o, white) : tint(o, glass, c, on);
      }
      const cell = cells[i - SCREEN];
      if (!cell) return hide(o, 0, -2, 0);
      const tap = cell.tag ? Math.max(0, Math.sin(t * 9 + cell.tag * 2.2) * Math.sin(t * 2.3 + cell.tag)) * 0.09 : 0, s = size * 0.95;
      put(o, cell.p[0], cell.p[1] + tap, cell.p[2], s, s, s);
      tint(o, cell.c, white, rand(i) * 0.08);
    },
  };
}

export const abouts = { line, desk };
export type AboutName = keyof typeof abouts;
