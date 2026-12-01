import { Graphics } from 'pixi.js';

/** One outlined leaf with a centre vein: pointed ellipse from (x, y) pointing along `ang`. */
export function drawLeaf(g: Graphics, x: number, y: number, len: number, wid: number, ang: number, fill: number) {
  const ca = Math.cos(ang), sa = Math.sin(ang), px = -sa, py = ca;
  const tip = { x: x + ca * len, y: y + sa * len }, mid = { x: x + ca * len * 0.5, y: y + sa * len * 0.5 };
  g.moveTo(x, y).quadraticCurveTo(mid.x + px * wid, mid.y + py * wid, tip.x, tip.y).quadraticCurveTo(mid.x - px * wid, mid.y - py * wid, x, y).closePath().fill(fill).stroke({ width: 2.2, color: 0x26201e, join: 'round', cap: 'round' });
  g.moveTo(x + ca * len * 0.1, y + sa * len * 0.1).lineTo(x + ca * len * 0.85, y + sa * len * 0.85).stroke({ width: 1.25, color: 0x26201e, alpha: 0.7, join: 'round', cap: 'round' });
}

/**
 * Double-layered foliage: an outer scalloped canopy silhouette (union outline, 3.5px ink) filled in three flat greens,
 * with interior U-shaped leaf-clump arcs (1.75px ink).
 */
export function leafCluster(g: Graphics, cx: number, cy: number, radius: number, count: number, seed = 1) {
  let s = seed;
  const rr = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
  const lobes: { x: number; y: number; r: number }[] = [{ x: cx, y: cy, r: radius * 0.72 }];
  const n = Math.max(8, Math.round(count * 0.6));
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + rr() * 0.3; lobes.push({ x: cx + Math.cos(a) * radius * 0.66, y: cy + Math.sin(a) * radius * 0.5, r: radius * (0.3 + rr() * 0.1) }); }
  const ink = 0x26201e;
  for (const l of lobes) g.circle(l.x, l.y, l.r).fill(ink).stroke({ width: 4.4, color: ink, join: 'round', cap: 'round' }); // silhouette (outline pass)
  const greens = [0x166534, 0x22a04b, 0x4ade80];
  for (const l of lobes) g.circle(l.x, l.y, l.r).fill(greens[0]); // base shade
  for (let i = 0; i < count; i++) { // mid shade clumps
    const a = rr() * Math.PI * 2, d = rr() * radius * 0.6, r = radius * (0.14 + rr() * 0.1);
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.75 - radius * 0.06;
    g.circle(x, y, r).fill(greens[1 + (i % 2)]);
    g.moveTo(x - r * 0.7, y - r * 0.2).quadraticCurveTo(x, y + r * 1.1, x + r * 0.7, y - r * 0.2).stroke({ width: 1.25, color: ink, join: 'round', cap: 'round' }); // U-shaped leaf arc
  }
}

