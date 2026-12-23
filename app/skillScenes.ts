// The Skills scene, built from the same 4,096 blocks as the rest of the site.
import { toolkit } from "@/lib/content";
import { COUNT, hide, put, rand, rgb, tint, white, type Formation } from "./formations";
import { voxelize } from "./voxel";

const ink = rgb("#15242d");
const groups = ["#ee3f14", "#1f6fe5", "#ffb520", "#ff86ab"].map(rgb); // same order as the toolkit, and as the swatches in heroes.css
const groupOf = toolkit.flatMap((g, k) => g.items.map(() => k));
const TOTAL = groupOf.length;

// The skill under the cursor, or one after another when nothing is pointed at.
function focus() {
  const state = { id: -1, level: new Float32Array(TOTAL) };
  const tick = (t: number, section: HTMLElement) => {
    const over = section.querySelector<HTMLElement>("[data-skill]:hover");
    const id = over ? Number(over.dataset.skill) : (Math.floor(t / 1.6) * 7) % TOTAL;
    if (id !== state.id) {
      section.querySelector("[data-on]")?.removeAttribute("data-on");
      section.querySelector(`[data-skill="${id}"]`)?.setAttribute("data-on", "");
      state.id = id;
    }
    for (let i = 0; i < TOTAL; i++) state.level[i] += ((i === id ? 1 : 0) - state.level[i]) * 0.16;
  };
  return { state, tick };
}

// A keyboard with one letter key per skill: rows of 10, 9 and 7.
function keyboard(): Formation {
  const U = 0.86, N = 7, P = U / 7.7, { state, tick } = focus();
  const keys: { x: number; z: number; w: number; skill: number }[] = [];
  let next = 0;
  const row = (r: number, widths: (number | "k")[]) => {
    let x = -5.75;
    for (const k of widths) { const w = k === "k" ? 1 : k; keys.push({ x: (x + w / 2) * U, z: (r - 1.5) * U, w, skill: k === "k" ? next++ : -1 }); x += w; }
  };
  const ks = (n: number) => Array<"k">(n).fill("k");
  row(0, [...ks(10), 1.5]); row(1, [1.25, ...ks(9), 1.25]); row(2, [1.75, ...ks(7), 2.75]); row(3, [1.5, 1.5, 5.5, 1.5, 1.5]);
  const caps = keys.flatMap((k, id) => {
    const nx = Math.round(((k.w * U - (U - N * P)) / P)), out: { id: number; x: number; z: number; rim: number }[] = [];
    for (let a = 0; a < nx; a++) for (let b = 0; b < N; b++) {
      const edge = Math.min(a, b, nx - 1 - a, N - 1 - b);
      out.push({ id, x: k.x + (a - (nx - 1) / 2) * P, z: k.z + (b - 3) * P, rim: edge === 0 ? 0.16 : edge === 1 ? 0 : 0.04 });
    }
    return out;
  });
  const { cells, size } = voxelize([
    { a: [-5.75 * U - 0.35, -0.75, -2 * U - 0.35], b: [5.75 * U + 0.35, -0.2, 2 * U + 0.35], c: "#fff3dc" },
    { a: [-5.75 * U - 0.35, -0.2, -2 * U - 0.35], b: [5.75 * U + 0.35, 0.05, 2 * U + 0.35], c: "#fff3dc", test: (x, _y, z) => Math.abs(x) > 5.75 * U + 0.05 || Math.abs(z) > 2 * U + 0.05 },
  ], COUNT - caps.length - 150, 0.2);
  return {
    bg: "#c3ea4f", yaw: 0.17, pitch: 0.7, half: [5.5, 2.75], floor: -0.78, sway: 0.2,
    frame: { x: 0.07, y: 0.07, w: 0.76, h: 0.5 }, phone: { x: 0, y: 0.2, w: 0.92, h: 0.4 }, tick,
    write(i, t, o) {
      if (i < caps.length) {
        const c = caps[i], k = keys[c.id], on = k.skill < 0 ? 0 : state.level[k.skill];
        const h = 0.62 - c.rim, y = -0.1 + h / 2 - on * 0.3;
        put(o, c.x, y, c.z, P * 0.97, h, P * 0.97);
        return tint(o, k.skill < 0 ? ink : groups[groupOf[k.skill]], white, on * 0.5);
      }
      const c = cells[i - caps.length];
      if (c) { const s = size * 0.96; put(o, c.p[0], c.p[1], c.p[2], s, s, s); return tint(o, c.c, white, rand(i) * 0.2); }
      // Cable
      const j = i - caps.length - cells.length;
      if (j >= 150) return hide(o, 0, -0.5, 0);
      const q = j / 150;
      put(o, 2.6 + Math.sin(q * 7) * 0.55 * q + q * 1.2, -0.62, -2 * U - 0.35 - q * 3.2, 0.13, 0.13, 0.13);
      tint(o, ink);
    },
  };
}

export const skillScenes = { keyboard };
export type SkillName = keyof typeof skillScenes;
