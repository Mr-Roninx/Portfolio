// The Esc scene: an edit to a button spreads through the API to the databases it reaches.
import { COUNT, hide, put, rand, rgb, smooth, tint, white, type Formation, type V3 } from "./formations";
import { rounded, voxelize } from "./voxel";

const red = rgb("#ff4a1c"), gold = rgb("#ffb520"), cream = rgb("#fff3dc"), sky = rgb("#9cc4ff"), wire = rgb("#7391f5"), ink = rgb("#10205c");

function trace(): Formation {
  const BX = -4.05, AX = -0.35, DX = 3.75, C = 5, Q = 0.185, R = 0.125;
  const apis: V3[] = Array.from({ length: 5 }, (_, i) => [AX, (i - 2) * 1.34 + 0.2, [0.5, -0.3, 0.3, -0.5, 0.4][i]]);
  const dbs: V3[] = Array.from({ length: 10 }, (_, i) => [DX + (i % 2) * 0.75, (i - 4.5) * 0.67 + 0.2, (i % 2 ? -0.5 : 0.5)]);
  const badApi = new Set([1, 3]), badDb = new Set([2, 3, 7]);
  // Shapes, as blocks around their own centre
  const cube: V3[] = [], drum: { p: V3; band: boolean }[] = [], arrow: [number, number][] = [];
  for (let x = 0; x < C; x++) for (let y = 0; y < C; y++) for (let z = 0; z < C; z++) if ([x, y, z].some((v) => v === 0 || v === C - 1)) cube.push([(x - 2) * Q, (y - 2) * Q, (z - 2) * Q]);
  for (let y = 0; y < 5; y++) for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) {
    const r = Math.hypot(x, z);
    if (r < 3.3 && (y === 0 || y === 4 || r > 2.2)) drum.push({ p: [x * R, (y - 2) * R, z * R], band: y === 1 || y === 3 });
  }
  ["X", "XX", "XXX", "XXXX", "XXXXX", "XXXXXX", "XXXXXXX", "XXXX", "XX.XX", "X..XX", "....XX"].forEach((line, y) => [...line].forEach((ch, x) => { if (ch === "X") arrow.push([x, -y]); }));
  const button = voxelize([
    { a: [-1, -0.68, -0.3], b: [1, 0.68, 0], c: "#fff3dc", test: rounded([-1, -0.68, -2], [1, 0.68, 2]) },
    { a: [-0.8, -0.48, 0], b: [0.8, 0.48, 0.3], c: "#ffb520", tag: 1, test: rounded([-0.8, -0.48, -2], [0.8, 0.48, 2]) },
  ], 720, 0.1);
  const links = [
    ...apis.map((p, i) => ({ a: [BX + 0.95, 0, -0.1] as V3, b: [p[0] - 0.45, p[1], p[2]] as V3, d: 0, on: badApi.has(i) })),
    ...dbs.map((p, i) => { const up = i >> 1, q = apis[up]; return { a: [q[0] + 0.45, q[1], q[2]] as V3, b: [p[0] - 0.38, p[1], p[2]] as V3, d: 1, on: badDb.has(i) }; }),
  ];
  const A = button.cells.length, B = A + arrow.length, D = B + cube.length * apis.length, E = D + drum.length * dbs.length, PER = Math.floor((COUNT - E) / links.length);
  // 0 to 1 is button to API, 1 to 2 is API to database, then it holds and clears.
  const T = 6, at = (t: number) => ((t % T) - 0.9) * 0.85, clear = (t: number) => 1 - smooth(5, 5.7, t % T);
  return {
    bg: "#1f47dc", yaw: 0.2, pitch: 0.13, half: [5.5, 4.1], floor: -3.9, sway: 0.2,
    frame: { x: 0.175, y: 0.025, w: 0.62, h: 0.8 }, phone: { x: 0, y: 0.2, w: 0.98, h: 0.44 },
    pins: [[BX, 0.95, 0], [AX, -3.45, 0.4], [DX + 0.35, -3.6, 0]],
    write(i, t, o) {
      const w = at(t), hold = clear(t), press = smooth(0.45, 0.75, t % T) * (1 - smooth(1, 1.4, t % T));
      if (i < A) {
        const c = button.cells[i], s = button.size * 0.97;
        put(o, BX + c.p[0], c.p[1], c.p[2] - (c.tag ? press * 0.16 : 0), s, s, s);
        return tint(o, c.c, red, c.tag ? smooth(-0.15, 0.05, w) * hold : 0);
      }
      if (i < B) {
        const [x, y] = arrow[i - A], away = 1 - smooth(0, 0.55, t % T) + smooth(1.3, 2.2, t % T);
        put(o, BX + 0.1 + x * 0.105 + away * 0.25, -0.02 + y * 0.105 - away * 0.3, 0.62 + away * 0.35 - press * 0.16, 0.103, 0.103, 0.13);
        return tint(o, white);
      }
      if (i < D) {
        const j = i - B, k = Math.floor(j / cube.length), c = cube[j % cube.length], p = apis[k];
        const lit = badApi.has(k) ? smooth(0.95, 1.1, w) * hold : 0, g = 1 + 0.14 * lit + 0.12 * lit * Math.max(0, 1 - Math.abs(w - 1.2) * 4);
        put(o, p[0] + c[0] * g, p[1] + c[1] * g, p[2] + c[2] * g, Q * 0.95 * g, Q * 0.95 * g, Q * 0.95 * g);
        return tint(o, sky, red, lit);
      }
      if (i < E) {
        const j = i - D, k = Math.floor(j / drum.length), c = drum[j % drum.length], p = dbs[k];
        const lit = badDb.has(k) ? smooth(1.95, 2.1, w) * hold : 0, g = 1 + 0.12 * lit;
        put(o, p[0] + c.p[0] * g, p[1] + c.p[1] * g, p[2] + c.p[2] * g, R * 0.97 * g, R * 0.97 * g, R * 0.97 * g);
        return c.band ? tint(o, ink) : tint(o, cream, red, lit);
      }
      const j = i - E, l = links[Math.floor(j / PER)];
      if (!l) return hide(o, 0, -3, 0);
      const f = (j % PER) / (PER - 1), e = f * f * (3 - 2 * f), lit = l.on ? smooth(l.d + f - 0.03, l.d + f + 0.03, w) * hold : 0;
      const head = l.on ? Math.max(0, 1 - Math.abs(w - l.d - f) * 9) : 0, s = 0.055 + lit * 0.045 + head * 0.12;
      put(o, l.a[0] + (l.b[0] - l.a[0]) * f, l.a[1] + (l.b[1] - l.a[1]) * e, l.a[2] + (l.b[2] - l.a[2]) * e, Math.max(0.07, s), s, s);
      tint(o, wire, head > 0.3 ? gold : red, lit || head);
      if (!lit && !head) tint(o, wire, white, rand(j) * 0.12);
    },
  };
}

export const escScenes = { trace };
export type EscName = keyof typeof escScenes;
