import type { Container, Graphics } from 'pixi.js';
import { Graphics as G } from 'pixi.js';
import type { FloorZone, Pt, Rect, WallSpec, WalkwaySpec } from '../levels/schema';
import type { Rnd } from './common';
import { INK, INNER, P, inkLine, isoBox, isoFloor, lit, shade, wallQuad } from './iso';

const inside = (u: number, v: number, r: Rect) => u > r.u0 && u < r.u1 && v > r.v0 && v < r.v1;
const onScreen = (x: number, y: number, W: number, H: number, m: number) => x > -m && x < W + m && y > -m && y < H + m;

/** Colour-blocked, tiled floor: zones are looked up by tile centre; the last zone is the fallback. */
export function drawFloorZones(g: Graphics, zones: FloorZone[], origin: number, W: number, H: number, r: Rnd) {
  const T = 160;
  const fallback = zones[zones.length - 1];
  const tileEdge = { width: INNER, color: INK, join: 'round', cap: 'round', alpha: 0.35 } as const;
  for (let iu = 0; iu < 40; iu++) for (let iv = 0; iv < 40; iv++) {
    const u = origin + iu * T, v = origin + iv * T;
    const c = P(u + T / 2, v + T / 2);
    if (!onScreen(c.x, c.y, W, H, 200)) continue;
    const mu = u + T / 2, mv = v + T / 2;
    const z = zones.slice(0, -1).find((q) => q.rect && inside(mu, mv, q.rect)) ?? fallback;
    const alt = (iu + iv) % 2;
    const quad = (qu: number, qv: number, size: number) => { const q = [P(qu, qv), P(qu + size, qv), P(qu + size, qv + size), P(qu, qv + size)]; g.poly(q.flatMap((p) => [p.x, p.y])).stroke(tileEdge); };
    if (z.tile === 'checker') {
      for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { isoFloor(g, u + a * 80, v + b * 80, 80, 80, (a + b + iu + iv) % 2 ? z.colors[0] : z.colors[1], 1, false); quad(u + a * 80, v + b * 80, 80); }
    } else {
      isoFloor(g, u, v, T, T, z.colors[alt], 1, false);
      quad(u, v, T);
      if (z.tile === 'rug' && z.accent !== undefined) {
        const m = [P(u + T / 2, v + 30), P(u + T - 30, v + T / 2), P(u + T / 2, v + T - 30), P(u + 30, v + T / 2)];
        g.poly(m.flatMap((p) => [p.x, p.y])).fill(z.accent).stroke({ width: INNER, color: INK, join: 'round', cap: 'round', alpha: 0.6 });
      }
      if (z.tile === 'tufts') for (let k = 0; k < 7; k++) { const a = P(u + 10 + r() * 140, v + 10 + r() * 140); g.moveTo(a.x, a.y).lineTo(a.x + 5, a.y - 8).moveTo(a.x + 6, a.y).lineTo(a.x + 10, a.y - 7).stroke({ width: INNER, color: INK, alpha: 0.28, join: 'round', cap: 'round' }); }
    }
    if (r() < 0.3) { const a = P(u + 20 + r() * 100, v + 20 + r() * 100); g.moveTo(a.x, a.y).lineTo(a.x + 16 + r() * 22, a.y + 8 + r() * 10).lineTo(a.x + 30 + r() * 20, a.y + 2).stroke({ width: INNER, color: INK, alpha: 0.45, join: 'round', cap: 'round' }); }
  }
}

/** Paint continuous outdoor ground, with closed cubic splines through the authored knots. */
export function drawOpenZones(g: Graphics, zones: FloorZone[], W: number, H: number, r: Rnd) {
  const base = zones.at(-1);
  if (!base) return;
  g.rect(0, 0, W, H).fill(base.colors[0]);
  const patches = zones.slice(0, -1).reverse().flatMap((zone) => {
    const knots = zone.shape;
    if (!knots || knots.length < 3) return [];
    const boundary: Pt[] = [];
    g.moveTo(knots[0].x, knots[0].y);
    for (let i = 0; i < knots.length; i++) {
      const a = knots[(i + knots.length - 1) % knots.length], b = knots[i];
      const c = knots[(i + 1) % knots.length], d = knots[(i + 2) % knots.length];
      const p = { x: b.x + (c.x - a.x) / 6, y: b.y + (c.y - a.y) / 6 };
      const q = { x: c.x - (d.x - b.x) / 6, y: c.y - (d.y - b.y) / 6 };
      g.bezierCurveTo(p.x, p.y, q.x, q.y, c.x, c.y);
      for (let j = 0; j < 12; j++) boundary.push(bezierAt([b, p, q, c], j / 12));
    }
    g.closePath().fill(zone.colors[0]).stroke({ color: INK, width: INNER, alpha: 0.55 });
    return [{ zone, boundary }];
  });
  patches.reverse();
  const contains = (path: Pt[], x: number, y: number) => {
    let inPatch = false;
    for (let i = 0, j = path.length - 1; i < path.length; j = i++) {
      const a = path[i], b = path[j];
      if ((a.y > y) !== (b.y > y) && x < a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y)) inPatch = !inPatch;
    }
    return inPatch;
  };
  for (let sy = 0; sy < H; sy += 25) for (let sx = 0; sx < W; sx += 25) {
    const x = sx + r() * 21, y = sy + r() * 21;
    const zone = patches.find(({ boundary }) => contains(boundary, x, y))?.zone ?? base;
    if (zone.tile === 'tufts') {
      g.moveTo(x, y - 6).quadraticCurveTo(x + 3, y - 4, x + 4, y)
        .moveTo(x + 4, y).lineTo(x + 8, y - 7)
        .stroke({ color: zone.colors[1], width: INNER, cap: 'round' });
    } else {
      g.ellipse(x, y, 3 + r() * 9, 1 + r() * 2).fill(zone.colors[1]);
    }
  }
}

