"use client";

import { ReactNode, useEffect, useRef, useState } from "react";

/* ------------------------------------------------------------------ */
/* Maths                                                               */
/* ------------------------------------------------------------------ */

type RGB = [number, number, number];
type Box = { x: number; y: number; w: number; h: number };
type Field = { cx: number; cy: number; rx: number; ry: number };
export type ParticleMode = "smoke" | "vortex" | "sand" | "burst" | "sweep" | "absorb";
type Blob = { rgb: RGB; a: number; fx: number; fy: number; fw: number; fh: number };
type Palette = { ink: RGB; page: RGB; blobs: Blob[] };

const MODES: ParticleMode[] = ["smoke", "vortex", "sand", "burst", "sweep", "absorb"];
const TIMING = { hold: 5200, field: 1400, travel: 4200 };

const LIGHT: Palette = {
  ink: [32, 32, 32],
  page: [244, 245, 247],
  blobs: [
    { rgb: [176, 196, 214], a: 0.55, fx: 0.04, fy: 0.08, fw: 0.62, fh: 0.78 },
    { rgb: [255, 255, 255], a: 0.85, fx: 0.44, fy: 0.22, fw: 0.54, fh: 0.7 },
    { rgb: [226, 208, 196], a: 0.42, fx: 0.3, fy: 0.44, fw: 0.44, fh: 0.56 },
  ],
};

const DARK: Palette = {
  ink: [244, 244, 246],
  page: [12, 12, 14],
  blobs: [
    { rgb: [86, 112, 160], a: 0.5, fx: 0.04, fy: 0.08, fw: 0.62, fh: 0.78 },
    { rgb: [140, 130, 190], a: 0.28, fx: 0.44, fy: 0.22, fw: 0.54, fh: 0.7 },
    { rgb: [150, 104, 84], a: 0.34, fx: 0.3, fy: 0.44, fw: 0.44, fh: 0.56 },
  ],
};

const EDITORIAL_LIGHT: Palette = {
  ink: [37, 37, 37],
  page: [245, 235, 221],
  blobs: [
    { rgb: [231, 164, 155], a: 0.68, fx: 0.04, fy: 0.08, fw: 0.62, fh: 0.78 },
    { rgb: [201, 79, 124], a: 0.46, fx: 0.44, fy: 0.22, fw: 0.54, fh: 0.7 },
    { rgb: [205, 184, 240], a: 0.58, fx: 0.3, fy: 0.44, fw: 0.44, fh: 0.56 },
  ],
};

const EDITORIAL_DARK: Palette = {
  ink: [245, 235, 221],
  page: [30, 27, 24],
  blobs: [
    { rgb: [240, 138, 168], a: 0.58, fx: 0.04, fy: 0.08, fw: 0.62, fh: 0.78 },
    { rgb: [210, 191, 247], a: 0.44, fx: 0.44, fy: 0.22, fw: 0.54, fh: 0.7 },
    { rgb: [241, 209, 111], a: 0.38, fx: 0.3, fy: 0.44, fw: 0.44, fh: 0.56 },
  ],
};

