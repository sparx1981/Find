import { Graphics } from 'pixi.js';

export const INK = 0x26201e;
/** Two-tier ink: LW for silhouettes, INNER for interior detail. */
export const LW = 2.2;
export const INNER = 1.25;

export type Pt = { x: number; y: number };
export const hash = (a: number, b: number) => { const t = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return t - Math.floor(t); };


/**
 * Hand-drawn straight line: continues the current path from (x0, y0) to (x1, y1), subdividing every ~22px with a seeded
 * perpendicular micro-wobble (+-1.2px). The wobble depends only on the (ordered) endpoints so shared edges match exactly.
 */
export function inkLineTo(g: Graphics, x0: number, y0: number, x1: number, y1: number, amp = 1.2, bow = 0) {
  const fwd = x0 < x1 || (x0 === x1 && y0 < y1);
  const ax = fwd ? x0 : x1, ay = fwd ? y0 : y1, bx = fwd ? x1 : x0, by = fwd ? y1 : y0;
  const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy);
  if (l < 1) { g.lineTo(x1, y1); return; }
  const n = Math.max(1, Math.round(l / 22)), nx = -dy / l, ny = dx / l, seed = hash(Math.round(ax) + Math.round(bx) * 0.37, Math.round(ay) + Math.round(by));
  const pts: number[] = [];
  for (let k = 1; k <= n; k++) {
    const t = k / n, wob = k === n ? 0 : (hash(seed * 97 + k, seed * 31 + n) * 2 - 1) * amp, off = wob + bow * 4 * t * (1 - t);
    pts.push(ax + dx * t + nx * off, ay + dy * t + ny * off);
  }
  if (fwd) for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  else { for (let i = pts.length - 4; i >= 0; i -= 2) g.lineTo(pts[i], pts[i + 1]); g.lineTo(x1, y1); }
}

/** Wobbly line from (x0, y0) to (x1, y1): moveTo + inkLineTo. */
export function inkLine(g: Graphics, x0: number, y0: number, x1: number, y1: number, amp = 1.2) {
  g.moveTo(x0, y0);
  inkLineTo(g, x0, y0, x1, y1, amp);
}

/**
 * Hand-inked closed path: corners are slightly rounded and every edge bows by a small deterministic amount.
 * The bow depends only on the edge's endpoints, so two faces sharing an edge get the identical curve.
 */
export function inkPath(g: Graphics, pts: Pt[], jit = 2, round = 5) {
  const n = pts.length;
  const pre: Pt[] = [], post: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
    const la = Math.hypot(a.x - p.x, a.y - p.y) || 1, lb = Math.hypot(b.x - p.x, b.y - p.y) || 1;
    const ra = Math.min(round, la * 0.3) / la, rb = Math.min(round, lb * 0.3) / lb;
    pre.push({ x: p.x + (a.x - p.x) * ra, y: p.y + (a.y - p.y) * ra });
    post.push({ x: p.x + (b.x - p.x) * rb, y: p.y + (b.y - p.y) * rb });
  }
  g.moveTo(post[0].x, post[0].y);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = pts[i], b = pts[j];
    const fwd = a.x < b.x || (a.x === b.x && a.y < b.y);
    const lo = fwd ? a : b, hi = fwd ? b : a;
    const dx = hi.x - lo.x, dy = hi.y - lo.y, l = Math.hypot(dx, dy) || 1;
    const amt = (hash(Math.round(lo.x), Math.round(lo.y) + Math.round(hi.x) * 0.37 + Math.round(hi.y)) * 2 - 1) * jit * Math.min(1, l / 80);
    inkLineTo(g, post[i].x, post[i].y, pre[j].x, pre[j].y, 1.2, amt);
    g.quadraticCurveTo(b.x, b.y, post[j].x, post[j].y);
  }
  g.closePath();
}