/** Back walls (optional per level; outdoor scenes simply omit them). */
export function drawWalls(g: Graphics, walls: WallSpec[]) {
  for (const w of walls) {
    const sh = w.plane === 'B' ? 0.8 : 1;
    wallQuad(g, w.plane, w.at, w.from, w.to, 0, w.height, shade(w.face, sh));
    if (w.base !== undefined) wallQuad(g, w.plane, w.at, w.from, w.to, 0, 36, shade(w.base, sh));
    if (w.wainscot) {
      for (let a = w.from; a < w.to; a += 120) wallQuad(g, w.plane, w.at, a, a + 6, 36, w.wainscot.height, shade(w.wainscot.color, sh), 1, false);
      if (w.trim !== undefined) wallQuad(g, w.plane, w.at, w.from, w.to, w.wainscot.height, w.wainscot.height + 16, shade(w.trim, sh));
    }
    if (w.cap) {
      if (w.plane === 'A') isoBox(g, w.from, w.at - 40, w.to - w.from, 40, 20, lit(w.trim ?? w.face), w.height);
      else isoBox(g, w.at - 40, w.from, 40, w.to - w.from, 20, lit(w.trim ?? w.face), w.height);
    }
    for (const p of w.pillars ?? []) {
      if (w.plane === 'A') isoBox(g, p.pos, w.at, p.w, p.d, w.height, lit(w.face));
      else isoBox(g, w.at, p.pos, p.d, p.w, w.height, lit(w.face));
    }
  }
}

/* ---------------- walkway spline ---------------- */

export function bezierAt(pts: [Pt, Pt, Pt, Pt], t: number): Pt {
  const m = 1 - t, a = m * m * m, b = 3 * m * m * t, c = 3 * m * t * t, d = t * t * t;
  return { x: a * pts[0].x + b * pts[1].x + c * pts[2].x + d * pts[3].x, y: a * pts[0].y + b * pts[1].y + c * pts[2].y + d * pts[3].y };
}

export function splinePoints(spec: WalkwaySpec, n = 121): Pt[] {
  return Array.from({ length: n }, (_, i) => bezierAt(spec.points, i / (n - 1)));
}

/** Footprints + dropped papers, or alternating chevron arrows, along the walkway (static decoration). */
export function drawWalkway(g: Graphics | Container, spec: WalkwaySpec, r: Rnd) {
  const gr = g instanceof G ? g : (() => { const x = new G(); (g as Container).addChild(x); return x; })();
  const pts = splinePoints(spec);
  let acc = 0, n = 0;
  const step = spec.decoration === 'arrows' ? 190 : 80;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy);
    acc += l;
    if (acc < step) continue;
    acc = 0; n++;
    const nx = -dy / l, ny = dx / l, ang = Math.atan2(dy, dx);
    if (spec.decoration === 'arrows') {
      const col = spec.arrowColors![n % 2];
      const pt = (fx: number, fy: number) => [b.x + Math.cos(ang) * fx - Math.sin(ang) * fy, b.y + Math.sin(ang) * fx + Math.cos(ang) * fy];
      gr.poly([...pt(-34, -34), ...pt(8, -34), ...pt(40, 0), ...pt(8, 34), ...pt(-34, 34), ...pt(-10, 0)]).fill(col).stroke({ width: INNER + 0.5, color: INK, join: 'round', cap: 'round' });
      continue;
    }
    const side = n % 2 ? 1 : -1;
    const x = b.x + nx * 14 * side + (r() - 0.5) * 8, y = b.y + ny * 14 * side + (r() - 0.5) * 8;
    const poly: number[] = [];
    for (let k = 0; k < 12; k++) { const t = (k / 12) * Math.PI * 2, px = Math.cos(t) * 11, py = Math.sin(t) * 5; poly.push(x + px * Math.cos(ang) - py * Math.sin(ang), y + px * Math.sin(ang) + py * Math.cos(ang)); }
    gr.poly(poly).fill({ color: 0x6b5a3c, alpha: 0.35 }).stroke({ width: INNER, color: INK, alpha: 0.55, join: 'round', cap: 'round' });
    if (n % 3 === 0) { const px = x + nx * 30 * side, py = y + ny * 30 * side, a2 = r() * 3; gr.poly([px - 10, py - 7, px + 10, py - 7 + a2, px + 10, py + 7 + a2, px - 10, py + 7]).fill(0xffffff).stroke({ width: INNER + 0.25, color: INK, join: 'round' }); inkLine(gr, px - 6, py - 2, px + 6, py - 2); gr.stroke({ width: 1.2, color: INK, alpha: 0.5, cap: 'round' }); }
  }
}