function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
};
const ease = (t: number) => {
  const c = clamp(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

function createModeBag(seed: number): () => ParticleMode {
  const r = createRng(seed);
  let bag: ParticleMode[] = [];
  let last: ParticleMode | null = null;
  return () => {
    if (!bag.length) {
      bag = MODES.slice();
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      if (bag[bag.length - 1] === last) {
        [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
      }
    }
    last = bag.pop() as ParticleMode;
    return last;
  };
}

function blobStrength(b: Blob, A: Box, x: number, y: number) {
  const bw = b.fw * A.w;
  const bh = b.fh * A.h;
  const cx = A.x + b.fx * A.w + bw / 2;
  const cy = A.y + b.fy * A.h + bh / 2;
  return Math.max(0, 1 - Math.hypot((x - cx) / (bw / 2), (y - cy) / (bh / 2))) * b.a;
}

function rimMask(A: Box, x: number, y: number) {
  const r = Math.hypot((x - (A.x + A.w / 2)) / (A.w / 2), (y - (A.y + A.h / 2)) / (A.h / 2));
  return r < 0.55 ? 1 : r >= 1 ? 0 : 1 - (r - 0.55) / 0.45;
}

function glowAt(pal: Palette, A: Box, x: number, y: number): { c: RGB; s: number } {
  let [r, g, b] = pal.page;
  let vis = 0;
  const m = rimMask(A, x, y);
  for (const bl of pal.blobs) {
    const s = blobStrength(bl, A, x, y) * m;
    r = mix(r, bl.rgb[0], s);
    g = mix(g, bl.rgb[1], s);
    b = mix(b, bl.rgb[2], s);
    vis = Math.max(vis, s);
  }
  return { c: [r, g, b], s: vis };
}

function sampleFieldPoint(pal: Palette, rand: () => number, f: Field, A: Box) {
  let best: { x: number; y: number; c: RGB; s: number } | null = null;
  for (let k = 0; k < 4; k++) {
    const a = rand() * 6.2832;
    const q = Math.pow(rand(), 0.6);
    const x = f.cx + Math.cos(a) * f.rx * q;
    const y = f.cy + Math.sin(a) * f.ry * q;
    const g = glowAt(pal, A, x, y);
    if (!best || g.s > best.s) best = { x, y, c: g.c, s: g.s };
  }
  return best as { x: number; y: number; c: RGB; s: number };
}

/* ------------------------------------------------------------------ */
/* Canvas engine                                                       */
/* ------------------------------------------------------------------ */

type Cell = {
  rx: number;
  ry: number;
  rw: number;
  rh: number;
  hx: number;
  hy: number;
  nx: number;
  ny: number;
  r1: number;
  r2: number;
  r3: number;
  size: number;
  fx: number;
  fy: number;
  fc: RGB;
  ic: RGB;
  lt: number;
  bend: number;
  pa: number;
};
type Phase = "text" | "dissolving" | "field" | "gathering";

function plan(mode: ParticleMode, p: Cell, W: number, H: number) {
  switch (mode) {
    case "smoke":
      return { delay: (1 - clamp(p.ny)) * 0.35 + p.r3 * 0.25, bend: (p.r1 - 0.5) * 150 };
    case "vortex":
      return {
        delay: (Math.hypot(p.hx - W / 2, p.hy - H / 2) / Math.max(1, W)) * 0.9 + p.r3 * 0.15,
        bend: (p.r2 > 0.5 ? 1 : -1) * (90 + p.r1 * 140),
      };
    case "sand":
      return { delay: p.nx * 0.6 + p.r3 * 0.18, bend: (p.r1 - 0.5) * 60 };
    case "burst":
      return { delay: p.r3 * 0.1, bend: (p.r2 - 0.5) * 26 };
    case "sweep":
      return { delay: (1 - p.nx) * 0.6 + p.r3 * 0.18, bend: -(60 + p.r1 * 90) };
    default:
      return { delay: p.r1 * 0.55, bend: (p.r2 - 0.5) * 100 };
  }
}

function bowAt(a: [number, number], b: [number, number], bend: number, t: number) {
  const e = ease(t);
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const bow = Math.sin(e * Math.PI) * bend;
  return [
    mix(a[0], b[0], e) + (-dy / L) * bow,
    mix(a[1], b[1], e) + (dx / L) * bow,
    e,
  ] as const;
}

const rgbStr = (a: RGB, b: RGB, t: number) => {
  const c = (i: number) => Math.max(0, Math.min(255, Math.round(mix(a[i], b[i], t))));
  return `rgb(${c(0)},${c(1)},${c(2)})`;
};

type Engine = { setActive: (on: boolean) => void; resize: () => void; destroy: () => void };

const INTRO_LEAD = 0.08;
const FONT_STACK = 'Inter,"PingFang SC","Microsoft YaHei",system-ui,sans-serif';

function createEngine(cv: HTMLCanvasElement, text: string, pal: Palette): Engine | null {
  const ctx = cv.getContext("2d");
  if (!ctx) return null;
  const textCv = document.createElement("canvas");
  const nextMode = createModeBag((Date.now() & 0xffff) ^ 0x5a5a);
  let W = 0;
  let H = 0;
  let dpr = 1;
  let field: Field = { cx: 0, cy: 0, rx: 0, ry: 0 };
  let box: Box = { x: 0, y: 0, w: 0, h: 0 };
  let parts: Cell[] = [];
  let phase: Phase = "gathering";
  let mode: ParticleMode = nextMode();
  let phaseStart = 0;
  let raf = 0;
  let timer = 0;
  let intro = true;
  let active = true;
  let destroyed = false;

  function reroll() {
    const r = createRng((Math.random() * 1e9) | 0);
    for (const p of parts) {
      const q = sampleFieldPoint(pal, r, field, box);
      p.fx = q.x;
      p.fy = q.y;
      p.fc = q.c;
    }
  }

  function build() {
    W = cv.clientWidth;
    H = cv.clientHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(W * dpr));
    cv.height = Math.max(1, Math.round(H * dpr));
    textCv.width = cv.width;
    textCv.height = cv.height;
    ctx!.setTransform(1, 0, 0, 1, 0, 0);
    const fs = W >= 1100 ? 38 : Math.max(26, Math.min(38, W * 0.05));
    const ty = H / 2;
    box = { x: 0, y: 0, w: W, h: H };
    field = { cx: W / 2, cy: H / 2, rx: Math.min(560, W * 0.4), ry: Math.min(260, H * 0.3) };
    const o = textCv.getContext("2d") as CanvasRenderingContext2D;
    o.setTransform(dpr, 0, 0, dpr, 0, 0);
    o.clearRect(0, 0, W, H);
    o.font = `500 ${fs}px ${FONT_STACK}`;
    o.textAlign = "center";
    o.textBaseline = "middle";
    const m = o.measureText(text);
    const tx = W / 2 - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2;
    o.fillStyle = `rgba(${pal.ink.join(",")},.95)`;
    o.fillText(text, tx, ty);
    const tw = m.width;
    const X0 = Math.max(0, Math.floor((tx - tw / 2 - 6) * dpr));
    const X1 = Math.min(cv.width, Math.ceil((tx + tw / 2 + 6) * dpr));
    const Y0 = Math.max(0, Math.floor((ty - fs) * dpr));
    const Y1 = Math.min(cv.height, Math.ceil((ty + fs) * dpr));
    const d = o.getImageData(0, 0, cv.width, cv.height).data;
    let cs = Math.max(2, Math.round(3 * dpr));
    let pts: number[][];
    for (;;) {
      pts = [];
      for (let y = Y0; y < Y1; y += cs) {
        for (let x = X0; x < X1; x += cs) {
          const w = Math.min(cs, cv.width - x);
          const h = Math.min(cs, cv.height - y);
          let hit = false;
          for (let yy = y; yy < y + h && !hit; yy++) {
            for (let xx = x; xx < x + w; xx++) {
              if (d[(yy * cv.width + xx) * 4 + 3] > 0) {
                hit = true;
                break;
              }
            }
          }
          if (hit) pts.push([x, y, w, h]);
        }
      }
      if (pts.length <= 2400) break;
      cs++;
    }
    let minX = 1e9;
    let maxX = -1e9;
    for (const p of pts) {
      p[4] = (p[0] + p[2] / 2) / dpr;
      p[5] = (p[1] + p[3] / 2) / dpr;
      if (p[4] < minX) minX = p[4];
      if (p[4] > maxX) maxX = p[4];
    }
    const r = createRng(7);
    parts = pts.map((p) => {
      const u = r();
      const size = u < 0.62 ? 0.9 + r() * 0.8 : u < 0.9 ? 1.8 + r() * 1.4 : 3.4 + r() * 3.2;
      return {
        rx: p[0],
        ry: p[1],
        rw: p[2],
        rh: p[3],
        hx: p[4],
        hy: p[5],
        nx: (p[4] - minX) / Math.max(1, maxX - minX),
        ny: (p[5] - (ty - fs / 2)) / fs,
        r1: r(),
        r2: r(),
        r3: r(),
        size,
        fx: 0,
        fy: 0,
        fc: [0, 0, 0] as RGB,
        ic: pal.ink,
        lt: 0,
        bend: 0,
        pa: 0,
      };
    });
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    reroll();
  }

  function drawRealText() {
    const c = ctx as CanvasRenderingContext2D;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, cv.width, cv.height);
    c.globalAlpha = 1;
    c.drawImage(textCv, 0, 0);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function frame(now: number) {
    raf = 0;
    const c = ctx as CanvasRenderingContext2D;
    const lead = intro && phase === "gathering" ? INTRO_LEAD : 0;
    const prog = clamp((now - phaseStart) / TIMING.travel + lead);
    const out = phase === "dissolving";
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, cv.width, cv.height);
    for (const p of parts) {
      const pl = plan(mode, p, W, H);
      const lt = clamp((prog - pl.delay * 0.55) / 0.45);
      p.lt = lt;
      p.bend = pl.bend;
      p.pa = out ? 1 - smooth(lt / 0.18) : smooth((lt - 0.82) / 0.18);
      if (p.pa <= 0.002) continue;
      c.globalAlpha = p.pa;
      c.drawImage(textCv, p.rx, p.ry, p.rw, p.rh, p.rx, p.ry, p.rw, p.rh);
    }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const p of parts) {
      const lt = p.lt;
      if (lt <= 0 || lt >= 1) continue;
      const a: [number, number] = out ? [p.hx, p.hy] : [p.fx, p.fy];
      const b: [number, number] = out ? [p.fx, p.fy] : [p.hx, p.hy];
      const q = bowAt(a, b, out ? p.bend : -p.bend, lt);
      const e = out ? q[2] : 1 - q[2];
      let alpha = 0.1 + 0.9 * (1 - smooth((e - 0.45) / 0.55));
      alpha *= out ? 1 - smooth((lt - 0.85) / 0.15) : smooth(lt / 0.15) * (1 - p.pa);
      if (alpha <= 0.004) continue;
      c.globalAlpha = Math.min(1, alpha);
      c.fillStyle = rgbStr(p.ic, p.fc, smooth(e / 0.6));
      c.beginPath();
      c.arc(q[0], q[1], (p.size * mix(1, 1.7, smooth(e))) / 2, 0, 6.2832);
      c.fill();
    }
    c.globalAlpha = 1;
    if (prog < 1) raf = requestAnimationFrame(frame);
    else advance();
  }

  function stopWork() {
    clearTimeout(timer);
    cancelAnimationFrame(raf);
    raf = 0;
  }

  function enter(next: Phase) {
    phase = next;
    phaseStart = performance.now();
    stopWork();
    if (!active || destroyed) return;
    if (next === "text") {
      intro = false;
      drawRealText();
      timer = window.setTimeout(advance, TIMING.hold);
    } else if (next === "field") {
      ctx!.setTransform(1, 0, 0, 1, 0, 0);
      ctx!.clearRect(0, 0, cv.width, cv.height);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      timer = window.setTimeout(advance, TIMING.field);
    } else {
      if (next === "dissolving") {
        mode = nextMode();
        reroll();
      }
      frame(performance.now());
    }
  }

  function advance() {
    enter(
      phase === "text"
        ? "dissolving"
        : phase === "dissolving"
          ? "field"
          : phase === "field"
            ? "gathering"
            : "text"
    );
  }

  build();
  enter("gathering");
  return {
    setActive(on) {
      if (on === active || destroyed) return;
      active = on;
      if (on) enter(phase);
      else stopWork();
    },
    resize() {
      if (destroyed) return;
      stopWork();
      build();
      if (active) enter(phase);
      else if (phase === "text") drawRealText();
    },
    destroy() {
      destroyed = true;
      active = false;
      stopWork();
    },
  };
}

