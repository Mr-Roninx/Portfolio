// Each formation places the same 4,096 blocks. write(i, t, o) fills:
// o = [x, y, z, sizeX, sizeY, sizeZ, r, g, b]
export const COUNT = 4096;
export type Out = Float32Array;
export type Pointer = { x: number; y: number };
// Where the model sits: x and y shift it by a share of the screen, w and h are the share it may fill.
export type Frame = { x: number; y: number; w: number; h: number };
export type V3 = [number, number, number];
export type Formation = {
  bg: string;
  yaw: number; // camera angle around the model, radians
  pitch: number;
  half: [number, number]; // half width and height the camera must fit
  floor: number;
  sway?: number; // how far the view turns with the cursor
  frame?: Frame;
  pins?: V3[]; // points on the model that page labels attach to
  phone?: Frame;
  tick?: (t: number, section: HTMLElement) => void; // runs once per frame while the section is near
  write: (i: number, t: number, o: Out, p: Pointer) => void;
};

type RGB = [number, number, number];
export const rgb = (hex: string): RGB => {
  const n = parseInt(hex.slice(1), 16);
  // sRGB to linear
  return [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.pow(v / 255, 2.2)) as RGB;
};
export const white = rgb("#ece7dd"), stone = rgb("#8e9aa3"), slate = rgb("#3c4c5a");
export const rand = (i: number) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const smooth = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
export const put = (o: Out, x: number, y: number, z: number, sx: number, sy: number, sz: number) => { o[0] = x; o[1] = y; o[2] = z; o[3] = sx; o[4] = sy; o[5] = sz; };
export const tint = (o: Out, a: RGB, b: RGB = a, k = 0) => { for (let c = 0; c < 3; c++) o[6 + c] = a[c] + (b[c] - a[c]) * k; };
export const hide = (o: Out, x = 0, y = 0, z = 0) => { put(o, x, y, z, 0.001, 0.001, 0.001); tint(o, white); };

function skin(): Formation {
  const tone = rgb("#dd9f7d"), deep = rgb("#c98867"), mole = rgb("#4a2119"), hot = rgb("#ff4a1c"), peak = rgb("#ffe08a");
  return {
    bg: "#33161a", yaw: 0.35, pitch: 0.78, half: [5.2, 4.4], floor: -2.2,
    write(i, t, o) {
      const a = (2 * ((i % 64) + 0.5)) / 64 - 1, b = (2 * (Math.floor(i / 64) + 0.5)) / 64 - 1;
      const x = a * Math.sqrt(1 - (b * b) / 2) * 4.7, z = b * Math.sqrt(1 - (a * a) / 2) * 4.7;
      const lx = x - 0.4, lz = z + 0.2, r = Math.hypot(lx, lz), th = Math.atan2(lz, lx);
      const edge = 1.75 + 0.35 * Math.sin(th * 3 + 1) + 0.18 * Math.sin(th * 7) + 0.3 * Math.cos(th - 0.6);
      const inside = 1 - smooth(edge - 0.25, edge + 0.15, r);
      const focus = Math.exp(-((lx - 0.55 * Math.cos(t * 0.4)) ** 2 + (lz - 0.5 * Math.sin(t * 0.5)) ** 2) * 0.75) * inside;
      const h = 0.35 + inside * 0.35 + focus * 1.15;
      const y = -0.035 * (x * x + z * z) + 0.04 * Math.sin(x * 3) * Math.cos(z * 3);
      put(o, x, y - 0.4 + h / 2, z, 0.135, h, 0.135);
      tint(o, rand(i) > 0.75 ? deep : tone, mole, inside);
      const k = smooth(0.2, 0.6, focus), q = smooth(0.62, 0.98, focus);
      for (let c = 0; c < 3; c++) o[6 + c] += (hot[c] + (peak[c] - hot[c]) * q - o[6 + c]) * k;
    },
  };
}

function hall(): Formation {
  const crowd = [rgb("#ee3f14"), rgb("#fff3dc"), rgb("#ff86ab"), rgb("#0fa183")], wood = rgb("#1f6fe5");
  return {
    bg: "#ffdc3d", yaw: 0.0, pitch: 0.5, half: [5.9, 3.4], floor: -2.1, frame: { x: 0.2, y: -0.02, w: 0.56, h: 0.8 },
    write(i, t, o) {
      if (i < 1000) {
        const row = Math.floor(i / 50), a = ((i % 50) / 49 - 0.5) * 3.5, r = 1.7 + row * 0.2;
        const hop = Math.max(0, Math.sin(t * 1.5 - a * 2 - row * 0.12)) ** 8 * 0.16;
        return put(o, Math.sin(a) * r, -1.72 + row * 0.15 + hop, 1.6 - Math.cos(a) * r, 0.1, 0.2, 0.1), tint(o, crowd[Math.floor(rand(i) * 4)]);
      }
      if (i < 4000) {
        const j = i - 1000, row = Math.floor(j / 150), a = (((j % 150) + 0.5) / 150 - 0.5) * 3.6, r = 1.7 + row * 0.2, h = 0.18 + row * 0.15;
        return put(o, Math.sin(a) * r, -2.05 + h / 2 - 0.05, 1.6 - Math.cos(a) * r, 0.13, h, 0.13), tint(o, wood);
      }
      const j = i - 4000, p = 0.13;
      put(o, ((j % 4) - 1.5) * p, -1.95 + Math.floor(j / 16) * 0.16, 1.7 + ((Math.floor(j / 4) % 4) - 1.5) * p, 0.12, 0.15, 0.12);
      tint(o, rgb("#15242d"));
    },
  };
}

export const build = () => ({
    skin: skin(),
  hall: hall(),
});
export type SceneName = keyof ReturnType<typeof build>;
