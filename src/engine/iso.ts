import { Graphics } from 'pixi.js';
import { shadowTint } from './common';
import { INK, INNER, LW, hash, inkLine, inkLineTo, inkPath, type Pt } from './ink';
export { INK, INNER, LW, hash, inkLine, inkLineTo, inkPath };
import { darken, style } from './style';

/**
 * Axonometric projection used by diagonal scenes (see docs/ART_DIRECTION_SPEC.md).
 * Floor axes: u runs down-right, v runs down-left, both at 30 degrees from horizontal.
 * Unit lengths along u / v project to ~1 screen px, z is height straight up.
 */
export const AX = Math.sqrt(3) / 2;
export const AY = 0.5;
export const OX = 2048;
export const OY = -134;

export const P = (u: number, v: number, z = 0) => ({
  x: OX + (u - v) * AX,
  y: OY + (u + v) * AY - z,
});
/** Screen -> floor coordinates (z = 0). */
export const unproject = (x: number, y: number) => {
  const s = (y - OY) / AY, d = (x - OX) / AX;
  return { u: (s + d) / 2, v: (s - d) / 2 };
};
export const depth = (u: number, v: number) => u + v;

export interface Shades { top: number; left: number; right: number }
const poly = (g: Graphics, pts: Pt[], fill: number, alpha = 1) => {
  inkPath(g, pts, 2.2, 5);
  g.fill({ color: fill, alpha }).stroke({ width: LW, color: INK, join: 'round', cap: 'round' });
};

/** Shade a colour: factor < 1 darkens (flat, no gradients). */
export const shade = (c: number, f: number) => {
  const shadeChannel = (value: number) => Math.max(0, Math.min(255, Math.round(value * f)));
  const r = shadeChannel((c >> 16) & 255), gg = shadeChannel((c >> 8) & 255), b = shadeChannel(c & 255);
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
  // no blank surface > 40px: 1.25px interior detail (inset panel line + seam) on every large face
  if (d > 40 && h > 40) faceDetail(g, [P(u1, v0, z0 + 6), P(u1, v1, z0 + 6), P(u1, v1, z1 - 6), P(u1, v0, z1 - 6)], c.right);
  if (w > 40 && h > 40) faceDetail(g, [P(u0, v1, z0 + 6), P(u1, v1, z0 + 6), P(u1, v1, z1 - 6), P(u0, v1, z1 - 6)], c.left);
  if (w > 40 && d > 40) faceDetail(g, [P(u0 + 8, v0 + 8, z1), P(u1 - 8, v0 + 8, z1), P(u1 - 8, v1 - 8, z1), P(u0 + 8, v1 - 8, z1)], c.top, true);
}

/** Inset hand-inked panel outline (+ a seam line) at INNER weight. */
function faceDetail(g: Graphics, q: Pt[], fill: number, top = false) {
  g.moveTo(q[0].x, q[0].y);
  for (let i = 1; i <= 4; i++) { const a = q[i - 1], b = q[i % 4]; inkLineTo(g, a.x, a.y, b.x, b.y, 0.8); }
  g.stroke({ width: INNER, color: INK, alpha: 0.55 });
  const m = top ? [q[0], q[3], q[1], q[2]] : [q[0], q[3], q[1], q[2]];
  const a = { x: (m[0].x + m[2].x) / 2, y: (m[0].y + m[2].y) / 2 }, b = { x: (m[1].x + m[3].x) / 2, y: (m[1].y + m[3].y) / 2 };
  g.moveTo(a.x, a.y); inkLineTo(g, a.x, a.y, b.x, b.y, 0.8); g.stroke({ width: INNER, color: INK, alpha: 0.4 });
  void fill;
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

/** Upright round prop with projected top and near side. Taper by supplying a different base radius. */
export function isoCylinder(g: Graphics, u: number, v: number, radius: number, height: number, colors: Shades, z = 0, baseRadius = radius) {
  const samples = 32;
  const rim = (i: number, r: number, elevation: number) => {
    const angle = -Math.PI / 4 + i * 2 * Math.PI / samples;
    return P(u + Math.cos(angle) * r, v + Math.sin(angle) * r, elevation);
  };
  const top = Array.from({ length: samples }, (_, i) => rim(i, radius, z + height));
  const frontTop = [...top.slice(0, samples / 2), top[samples / 2]];
  const frontBase = frontTop.map((_, i) => rim(i, baseRadius, z)).reverse();
  const path = (points: Pt[]) => g.poly(points.flatMap(({ x, y }) => [x, y]));
  path([...frontTop, ...frontBase]).fill(colors.left).stroke({ width: LW, color: INK, join: 'round' });
  path(top).fill(colors.top).stroke({ width: LW, color: INK, join: 'round' });
}