/* ------------------------------------------------------------------ */
/* DOM-synced reveal engine (for multi-line / styled hero texts)       */
/* ------------------------------------------------------------------ */

function parseRgbString(str: string, fallback: RGB): RGB {
  const m = str.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (!m) return fallback;
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

function createDomRevealEngine(
  cv: HTMLCanvasElement,
  sourceEl: HTMLElement,
  pal: Palette,
  mode: ParticleMode,
  durationMs: number,
  onComplete: () => void
): { start: () => void; destroy: () => void } | null {
  const ctx = cv.getContext("2d");
  if (!ctx) return null;

  const textCv = document.createElement("canvas");
  const W = Math.max(1, sourceEl.clientWidth);
  const H = Math.max(1, sourceEl.clientHeight);
  const padX = 28;
  const padY = 22;
  const cw = W + padX * 2;
  const ch = H + padY * 2;
  const dpr = Math.min(2, window.devicePixelRatio || 1);

  cv.width = Math.max(1, Math.round(cw * dpr));
  cv.height = Math.max(1, Math.round(ch * dpr));
  textCv.width = cv.width;
  textCv.height = cv.height;

  const o = textCv.getContext("2d");
  if (!o) return null;
  o.setTransform(dpr, 0, 0, dpr, 0, 0);
  o.clearRect(0, 0, cw, ch);

  const containerRect = sourceEl.getBoundingClientRect();
  const walker = document.createTreeWalker(sourceEl, NodeFilter.SHOW_TEXT);
  const wordSpots: Array<{ x: number; y: number; color: RGB }> = [];

  let node = walker.nextNode();
  while (node) {
    const textContent = node.textContent || "";
    const parent = node.parentElement;
    if (parent && textContent.trim().length > 0 && !parent.closest("svg")) {
      const style = window.getComputedStyle(parent);
      const isGradient = parent.classList.contains("text-cedrine-gradient");
      const roseRgb: RGB = pal === EDITORIAL_DARK ? [240, 138, 168] : [201, 79, 124];
      const inkRgb = isGradient ? roseRgb : parseRgbString(style.color, pal.ink);

      o.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      o.textAlign = "left";
      o.textBaseline = "middle";

      if (isGradient) {
        const g = o.createLinearGradient(0, 0, cw, 0);
        g.addColorStop(0, "rgb(231, 164, 155)");
        g.addColorStop(0.55, "rgb(201, 79, 124)");
        g.addColorStop(1, "rgb(240, 138, 168)");
        o.fillStyle = g;
      } else {
        o.fillStyle = style.color || `rgb(${pal.ink.join(",")})`;
      }

      const range = document.createRange();
      const regex = /\S+/g;
      let match: RegExpExecArray | null;
      while ((match = regex.exec(textContent)) !== null) {
        const startIdx = match.index;
        const endIdx = startIdx + match[0].length;
        range.setStart(node, startIdx);
        range.setEnd(node, endIdx);
        const rects = range.getClientRects();
        if (rects.length > 0) {
          const rect = rects[0];
          const drawX = rect.left - containerRect.left + padX;
          const drawY = rect.top - containerRect.top + rect.height / 2 + padY;
          o.fillText(match[0], drawX, drawY);
          wordSpots.push({ x: drawX + rect.width / 2, y: drawY, color: inkRgb });
        }
      }
    }
    node = walker.nextNode();
  }

  const pixelData = o.getImageData(0, 0, cv.width, cv.height).data;
  let cs = Math.max(2, Math.round(3 * dpr));
  let pts: number[][] = [];
  for (;;) {
    pts = [];
    for (let y = 0; y < cv.height; y += cs) {
      for (let x = 0; x < cv.width; x += cs) {
        const w = Math.min(cs, cv.width - x);
        const h = Math.min(cs, cv.height - y);
        let hit = false;
        for (let yy = y; yy < y + h && !hit; yy++) {
          for (let xx = x; xx < x + w; xx++) {
            if (pixelData[(yy * cv.width + xx) * 4 + 3] > 28) {
              hit = true;
              break;
            }
          }
        }
        if (hit) pts.push([x, y, w, h]);
      }
    }
    if (pts.length <= 2100) break;
    cs++;
  }

  let minX = 1e9;
  let maxX = -1e9;
  let minY = 1e9;
  let maxY = -1e9;
  for (const p of pts) {
    p[4] = (p[0] + p[2] / 2) / dpr;
    p[5] = (p[1] + p[3] / 2) / dpr;
    if (p[4] < minX) minX = p[4];
    if (p[4] > maxX) maxX = p[4];
    if (p[5] < minY) minY = p[5];
    if (p[5] > maxY) maxY = p[5];
  }

  const box: Box = { x: 0, y: 0, w: cw, h: ch };
  const field: Field = {
    cx: cw / 2,
    cy: ch / 2,
    rx: Math.min(460, cw * 0.48),
    ry: Math.max(90, ch * 0.44),
  };
  const r = createRng(Math.round(cw * 13 + ch * 7) || 19);

  const parts: Cell[] = pts.map((p) => {
    const u = r();
    const size = u < 0.62 ? 0.9 + r() * 0.8 : u < 0.9 ? 1.8 + r() * 1.4 : 3.2 + r() * 2.8;
    const q = sampleFieldPoint(pal, r, field, box);
    // Approximate nearest word ink color (for "Cédrine" rose tint)
    let ic = pal.ink;
    if (wordSpots.length > 0) {
      let bestDist = Infinity;
      for (const spot of wordSpots) {
        const dist = Math.abs(spot.x - p[4]) + Math.abs(spot.y - p[5]) * 1.8;
        if (dist < bestDist) {
          bestDist = dist;
          ic = spot.color;
        }
      }
    }
    return {
      rx: p[0],
      ry: p[1],
      rw: p[2],
      rh: p[3],
      hx: p[4],
      hy: p[5],
      nx: (p[4] - minX) / Math.max(1, maxX - minX),
      ny: (p[5] - minY) / Math.max(1, maxY - minY),
      r1: r(),
      r2: r(),
      r3: r(),
      size,
      fx: q.x,
      fy: q.y,
      fc: q.c,
      ic,
      lt: 0,
      bend: 0,
      pa: 0,
    };
  });

  let raf = 0;
  let phaseStart = 0;
  let destroyed = false;

  const frame = (now: number) => {
    if (destroyed) return;
    raf = 0;
    const prog = clamp((now - phaseStart) / durationMs + 0.14);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);

    for (const p of parts) {
      const pl = plan(mode, p, cw, ch);
      const lt = clamp((prog - pl.delay * 0.48) / 0.52);
      p.lt = lt;
      p.bend = pl.bend;
      p.pa = smooth((lt - 0.78) / 0.22);
      if (p.pa <= 0.002) continue;
      ctx.globalAlpha = p.pa;
      ctx.drawImage(textCv, p.rx, p.ry, p.rw, p.rh, p.rx, p.ry, p.rw, p.rh);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const p of parts) {
      const lt = p.lt;
      if (lt <= 0 || lt >= 1) continue;
      const q = bowAt([p.fx, p.fy], [p.hx, p.hy], -p.bend, lt);
      const e = 1 - q[2];
      let alpha = 0.14 + 0.86 * (1 - smooth((e - 0.45) / 0.55));
      alpha *= smooth(lt / 0.14) * (1 - p.pa);
      if (alpha <= 0.004) continue;
      ctx.globalAlpha = Math.min(1, alpha);
      ctx.fillStyle = rgbStr(p.ic, p.fc, smooth(e / 0.62));
      ctx.beginPath();
      ctx.arc(q[0], q[1], (p.size * mix(1, 1.65, smooth(e))) / 2, 0, 6.2832);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (prog < 1) {
      raf = requestAnimationFrame(frame);
    } else {
      onComplete();
    }
  };

  return {
    start() {
      if (destroyed) return;
      phaseStart = performance.now();
      frame(phaseStart);
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      raf = 0;
    },
  };
}

/* ------------------------------------------------------------------ */
/* React components                                                    */
/* ------------------------------------------------------------------ */

function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduce(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduce;
}

/** Dark when <html> carries `.dark` / data-theme="dark"; otherwise follows the OS setting. */
function useIsDark() {
  const [dark, setDark] = useState(() => {
    if (typeof document === "undefined") return false;
    const root = document.documentElement;
    if (root.classList.contains("dark") || root.dataset.theme === "dark") return true;
    if (root.classList.contains("light") || root.dataset.theme === "light") return false;
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  });
  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const read = () => {
      const explicit =
        root.classList.contains("dark") || root.dataset.theme === "dark"
          ? true
          : root.classList.contains("light") || root.dataset.theme === "light"
            ? false
            : null;
      setDark(explicit ?? mq.matches);
    };
    read();
    const mo = new MutationObserver(read);
    mo.observe(root, { attributes: true, attributeFilter: ["class", "data-theme"] });
    mq.addEventListener("change", read);
    return () => {
      mo.disconnect();
      mq.removeEventListener("change", read);
    };
  }, []);
  return dark;
}

