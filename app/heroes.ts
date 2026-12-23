// The Monument hero, built from the same 4,096 blocks as the rest of the site.
import { hide, put, rand, rgb, smooth, tint, type Formation } from "./formations";

function wall(): Formation {
  const W = 102, H = 40, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.font = "900 40px 'Arial Black', Arial, sans-serif";
  const m = g.measureText("SANJAY"), cap = m.actualBoundingBoxAscent;
  g.setTransform(74 / m.width, 0, 0, 24 / cap, 14, 32);
  g.fillText("SANJAY", 0, 0);
  const d = g.getImageData(0, 0, W, H).data;
  const red = rgb("#ee3f14"), ember = rgb("#c42a08"), cream = rgb("#fff0dc"), p = 0.11;
  return {
    bg: "#f0481f", yaw: -0.1, pitch: 0.1, half: [5.75, 2.2], floor: -60, sway: 0.09,
    frame: { x: 0, y: 0.075, w: 1.17, h: 0.72 }, phone: { x: 0, y: 0.2, w: 1.17, h: 0.5 },
    write(i, t, o, ptr) {
      if (i >= W * H) return hide(o);
      const u = i % W, v = Math.floor(i / W), x = (u - (W - 1) / 2) * p, y = ((H - 1) / 2 - v) * p;
      const on = d[i * 4 + 3] > 120 ? 1 : 0;
      const r = Math.hypot(x - ptr.x * 5.6, y - ptr.y * 3.4);
      const ripple = Math.exp(-r * r * 0.5) * (0.55 + 0.3 * Math.sin(r * 5 - t * 4));
      const swell = 0.16 + 0.13 * Math.sin(x * 1.1 + t * 0.7) * Math.cos(y * 1.5 - t * 0.5);
      const h = swell + on * 0.62 + ripple * (on ? 0.75 : 0.4);
      put(o, x, y, h / 2, 0.104, 0.104, h);
      tint(o, on ? cream : red, ember, on ? 0 : smooth(0.12, 0.6, ripple) * 0.8 + (rand(i) > 0.9 ? 0.2 : 0));
    },
  };
}

export const heroes = { wall };
export type HeroName = keyof typeof heroes;
