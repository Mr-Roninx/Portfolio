// The Contact scene, built from the same 4,096 blocks as the rest of the site.
import { COUNT, hide, put, rand, rgb, smooth, tint, white, type Formation } from "./formations";
import { voxelize, type Part } from "./voxel";

const red = rgb("#ee3f14"), gold = rgb("#ffb520"), cream = rgb("#fff3dc");

// 1 while someone points at (or tabs to) a contact link, easing in and out.
function interest() {
  const s = { v: 0 };
  return { s, tick: (_t: number, section: HTMLElement) => { s.v += ((section.querySelector("a:hover, a:focus-visible") ? 1 : 0) - s.v) * 0.12; } };
}

// Two speech bubbles: a greeting, then typing dots that turn into a smile.
function chat(): Formation {
  const { s: want, tick } = interest(), G = 0.24;
  const hi = ["X...X..X..X", "X...X.....X", "X...X..X..X", "XXXXX..X..X", "X...X..X..X", "X...X..X...", "X...X..X..X"], smile = ["..X...X..", "..X...X..", ".........", "X.......X", ".X.....X.", "..XXXXX.."];
  const dots = (rows: string[]) => rows.flatMap((r, y) => [...r].flatMap((c, x) => (c === "X" ? [[(x - (r.length - 1) / 2) * G, ((rows.length - 1) / 2 - y) * G] as [number, number]] : [])));
  const HI = dots(hi), GRIN = dots(smile), DOTS = 3 * 12;
  const pill = (x: number, y: number, w: number, h: number, r: number): Part["test"] => (a, b) => Math.hypot(Math.max(0, Math.abs(a - x) - w + r), Math.max(0, Math.abs(b - y) - h + r)) < r;
  const { cells, size } = voxelize([
    { a: [-4.4, -0.55, -0.3], b: [0.4, 2.65, 0.3], c: "#fff3dc", tag: 1, test: pill(-2, 1.05, 2.4, 1.6, 0.85) },
    { a: [-3.9, -1.35, -0.3], b: [-2.6, -0.4, 0.3], c: "#fff3dc", tag: 1, test: (x, y) => x < -2.6 - (-0.4 - y) * 1.1 },
    { a: [0.75, -1.95, -0.3], b: [4.35, 0.7, 0.3], c: "#15242d", tag: 2, test: pill(2.55, -0.62, 1.8, 1.32, 0.8) },
    { a: [2.9, -2.75, -0.3], b: [3.95, -1.8, 0.3], c: "#15242d", tag: 2, test: (x, y) => x > 2.9 + (-1.8 - y) * 1.1 },
  ], COUNT - HI.length - GRIN.length - DOTS, 0.12);
  const T = 7;
  return {
    bg: "#f0481f", yaw: -0.22, pitch: 0.08, half: [4.7, 2.85], floor: -60, sway: 0.3, tick,
    frame: { x: 0, y: 0.115, w: 0.72, h: 0.58 }, phone: { x: 0, y: 0.2, w: 0.94, h: 0.4 },
    write(i, t, o) {
      const u = t % T, lift1 = 0.09 * Math.sin(t * 1.5), lift2 = 0.09 * Math.sin(t * 1.5 + 2) + want.v * 0.12 * Math.sin(t * 9), grin = Math.max(want.v, smooth(3, 3.25, u) * (1 - smooth(6.6, 6.85, u)));
      if (i < cells.length) {
        const c = cells[i], two = c.tag === 2, s = size * 0.97;
        put(o, c.p[0], c.p[1] + (two ? lift2 : lift1), c.p[2] + (two ? 0.55 : 0), s, s, s);
        return tint(o, c.c, white, rand(i) * 0.05);
      }
      let j = i - cells.length;
      if (j < HI.length) {
        const [x, y] = HI[j], w = 0.1 + 0.08 * Math.sin(t * 3 - x * 1.5);
        put(o, -2 + x, 1.05 + y + lift1, 0.36 + w / 2, G * 0.97, G * 0.97, 0.2 + w);
        return tint(o, red);
      }
      j -= HI.length;
      if (j < GRIN.length) {
        const [x, y] = GRIN[j], s = G * 0.97 * grin;
        if (s < 0.01) return hide(o, 2.55, -0.62, 0.6);
        put(o, 2.55 + x * grin, -0.62 + y * grin + lift2, 0.95, s, s, 0.25 * grin);
        return tint(o, gold);
      }
      j -= GRIN.length;
      if (j >= DOTS) return hide(o, 0, 0, 0);
      const k = Math.floor(j / 12), m = j % 12, cell = [[0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [1, 3], [2, 0], [2, 1], [2, 2], [2, 3], [3, 1], [3, 2]][m], s = 1 - grin;
      if (s < 0.02) return hide(o, 2.55, -0.62, 0.6);
      put(o, 2.55 + (k - 1) * 0.85 + (cell[0] - 1.5) * 0.145 * s, -0.62 + (cell[1] - 1.5) * 0.145 * s + lift2 + Math.max(0, Math.sin(t * 6 - k * 0.9)) * 0.28, 0.95, 0.143 * s, 0.143 * s, 0.25 * s);
      tint(o, cream);
    },
  };
}

export const contactScenes = { chat };
export type ContactName = keyof typeof contactScenes;
