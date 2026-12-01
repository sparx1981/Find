import { Graphics } from 'pixi.js';
import { shadowTint } from './common';
import { darken, style } from './style';

/**
 * Axonometric projection used by diagonal scenes (see docs/ART_DIRECTION_SPEC.md).
 * Floor axes: u runs down-right, v runs down-left, both at 30 degrees from horizontal.
 * Unit lengths along u / v project to ~1 screen px, z is height straight up.
 */
export const AX = 0.866;
export const AY = 0.5;
export const OX = 2048;
export const OY = -134;
export const INK = 0x26201e;
/** Two-tier ink: LW for silhouettes, INNER for interior detail. */
export const LW = 2.2;
export const INNER = 1.25;

/** Vertical edges splay outward from the screen centre by `style.perspective.splayDeg` for a hand-drawn, expressive perspective. */
export const P = (u: number, v: number, z = 0) => {
  const x = OX + (u - v) * AX;
  const splay = z * Math.tan((style.perspective.splayDeg * Math.PI) / 180) * Math.max(-1, Math.min(1, (x - OX) / 1400));
  return { x: x + splay, y: OY + (u + v) * AY - z };
};
/** Screen -> floor coordinates (z = 0). */
export const unproject = (x: number, y: number) => {
  const s = (y - OY) / AY, d = (x - OX) / AX;
  return { u: (s + d) / 2, v: (s - d) / 2 };
};
export const depth = (u: number, v: number) => u + v;

export interface Shades { top: number; left: number; right: number }
type Pt = { x: number; y: number };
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

const poly = (g: Graphics, pts: Pt[], fill: number, alpha = 1) => {
  inkPath(g, pts, 2.2, 5);
  g.fill({ color: fill, alpha }).stroke({ width: LW, color: INK, join: 'round', cap: 'round' });
};

/** Shade a colour: factor < 1 darkens (flat, no gradients). */
export const shade = (c: number, f: number) => {
  const r = Math.round(((c >> 16) & 255) * f), gg = Math.round(((c >> 8) & 255) * f), b = Math.round((c & 255) * f);
  return (r << 16) | (gg << 8) | b;
};
export const lit = (base: number): Shades => ({ top: shade(base, style.shade.top), left: shade(base, style.shade.left), right: shade(base, style.shade.right) });

/** Flat floor quad on the ground plane. */
export function isoFloor(g: Graphics, u0: number, v0: number, w: number, d: number, fill: number, alpha = 1, outline = true) {
  const pts = [P(u0, v0), P(u0 + w, v0), P(u0 + w, v0 + d), P(u0, v0 + d)];
  g.poly(pts.flatMap((p) => [p.x, p.y])).fill({ color: fill, alpha });
  if (outline) g.poly(pts.flatMap((p) => [p.x, p.y])).stroke({ width: LW, color: INK, join: 'round', cap: 'round', alpha: 0.9 });
}

/** Box with u-face (right), v-face (left) and top, each a flat colour. Rect is [u0,u0+w] x [v0,v0+d], height h from z0. */
export function isoBox(g: Graphics, u0: number, v0: number, w: number, d: number, h: number, c: Shades, z0 = 0) {
  const u1 = u0 + w, v1 = v0 + d, z1 = z0 + h;
  poly(g, [P(u1, v0, z0), P(u1, v1, z0), P(u1, v1, z1), P(u1, v0, z1)], c.right); // faces +u (right)
  poly(g, [P(u0, v1, z0), P(u1, v1, z0), P(u1, v1, z1), P(u0, v1, z1)], c.left); // faces +v (left)
  poly(g, [P(u0, v0, z1), P(u1, v0, z1), P(u1, v1, z1), P(u0, v1, z1)], c.top);
}

/** Vertical quad on a wall plane. plane 'A': v = at (spans u). plane 'B': u = at (spans v). */
export function wallQuad(g: Graphics, plane: 'A' | 'B', at: number, a1: number, a2: number, z1: number, z2: number, fill: number, alpha = 1, ink = true) {
  const pt = (a: number, z: number) => (plane === 'A' ? P(a, at, z) : P(at, a, z));
  const pts = [pt(a1, z1), pt(a2, z1), pt(a2, z2), pt(a1, z2)];
  inkPath(g, pts, 1.6, 3);
  g.fill({ color: fill, alpha });
  if (ink) { inkPath(g, pts, 1.6, 3); g.stroke({ width: LW, color: INK, join: 'round', cap: 'round' }); }
}

/**
 * Directional cast shadow: a tight ellipse swept 35 degrees down-right, filled with a darkened tint of the floor colour
 * underneath (flat, no alpha, no grey halo).
 */
export function shadowOval(g: Graphics, x: number, y: number, rx: number) {
  const ry = rx * 0.3, rot = (20 * Math.PI) / 180, cx = x + rx * 0.28, cy = y + ry * 0.35;
  const pts: number[] = [];
  for (let i = 0; i < 20; i++) { const t = (i / 20) * Math.PI * 2, px = Math.cos(t) * rx, py = Math.sin(t) * ry; pts.push(cx + px * Math.cos(rot) - py * Math.sin(rot), cy + px * Math.sin(rot) + py * Math.cos(rot)); }
  g.poly(pts).fill(darken(shadowTint(x, y), 0.75));
}
