"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { build, COUNT, type Formation, type Frame } from "./formations";
import { abouts } from "./abouts";
import { contactScenes } from "./contactScenes";
import { ctrl } from "./ctrlScenes";
import { escScenes } from "./escScenes";
import { heroes } from "./heroes";
import { odoox } from "./odooxScenes";
import { roleScenes } from "./roleScenes";
import { skillScenes } from "./skillScenes";

const custom: Record<string, () => Formation> = { ...heroes, ...abouts, ...odoox, ...ctrl, ...skillScenes, ...escScenes, ...roleScenes, ...contactScenes };

const RIGHT: Frame = { x: 0.195, y: 0, w: 0.6, h: 0.84 };
const ABOVE: Frame = { x: 0, y: 0.24, w: 1.04, h: 0.44 };
const SIDE: Frame = { x: 0.26, y: -0.05, w: 0.43, h: 0.72 }; // phones held sideways; same rule as in heroes.css

// On wide screens these models fill the space their words leave free, whatever the window size.
// A selector means "stop at that text"; a number is a margin in pixels.
type Edge = string | number;
const AREA: Record<string, { top?: Edge; right?: Edge; bottom?: Edge; left?: Edge }> = {
  wall: { bottom: "h1, .lead, .actions" },
  line: { top: ".say > *", bottom: 125 },
  desk: { right: ".copy > *", bottom: 24 },
  robot: { top: ".say summary, .facts dt", left: 60, right: 60, bottom: 10 },
  scale: { bottom: "h2, .lead, .say > *", left: 270, right: 270 },
  trace: { left: ".copy > :not(.pins)", right: 40, bottom: 165 },
  keyboard: { left: "h2", right: 40, bottom: ".groups" },
  cap: { bottom: "h2" },
  chat: { bottom: "h2, .reach" },
};
const HEADER = 76, GAP = 14;

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const clamp = (x: number) => Math.min(1, Math.max(0, x));

