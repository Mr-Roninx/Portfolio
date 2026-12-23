import { rgb, type V3 } from "./formations";

// a and b are opposite corners. test carves a shape out of the box. Parts with their own tag can move.
export type Part = { a: V3; b: V3; c: string; tag?: number; test?: (x: number, y: number, z: number) => boolean };
export type Cell = { p: V3; c: ReturnType<typeof rgb>; tag: number };
const NEAR: V3[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];

// Soft corners for heads and bodies.
export const rounded = (a: V3, b: V3): Part["test"] => (x, y, z) =>
  [x, y, z].reduce((s, v, k) => s + Math.abs((v - (a[k] + b[k]) / 2) / ((b[k] - a[k]) / 2)) ** 4, 0) < 1.05;

// Turns parts into surface blocks, growing the block size until they fit the budget.
export function voxelize(parts: Part[], budget: number, size: number): { cells: Cell[]; size: number } {
  for (; ; size += 0.004) {
    const map = new Map<string, Part>();
    for (const part of parts) {
      const lo = part.a.map((v) => Math.round(v / size)), hi = part.b.map((v, k) => Math.max(lo[k] + 1, Math.round(v / size)));
      for (let x = lo[0]; x < hi[0]; x++) for (let y = lo[1]; y < hi[1]; y++) for (let z = lo[2]; z < hi[2]; z++) {
        if (part.test && !part.test((x + 0.5) * size, (y + 0.5) * size, (z + 0.5) * size)) continue;
        map.set(`${x},${y},${z}`, part);
      }
    }
    const cells: Cell[] = [];
    for (const [k, part] of map) {
      const [x, y, z] = k.split(",").map(Number), tag = part.tag ?? 0;
      if (NEAR.every(([a, b, c]) => { const n = map.get(`${x + a},${y + b},${z + c}`); return n && (n.tag ?? 0) === tag; })) continue;
      cells.push({ p: [(x + 0.5) * size, (y + 0.5) * size, (z + 0.5) * size], c: rgb(part.c), tag });
    }
    if (cells.length <= budget || size > 0.5) return { cells: cells.slice(0, budget), size };
  }
}