const css = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

export interface ParticleTitleProps {
  /** Title text. The real <h2> stays in the DOM for screen readers. */
  text?: string;
  className?: string;
}

/**
 * A title that dissolves into drifting dust inside a soft glow, then gathers back into crisp text.
 * Six dissolve styles rotate. Adapts to light and dark themes, pauses when off-screen or when the tab
 * is hidden, and shows plain text when prefers-reduced-motion is set.
 */
export function ParticleTitle({
  text = "What will you create today?",
  className = "",
}: ParticleTitleProps) {
  const reduce = usePrefersReducedMotion();
  const dark = useIsDark();
  const pal = dark ? DARK : LIGHT;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (reduce || !cv) return;
    const engine = createEngine(cv, text, dark ? DARK : LIGHT);
    if (!engine) return;
    let visible = true;
    let size = `${cv.clientWidth}x${cv.clientHeight}`;
    const sync = () => engine.setActive(visible && !document.hidden);
    const io = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      sync();
    });
    io.observe(cv);
    let rz = 0;
    const ro = new ResizeObserver(() => {
      const next = `${cv.clientWidth}x${cv.clientHeight}`;
      if (next === size) return;
      size = next;
      clearTimeout(rz);
      rz = window.setTimeout(() => engine.resize(), 200);
    });
    ro.observe(cv);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      document.removeEventListener("visibilitychange", sync);
      clearTimeout(rz);
      io.disconnect();
      ro.disconnect();
      engine.destroy();
    };
  }, [reduce, dark, text]);

  const blobPos = [
    "left-[4%] top-[8%] w-[62%] h-[78%]",
    "left-[44%] top-[22%] w-[54%] h-[70%]",
    "left-[30%] top-[44%] w-[44%] h-[56%]",
  ];

  return (
    <div
      className={`relative isolate flex h-[360px] w-full items-center justify-center overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          WebkitMaskImage: "radial-gradient(closest-side, #000 55%, transparent 100%)",
          maskImage: "radial-gradient(closest-side, #000 55%, transparent 100%)",
        }}
      >
        {pal.blobs.map((b, i) => (
          <div
            key={i}
            className={`absolute rounded-full ${blobPos[i]}`}
            style={{
              background: `radial-gradient(closest-side, ${css(b.rgb, b.a)}, ${css(b.rgb, 0)} 100%)`,
            }}
          />
        ))}
      </div>

      {!reduce && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
      )}

      <h2
        className={
          reduce
            ? "relative z-10 m-0 px-6 text-center text-3xl font-medium"
            : "absolute m-[-1px] h-px w-px overflow-hidden whitespace-nowrap border-0 p-0 [clip:rect(0,0,0,0)]"
        }
        style={{ color: css(pal.ink, 0.95) }}
      >
        {text}
      </h2>
    </div>
  );
}

export interface ParticleTextRevealProps {
  children: ReactNode;
  mode?: ParticleMode;
  durationMs?: number;
  delayMs?: number;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Renders any styled typography (headings, gradients, inline bold spans) so it materializes
 * from drifting editorial glow particles on initial appearance, then hands off seamlessly to crisp DOM text.
 */
export function ParticleTextReveal({
  children,
  mode = "vortex",
  durationMs = 1550,
  delayMs = 0,
  reducedMotion = false,
  className = "",
}: ParticleTextRevealProps) {
  const prefersReduce = usePrefersReducedMotion();
  const skipAnimation = reducedMotion || prefersReduce;

  const [revealed, setRevealed] = useState(skipAnimation);
  const [fadingCanvas, setFadingCanvas] = useState(false);
  const [canvasDone, setCanvasDone] = useState(skipAnimation);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (skipAnimation) {
      setRevealed(true);
      setCanvasDone(true);
      return;
    }
    if (startedRef.current || revealed) return;

    const sourceEl = wrapperRef.current;
    const cv = canvasRef.current;
    if (!sourceEl || !cv) return;

    let cancelled = false;
    let engine: { start: () => void; destroy: () => void } | null = null;
    let delayTimer = 0;
    let handoffTimer = 0;

    const fontsReady =
      typeof document !== "undefined" && document.fonts?.ready
        ? Promise.race([
            document.fonts.ready,
            new Promise<void>((resolve) => window.setTimeout(resolve, 450)),
          ])
        : Promise.resolve();

    fontsReady.then(() => {
      if (cancelled || startedRef.current) return;
      startedRef.current = true;
      const isDarkNow =
        document.documentElement.classList.contains("dark") ||
        document.documentElement.dataset.theme === "dark";
      const pal = isDarkNow ? EDITORIAL_DARK : EDITORIAL_LIGHT;
      engine = createDomRevealEngine(cv, sourceEl, pal, mode, durationMs, () => {
        if (cancelled) return;
        setRevealed(true);
        setFadingCanvas(true);
        handoffTimer = window.setTimeout(() => {
          if (!cancelled) {
            engine?.destroy();
            setCanvasDone(true);
          }
        }, 300);
      });

      if (!engine) {
        setRevealed(true);
        setCanvasDone(true);
        return;
      }

      if (delayMs > 0) {
        delayTimer = window.setTimeout(() => {
          if (!cancelled) engine?.start();
        }, delayMs);
      } else {
        engine.start();
      }
    });

    return () => {
      cancelled = true;
      window.clearTimeout(delayTimer);
      window.clearTimeout(handoffTimer);
      engine?.destroy();
    };
  }, [skipAnimation, mode, durationMs, delayMs, revealed]);

  const showCanvas = !skipAnimation && !canvasDone;

  return (
    <div className={`relative ${className}`}>
      {showCanvas && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-x-[28px] -inset-y-[22px] z-10 h-[calc(100%+44px)] w-[calc(100%+56px)] transition-opacity duration-300 ${
            fadingCanvas ? "opacity-0" : "opacity-100"
          }`}
        />
      )}
      <div
        ref={wrapperRef}
        className={
          revealed
            ? "opacity-100 transition-opacity duration-250"
            : "opacity-0"
        }
      >
        {children}
      </div>
    </div>
  );
}

export default ParticleTitle;