export default function World() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    pausedRef.current = paused;
    wake.current();
  }, [paused]);

  useEffect(() => {
    const canvas = ref.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    } catch {
      return; // The page stays fully readable without the 3D scene.
    }
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.NeutralToneMapping;

    const scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(renderer);
    const env = pm.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.38;
    const bg = new THREE.Color();
    scene.background = bg;

    const camera = new THREE.PerspectiveCamera(30, 1, 1, 220);
    const key = new THREE.DirectionalLight("#fff1de", 2.5);
    key.castShadow = true;
    Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 });
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.03;
    const rim = new THREE.DirectionalLight("#9fc4ff", 1);
    scene.add(key, key.target, rim);

    const geo = new RoundedBoxGeometry(1, 1, 1, 1, 0.1);
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.42, metalness: 0 });
    const mesh = new THREE.InstancedMesh(geo, mat, COUNT);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(COUNT * 3), 3);
    mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.38 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(mesh, floor);

    const all: Record<string, Formation> = build();
    const sections = [...document.querySelectorAll<HTMLElement>("[data-scene]")];
    const forms = sections.map((s) => { const n = s.dataset.scene!; return custom[n]?.() ?? all[n]; });
    const pins = sections.map((s) => [...s.querySelectorAll<HTMLElement>("[data-pin]")]);
    const spot = new THREE.Vector3();
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const delay = Float32Array.from({ length: COUNT }, (_, i) => { const s = Math.sin(i * 91.7) * 9741.3; return (s - Math.floor(s)) * 0.45; });
    const a = new Float32Array(9), b = new Float32Array(9);
    const m = mesh.instanceMatrix.array as Float32Array, col = mesh.instanceColor.array as Float32Array;
    for (let i = 0; i < COUNT; i++) m[i * 16 + 15] = 1;

    let tops: number[] = [], vh = 1, wide = true, side = false, pos = -1, time = 3, last = 0, raf = 0, live = -1;
    const pointer = { x: 0.2, y: 0.1 }, aim = { x: 0.2, y: 0.1 };
    const cA = new THREE.Color(), cB = new THREE.Color();

    const areas: (Frame | undefined)[] = [];
    const measure = (s: HTMLElement, n: number) => {
      if (s.querySelector("details[open]") && areas[n]) return; // opened text has its own panel
      const W = canvas.clientWidth, H = canvas.clientHeight, copy = s.querySelector(".copy")!.getBoundingClientRect();
      let l = 0, r = W, t = HEADER, b = innerHeight;
      if (wide) {
        const a = AREA[s.dataset.scene!];
        if (!a) { areas[n] = undefined; return; }
        // Headings are often wider than their words, so measure the words.
        const rects = (q: string) => [...s.querySelectorAll(q)].map((e) => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); });
        if (a.left) l = typeof a.left === "number" ? a.left : Math.max(...rects(a.left).map((x) => x.right)) + GAP;
        if (a.right) r = typeof a.right === "number" ? W - a.right : Math.min(...rects(a.right).map((x) => x.left)) - GAP;
        if (a.top) t = Math.max(...rects(a.top as string).map((x) => x.bottom)) - copy.top + GAP;
        if (a.bottom) b = typeof a.bottom === "number" ? H - a.bottom : Math.min(...rects(a.bottom).map((x) => x.top)) - copy.top - GAP;
      } else if (side) { areas[n] = undefined; return; }
      else {
        b = s.querySelector(".copy > *")!.getBoundingClientRect().top - copy.top - GAP;
        if (b - HEADER > 230) t = 104; // clear of the pause button
        const w = Math.min(1.17, (forms[n].phone ?? ABOVE).w) * W;
        l = (W - w) / 2; r = l + w;
      }
      const w = Math.max(r - l, 120), h = Math.max(b - t, 90);
      areas[n] = { x: (l + w / 2) / W - 0.5, y: 0.5 - (t + h / 2) / H, w: w / W, h: h / H };
    };
    // Phones: every section is one screen that stays put while the blocks change. Text that is
    // taller than the screen (small phones, large type) scrolls by the extra amount first.
    const root = document.documentElement, extra = sections.map(() => 0);
    const stack = () => {
      root.toggleAttribute("data-stage", !wide);
      sections.forEach((s, n) => {
        if (s.querySelector("details[open]")) return;
        const copy = s.querySelector<HTMLElement>(".copy")!;
        extra[n] = wide ? 0 : Math.max(0, copy.offsetHeight - parseFloat(getComputedStyle(copy).minHeight));
        s.style.setProperty("--extra", `${extra[n]}px`);
      });
    };
    const layout = () => { stack(); tops = sections.map((s) => s.getBoundingClientRect().top + scrollY); sections.forEach(measure); };
    const size = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      vh = innerHeight;
      wide = w > 900;
      side = !wide && innerHeight <= 500 && w > innerHeight;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, wide ? 1.75 : 1.5));
      const res = wide ? 2048 : 1024;
      if (key.shadow.mapSize.x !== res) { key.shadow.mapSize.set(res, res); key.shadow.map?.dispose(); key.shadow.map = null; }
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      layout();
      kick();
    };

    // 2.35 means section 2, 35% of the way into the change to section 3.
    const goal = () => {
      const y = scrollY;
      let k = 0;
      const from = wide ? -0.95 : -0.25, to = wide ? -0.15 : 0.25;
      while (k < tops.length - 1 && y >= tops[k + 1] + vh * to) k++;
      if (k >= tops.length - 1) return k;
      return k + clamp((y - (tops[k + 1] + vh * from)) / (vh * (to - from)));
    };

    // Distance at which a model fills its free area: right of the text, or the top half on phones.
    // OdooX's conveyor reaches past its frame, so it asks for a narrower one on phones.
    const sideOf = (f: Formation): Frame => { const w = SIDE.w * Math.min(1, (f.phone ?? ABOVE).w); return { ...SIDE, w, x: SIDE.x + (SIDE.w - w) / 2 }; };
    const frameOf = (f: Formation) => areas[forms.indexOf(f)] ?? (wide ? f.frame ?? RIGHT : side ? sideOf(f) : f.phone ?? ABOVE);
    const fit = (f: Formation) => {
      const tan = Math.tan((camera.fov * Math.PI) / 360), box = frameOf(f);
      return Math.max(f.half[0] / (tan * camera.aspect * box.w), f.half[1] / (tan * box.h));
    };

    const render = () => {
      const k = Math.min(Math.floor(pos), forms.length - 1), f = pos - k;
      const A: Formation = forms[k], B: Formation = forms[Math.min(k + 1, forms.length - 1)];
      A.tick?.(time, sections[k]);
      if (f > 0) B.tick?.(time, sections[k + 1]);
      for (let i = 0; i < COUNT; i++) {
        const q = f <= 0 ? 0 : ease(clamp((f - delay[i]) / 0.55)), n = i * 16;
        if (q < 1) A.write(i, time, a, pointer);
        if (q > 0) B.write(i, time, b, pointer);
        const s = q <= 0 ? a : b;
        if (q > 0 && q < 1) {
          const arc = Math.sin(q * Math.PI);
          for (let c = 0; c < 9; c++) b[c] = a[c] + (b[c] - a[c]) * q;
          b[1] += arc * (0.5 + delay[i] * 2.4);
          b[2] += arc * (delay[i] - 0.22) * 4;
        }
        m[n] = s[3]; m[n + 5] = s[4]; m[n + 10] = s[5];
        m[n + 12] = s[0]; m[n + 13] = s[1]; m[n + 14] = s[2];
        col[i * 3] = s[6]; col[i * 3 + 1] = s[7]; col[i * 3 + 2] = s[8];
      }
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor!.needsUpdate = true;

      const e = ease(f), mix = (x: number, y: number) => x + (y - x) * e;
      const yaw = mix(A.yaw, B.yaw) + pointer.x * mix(A.sway ?? 0.14, B.sway ?? 0.14), pitch = mix(A.pitch, B.pitch) - pointer.y * 0.07;
      const d = mix(fit(A), fit(B));
      const W = canvas.clientWidth, H = canvas.clientHeight, fa = frameOf(A), fb = frameOf(B);
      // Where the text has to scroll on an upright phone, its model goes with it.
      const drift = (n: number) => (side || !extra[n] ? 0 : Math.min(extra[n], Math.max(0, scrollY - tops[n])) / H);
      camera.setViewOffset(W, H, -W * mix(fa.x, fb.x), H * mix(fa.y + drift(k), fb.y + drift(k + 1)), W, H);
      camera.position.set(Math.sin(yaw) * Math.cos(pitch) * d, Math.sin(pitch) * d, Math.cos(yaw) * Math.cos(pitch) * d);
      camera.lookAt(0, 0, 0);
      key.position.set(Math.sin(yaw - 0.75) * 11, 12, Math.cos(yaw - 0.75) * 11);
      rim.position.set(Math.sin(yaw + 2.5) * 10, 5, Math.cos(yaw + 2.5) * 10);
      floor.position.y = mix(A.floor, B.floor) - 0.02;
      bg.copy(cA.set(A.bg)).lerp(cB.set(B.bg), e);
      document.documentElement.style.setProperty("--bg", `#${bg.getHexString()}`);
      const light = 0.2126 * bg.r + 0.7152 * bg.g + 0.0722 * bg.b > 0.15;
      document.documentElement.style.setProperty("--fg", light ? "#1c0d08" : "#f3f0e9");
      renderer.render(scene, camera);
      const now = Math.round(pos);
      if (now !== live) {
        sections[live]?.removeAttribute("data-live");
        if (!wide) sections[live]?.querySelector("details[open]")?.removeAttribute("open");
        sections[now].setAttribute("data-live", "");
        live = now;
      }
      // Each section learns how far it has been left, and labels follow their point on the model.
      for (const n of [k - 1, k, k + 1]) {
        if (!sections[n]) continue;
        sections[n].style.setProperty("--leave", String(clamp((pos - n) * (wide ? 3 : 2.4))));
        sections[n].style.setProperty("--enter", String(clamp(1 - (n - pos) * (wide ? 4 : 2.2))));
        if (Math.abs(pos - n) < 1) forms[n].pins?.forEach((p, j) => {
          spot.set(...p).project(camera);
          pins[n][j]?.style.setProperty("--x", `${((spot.x + 1) / 2) * W}px`);
          pins[n][j]?.style.setProperty("--y", `${((1 - spot.y) / 2) * H}px`);
        });
      }
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      const quiet = still.matches || pausedRef.current;
      const g = quiet ? Math.round(goal()) : goal();
      if (pos < 0 || quiet) pos = g;
      else pos += (g - pos) * (1 - Math.exp(-dt * 9));
      if (Math.abs(g - pos) < 0.0005) pos = g;
      if (!quiet) {
        time += dt;
        pointer.x += (aim.x - pointer.x) * 0.06;
        pointer.y += (aim.y - pointer.y) * 0.06;
      }
      render();
      canvas.dataset.pos = pos.toFixed(2);
      if (!quiet) kick();
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    wake.current = kick;

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      aim.x = (e.clientX / innerWidth) * 2 - 1;
      aim.y = 1 - (e.clientY / innerHeight) * 2;
    };
    // Phones: tapping outside an open panel, or Escape, closes it.
    const shut = (e: Event) => {
      if (wide || (e instanceof KeyboardEvent && e.key !== "Escape")) return;
      const open = document.querySelector("details[open]");
      if (open && (e.type === "keydown" || !open.contains(e.target as Node))) open.removeAttribute("open");
    };
    // Tabbing to a link brings its section on stage.
    const reach = (e: FocusEvent) => {
      const s = (e.target as HTMLElement).closest<HTMLElement>("[data-scene]");
      if (!wide && s && !s.hasAttribute("data-live")) s.scrollIntoView();
    };
    document.addEventListener("click", shut);
    document.addEventListener("keydown", shut);
    document.addEventListener("focusin", reach);
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    const content = new ResizeObserver(() => { layout(); kick(); });
    content.observe(document.querySelector("main")!);
    addEventListener("scroll", kick, { passive: true });
    addEventListener("pointermove", move, { passive: true });
    still.addEventListener("change", kick);
    size();
    if (!wide && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    document.fonts.ready.then(() => { if (raf !== -1) { layout(); kick(); } });
    return () => {
      cancelAnimationFrame(raf);
      raf = -1;
      ro.disconnect(); content.disconnect();
      document.removeEventListener("click", shut);
      document.removeEventListener("keydown", shut);
      document.removeEventListener("focusin", reach);
      removeEventListener("scroll", kick);
      removeEventListener("pointermove", move);
      still.removeEventListener("change", kick);
      wake.current = () => {};
      geo.dispose(); mat.dispose(); floor.geometry.dispose(); floorMat.dispose(); mesh.dispose(); env.dispose(); pm.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <>
      <canvas ref={ref} className="world" aria-hidden="true" />
      <button type="button" className="pause" data-paused={paused || undefined} aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
        <span>{paused ? "Play motion" : "Pause motion"}</span>
      </button>
    </>
  );
}
