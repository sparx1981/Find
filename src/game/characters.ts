import { Graphics } from 'pixi.js';
import { HAIRS, SHIRTS, SKINS, pick, type Rnd } from './common';

/**
 * Flat cartoon characters (see docs/STYLE_GUIDE.md and docs/ART_DIRECTION_SPEC.md).
 * (x, y) is the point where the feet touch the ground; a character is ~124px tall at scale 1.
 * Two-tier ink: OUTER for silhouettes, INNER for interior detail (face, folds, prop details).
 */
export type Pose = 'stand' | 'walk' | 'wave' | 'cheer' | 'carry' | 'phone' | 'sit' | 'sleep' | 'cry' | 'point';
export type Outfit = 'shirt' | 'suit' | 'dress' | 'hoodie' | 'hivis' | 'lab' | 'jumper' | 'striped';
/** Front-left, front-right, back-left, back-right. */
export type Facing = 'FL' | 'FR' | 'BL' | 'BR';
export type Build = 'slim' | 'regular' | 'stocky';
type HeadShape = 'oval' | 'pear' | 'square' | 'cheek' | 'bean';

export interface CharOpts {
  pose?: Pose;
  outfit?: Outfit;
  /** Shirt colour pool; defaults to the shared palette. */
  palette?: readonly number[];
  lanyard?: boolean;
  /** Mirror horizontally (affects which side the raised arm / walk goes). */
  flip?: boolean;
  /** Item held in the free hand. */
  holding?: 'cup' | 'box' | 'phone' | 'megaphone' | 'cake' | 'paper' | 'laptop' | 'clipboard' | 'none';
  /** Force a head accessory instead of a random one. */
  accessory?: 'party' | 'chef' | 'pirate' | 'bowler' | 'moustache' | 'beard' | 'clown' | 'none';
  /** Superhero cape colour. */
  cape?: number;
  facing?: Facing;
  build?: Build;
}

const WILD_HAIR = [0x22c55e, 0xec4899, 0x38bdf8, 0xa855f7];
const OUT = 0x181818;
/** Monoline weights in world px (world is 4096 wide; ~1px on screen at fit zoom for OUTER). */
export const INK_OUTER = 3.5;
export const INK_INNER = 1.75;
const OUTER = INK_OUTER;
const INNER = INK_INNER;
const rnd = { join: 'round', cap: 'round' } as const;

export const OUTFITS: Outfit[] = ['shirt', 'shirt', 'shirt', 'suit', 'suit', 'dress', 'hoodie', 'jumper', 'striped', 'shirt'];
export const POSES: Pose[] = ['stand', 'stand', 'walk', 'walk', 'wave', 'phone', 'cheer', 'carry', 'point'];
const SHAPES: HeadShape[] = ['oval', 'pear', 'square', 'cheek', 'bean'];

type Pt = { x: number; y: number };

/** Tapered, jointed limb: outline pass (silhouette ink) then flat colour pass. */
function chain(g: Graphics, pts: Pt[], ws: number[], cols: number[], hand?: number) {
  const quad = (a: Pt, b: Pt, wa: number, wb: number) => {
    const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    return [a.x + nx * wa / 2, a.y + ny * wa / 2, b.x + nx * wb / 2, b.y + ny * wb / 2, b.x - nx * wb / 2, b.y - ny * wb / 2, a.x - nx * wa / 2, a.y - ny * wa / 2];
  };
  for (let i = 0; i < pts.length - 1; i++) g.poly(quad(pts[i], pts[i + 1], ws[i], ws[i + 1])).fill(OUT).stroke({ width: OUTER * 2, color: OUT, ...rnd });
  for (let i = 0; i < pts.length; i++) g.circle(pts[i].x, pts[i].y, ws[i] / 2).fill(OUT).stroke({ width: OUTER * 2, color: OUT, ...rnd });
  for (let i = 0; i < pts.length - 1; i++) g.poly(quad(pts[i], pts[i + 1], ws[i], ws[i + 1])).fill(cols[i]);
  for (let i = 0; i < pts.length - 1; i++) g.circle(pts[i + 1].x, pts[i + 1].y, ws[i + 1] / 2).fill(cols[i]);
  if (hand !== undefined) { const e = pts[pts.length - 1]; g.circle(e.x, e.y, ws[ws.length - 1] * 0.72).fill(hand).stroke({ width: OUTER, color: OUT, ...rnd }); }
}

function bent(a: Pt, b: Pt, bend: number): Pt {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
  return { x: mx + (-dy / l) * bend * l, y: my + (dx / l) * bend * l };
}

function headPts(shape: HeadShape, r: number): Pt[] {
  const out: Pt[] = [];
  const N = 30;
  for (let k = 0; k < N; k++) {
    const t = (k / N) * Math.PI * 2, c = Math.cos(t), sn = Math.sin(t);
    let x = c, y = sn;
    if (shape === 'oval') { x = c * 0.88; y = sn * 1.06; }
    else if (shape === 'pear') { x = c * (0.8 + 0.24 * Math.max(0, sn)); y = sn * 1.03; }
    else if (shape === 'square') { const e = sn > 0 ? 0.55 : 0.85; x = Math.sign(c) * Math.pow(Math.abs(c), e) * 0.97; y = Math.sign(sn) * Math.pow(Math.abs(sn), e); }
    else if (shape === 'cheek') { x = c * (0.96 + 0.13 * Math.max(0, sn) * Math.max(0, sn)); y = sn * 0.98; }
    else { x = c * 0.8 + 0.07 * sn; y = sn * 1.2; }
    out.push({ x: x * r, y: y * r });
  }
  return out;
}

const flat = (p: Pt[]) => p.flatMap((q) => [q.x, q.y]);

export function drawChar(g: Graphics, x: number, y: number, r: Rnd, s = 1, o: CharOpts = {}) {
  const pose = o.pose ?? pick(r, POSES);
  const outfit = o.outfit ?? pick(r, OUTFITS);
  const build: Build = o.build ?? pick(r, ['slim', 'regular', 'regular', 'stocky'] as Build[]);
  const col = outfit === 'striped' ? 0xffffff : pick(r, o.palette ?? SHIRTS);
  const skin = pick(r, SKINS), hair = r() < 0.08 ? pick(r, WILD_HAIR) : pick(r, HAIRS);
  const sit = pose === 'sit' || pose === 'sleep';
  const frontOnly = pose === 'cry' || pose === 'sleep' || pose === 'sit' || o.holding === 'megaphone';
  const facing: Facing = o.facing ?? (frontOnly || r() >= 0.38 ? (r() < 0.5 ? 'FL' : 'FR') : r() < 0.5 ? 'BL' : 'BR');
  const back = facing === 'BL' || facing === 'BR';
  const off = (facing === 'FL' || facing === 'BL' ? -1 : 1) * 6 * s;
  const f = o.flip ? -1 : 1;
  const bob = pose === 'walk' ? (r() - 0.5) * 6 : 0;
  const bw = build === 'slim' ? 0.85 : build === 'stocky' ? 1.22 : 1;
  const half = 25 * bw * s;

  const legTop = y - 26 * s, torsoTop = y - 74 * s, torsoH = (sit ? 40 : 50) * s;
  const hx = x + (pose === 'sleep' ? 8 * s * f : 0), hy = y - (sit ? 82 : 98) * s + bob;
  const hr = 28 * s;
  const shoulderY = torsoTop + 12 * s;
  const trousers = pick(r, [0x334155, 0x1f2937, 0x78350f, 0x1e3a8a, 0x44403c, 0x3f3f46]);
  const tilt = ((r() * 24 - 12) * Math.PI) / 180, cs = Math.cos(tilt), sn = Math.sin(tilt);
  const F = (dx: number, dy: number): Pt => ({ x: hx + (dx * cs - dy * sn) * s + off, y: hy + (dx * sn + dy * cs) * s });
  const shape = pick(r, SHAPES);

  // --- flat ground shadow ---
  g.ellipse(x + 4 * s, y + 1, 26 * s * bw, 8 * s).fill({ color: 0x000000, alpha: 0.18 });

  // --- legs: tapered trousers with bent knees ---
  if (!sit) {
    const spread = pose === 'walk' ? 12 * s : 6 * s;
    const bare = outfit === 'dress';
    const legCol = bare ? skin : trousers;
    for (const side of [-1, 1]) {
      const hip = { x: x + side * 9 * s * bw, y: legTop };
      const lift = pose === 'walk' && side === 1 ? 6 * s : 0;
      const ankle = { x: x + side * (spread + 3 * s), y: y - 4 * s - lift };
      const knee = bent(hip, ankle, side * 0.12);
      chain(g, [hip, knee, ankle], [15 * s * bw, 12 * s, 10 * s], [legCol, legCol]);
      g.ellipse(ankle.x + side * 2 * s, ankle.y + 2 * s, 10 * s, 5.5 * s).fill(bare ? pick(r, [0xdc2626, 0x181818, 0xf9a8d4]) : 0x181818).stroke({ width: INNER, color: OUT, ...rnd });
    }
  }

  // --- hair behind head ---
  const hairStyle = Math.floor(r() * 8);
  if (hairStyle === 1) g.ellipse(hx, hy + 12 * s, 31 * s, 38 * s).fill(hair).stroke({ width: OUTER, color: OUT, ...rnd });
  if (hairStyle === 2) g.circle(hx, hy - 4 * s, 37 * s).fill(hair).stroke({ width: OUTER, color: OUT, ...rnd });

  // --- cape / hood behind torso ---
  if (o.cape !== undefined) g.poly([x - 22 * s, torsoTop + 4 * s, x + 22 * s, torsoTop + 4 * s, x + 42 * s, legTop + 20 * s, x - 42 * s, legTop + 20 * s]).fill(o.cape).stroke({ width: OUTER, color: OUT, ...rnd });
  if (outfit === 'hoodie') g.circle(x, torsoTop + 2 * s, 19 * s).fill(col).stroke({ width: OUTER, color: OUT, ...rnd });

  // --- arms: tapered sleeves with a bent elbow ---
  const sleeve = outfit === 'lab' ? 0xf8fafc : outfit === 'suit' ? 0x1f2937 : outfit === 'hivis' ? 0xfacc15 : col;
  const rolled = (outfit === 'shirt' || outfit === 'striped') && r() < 0.4;
  const lsx = x - (half - 2 * s), rsx = x + (half - 2 * s);
  const armW = 12 * s * (build === 'stocky' ? 1.15 : build === 'slim' ? 0.88 : 1);
  const arm = (sx: number, ex: number, ey: number, bend: number) => {
    const sh = { x: sx, y: shoulderY }, hand = { x: ex, y: ey };
    const el = bent(sh, hand, bend);
    chain(g, [sh, el, hand], [armW, armW * 0.88, armW * 0.74], [sleeve, rolled ? skin : sleeve], skin);
  };
  const A: Record<Pose, () => void> = {
    stand: () => { arm(lsx, lsx - 6 * s, shoulderY + 36 * s, -0.16); arm(rsx, rsx + 6 * s, shoulderY + 36 * s, 0.16); },
    walk: () => { arm(lsx, lsx - 10 * s, shoulderY + 31 * s, -0.2); arm(rsx, rsx + 12 * s, shoulderY + 29 * s, 0.22); },
    wave: () => { arm(lsx, lsx - 6 * s, shoulderY + 36 * s, -0.16); arm(rsx, rsx + 22 * s, shoulderY - 30 * s, 0.2); },
    cheer: () => { arm(lsx, lsx - 20 * s, shoulderY - 32 * s, -0.2); arm(rsx, rsx + 20 * s, shoulderY - 32 * s, 0.2); },
    carry: () => { arm(lsx, x - 7 * s, shoulderY + 31 * s, -0.2); arm(rsx, x + 7 * s, shoulderY + 31 * s, 0.2); },
    phone: () => { arm(lsx, lsx - 6 * s, shoulderY + 36 * s, -0.16); arm(rsx, hx + 14 * s, hy + 10 * s, 0.3); },
    point: () => { arm(lsx, lsx - 6 * s, shoulderY + 36 * s, -0.16); arm(rsx, rsx + 36 * s, shoulderY - 8 * s, 0.1); },
    sit: () => { arm(lsx, lsx + 8 * s, shoulderY + 36 * s, -0.12); arm(rsx, rsx - 8 * s, shoulderY + 36 * s, 0.12); },
    sleep: () => { arm(lsx, lsx + 12 * s, shoulderY + 38 * s, -0.1); arm(rsx, rsx - 12 * s, shoulderY + 38 * s, 0.1); },
    cry: () => { arm(lsx, hx - 14 * s, hy + 14 * s, -0.3); arm(rsx, hx + 14 * s, hy + 14 * s, 0.3); },
  };
  const behind = pose === 'stand' || pose === 'walk' || pose === 'sit' || pose === 'sleep';
  if (behind) A[pose]();

  // --- torso ---
  if (outfit === 'dress') {
    g.poly([x - 19 * s * bw, torsoTop, x + 19 * s * bw, torsoTop, x + 31 * s * bw, legTop + 16 * s, x - 31 * s * bw, legTop + 16 * s]).fill(col).stroke({ width: OUTER, color: OUT, ...rnd });
  } else {
    const tc = outfit === 'suit' ? 0x1f2937 : outfit === 'lab' ? 0xf8fafc : outfit === 'hivis' ? 0xfacc15 : col;
    g.roundRect(x - half, torsoTop, half * 2, torsoH, 12 * s).fill(tc).stroke({ width: OUTER, color: OUT, ...rnd });
    if (back) {
      if (outfit === 'suit') g.moveTo(x, torsoTop + 6 * s).lineTo(x, torsoTop + torsoH - 4 * s).stroke({ width: INNER, color: 0x6b7280, ...rnd }); // jacket vent
      else if (r() < 0.45) g.roundRect(x - half * 0.7, torsoTop + 5 * s, half * 1.4, torsoH * 0.85, 8 * s).fill(pick(r, [0xef4444, 0x2563eb, 0x16a34a, 0xf59e0b, 0x64748b])).stroke({ width: OUTER, color: OUT, ...rnd }); // backpack
    } else {
      if (outfit === 'suit') { g.poly([x - 8 * s, torsoTop, x + 8 * s, torsoTop, x, torsoTop + 18 * s]).fill(0xffffff).stroke({ width: INNER, color: OUT, ...rnd }); g.poly([x - 3 * s, torsoTop + 6 * s, x + 3 * s, torsoTop + 6 * s, x + 4 * s, torsoTop + 30 * s, x, torsoTop + 34 * s, x - 4 * s, torsoTop + 30 * s]).fill(pick(r, [0xdc2626, 0x2563eb, 0xfacc15, 0x16a34a])).stroke({ width: INNER, color: OUT, ...rnd }); }
      if (outfit === 'hivis') g.rect(x - half, torsoTop + 14 * s, half * 2, 7 * s).fill(0xd1d5db);
      if (outfit === 'jumper') for (const yy of [12, 26]) g.rect(x - half + 2, torsoTop + yy * s, half * 2 - 4, 6 * s).fill(0xffffff);
    }
    if (outfit === 'striped') for (let i = 0; i < 4; i++) g.rect(x - half + 2, torsoTop + (6 + i * 11) * s, half * 2 - 4, 5 * s).fill(0xdc2626);
  }
  if (o.lanyard && !back) { g.moveTo(x - 7 * s, torsoTop).lineTo(x, torsoTop + 22 * s).lineTo(x + 7 * s, torsoTop).stroke({ width: INNER + 0.5, color: 0x2563eb, ...rnd }); g.rect(x - 6 * s, torsoTop + 22 * s, 12 * s, 16 * s).fill(0xffffff).stroke({ width: INNER, color: OUT, ...rnd }); }

  if (!behind) A[pose]();

  // held items
  const hold = o.holding ?? 'none';
  const hand = pose === 'carry' ? { x, y: shoulderY + 31 * s } : { x: lsx - 6 * s, y: shoulderY + 36 * s };
  const ink = { width: INNER, color: OUT, ...rnd };
  if (hold === 'cup') g.roundRect(hand.x - 7 * s, hand.y - 16 * s, 14 * s, 18 * s, 3).fill(0xffffff).stroke(ink);
  if (hold === 'box') g.rect(hand.x - 22 * s, hand.y - 10 * s, 44 * s, 32 * s).fill(0xd97706).stroke({ width: OUTER, color: OUT, ...rnd });
  if (hold === 'paper') g.rect(hand.x - 10 * s, hand.y - 16 * s, 20 * s, 26 * s).fill(0xffffff).stroke(ink);
  if (hold === 'clipboard') { g.rect(hand.x - 11 * s, hand.y - 18 * s, 22 * s, 28 * s).fill(0xd6a45f).stroke(ink); g.rect(hand.x - 8 * s, hand.y - 14 * s, 16 * s, 20 * s).fill(0xffffff); }
  if (hold === 'laptop') { g.poly([hand.x - 22 * s, hand.y, hand.x + 18 * s, hand.y, hand.x + 26 * s, hand.y + 8 * s, hand.x - 14 * s, hand.y + 8 * s]).fill(0x9ca3af).stroke(ink); g.rect(hand.x - 16 * s, hand.y - 24 * s, 36 * s, 24 * s).fill(0x38bdf8).stroke(ink); }
  if (hold === 'cake') { g.roundRect(hand.x - 22 * s, hand.y - 6 * s, 44 * s, 22 * s, 5).fill(0xf9a8d4).stroke({ width: OUTER, color: OUT, ...rnd }); g.rect(hand.x - 2 * s, hand.y - 20 * s, 4 * s, 14 * s).fill(0xfef08a); g.circle(hand.x, hand.y - 24 * s, 4 * s).fill(0xf97316); }
  if (hold === 'megaphone') { const mx = rsx; g.poly([mx, shoulderY - 20 * s, mx + 44 * s, shoulderY - 40 * s, mx + 44 * s, shoulderY, mx, shoulderY - 12 * s]).fill(0xef4444).stroke({ width: OUTER, color: OUT, ...rnd }); }

  // --- head ---
  const base = headPts(shape, hr);
  const place = (k: number): Pt[] => base.map((p) => ({ x: hx + (p.x * cs - p.y * sn) * k, y: hy + (p.x * sn + p.y * cs) * k }));
  if (!back) {
    const e1 = F(-30, 2), e2 = F(30, 2); // C-shaped ears
    g.circle(e1.x - off, e1.y, 7 * s).fill(skin).stroke({ width: INNER + 0.5, color: OUT, ...rnd });
    g.circle(e2.x - off, e2.y, 7 * s).fill(skin).stroke({ width: INNER + 0.5, color: OUT, ...rnd });
  }
  g.poly(flat(place(1))).fill(back && hairStyle !== 3 ? hair : skin).stroke({ width: OUTER, color: OUT, ...rnd });

  const topPts = (k: number) => place(k).filter((p) => p.y < hy + hr * 0.1 * k);
  if (hairStyle !== 3 && !back) {
    if (hairStyle === 6) g.poly([hx - 6 * s, hy - hr + 2, hx, hy - hr - 20 * s, hx + 6 * s, hy - hr + 2]).fill(hair).stroke({ width: OUTER, color: OUT, ...rnd });
    else if (hairStyle === 5) for (const dx of [-16, 0, 16]) g.circle(hx + dx * s, hy - hr + 4 * s, 11 * s).fill(hair).stroke({ width: OUTER, color: OUT, ...rnd });
    else {
      const cap = topPts(1.06);
      g.poly(flat(cap)).fill(hair).stroke({ width: OUTER, color: OUT, ...rnd });
      if (hairStyle === 7) g.moveTo(hx - 4 * s, hy - hr).quadraticCurveTo(hx + 6 * s, hy - hr * 0.55, hx + 18 * s, hy - hr * 0.4).stroke({ width: INNER, color: OUT, ...rnd });
      if (hairStyle === 4) g.circle(hx, hy - hr - 6 * s, 10 * s).fill(hair).stroke({ width: OUTER, color: OUT, ...rnd });
    }
  } else if (back) {
    if (hairStyle === 4) g.circle(hx, hy - hr - 4 * s, 10 * s).fill(hair).stroke({ width: OUTER, color: OUT, ...rnd });
    g.moveTo(hx, hy - hr * 0.7).quadraticCurveTo(hx + off * 0.5, hy - hr * 0.1, hx, hy + hr * 0.5).stroke({ width: INNER, color: OUT, alpha: 0.5, ...rnd }); // hair parting
    g.circle(hx - hr * 0.92, hy + 4 * s, 6 * s).fill(skin).stroke({ width: INNER, color: OUT, ...rnd }); // ears from behind
    g.circle(hx + hr * 0.92, hy + 4 * s, 6 * s).fill(skin).stroke({ width: INNER, color: OUT, ...rnd });
  }

  // --- face (front-facing only) ---
  const ink2 = { width: INNER, color: OUT, ...rnd };
  const E1 = F(-10, 2), E2 = F(10, 2);
  if (!back) {
    if (pose === 'sleep') { for (const e of [E1, E2]) g.moveTo(e.x - 5 * s, e.y).quadraticCurveTo(e.x, e.y + 5 * s, e.x + 5 * s, e.y).stroke(ink2); }
    else if (r() < 0.55) {
      const lx = (r() - 0.5) * 5 * s, ly = (r() - 0.5) * 4 * s;
      for (const e of [E1, E2]) g.circle(e.x, e.y, 7.5 * s).fill(0xffffff).stroke(ink2).circle(e.x + lx, e.y + ly, 3.4 * s).fill(OUT);
    } else for (const e of [E1, E2]) g.circle(e.x, e.y, 3.4 * s).fill(OUT);

    if (pose !== 'sleep') {
      const bt = Math.floor(r() * 5);
      const brow = (a: Pt, b: Pt) => g.moveTo(a.x, a.y).lineTo(b.x, b.y).stroke({ width: INNER + 1, color: OUT, ...rnd });
      if (bt === 1) { brow(F(-16, -13), F(-5, -9)); brow(F(16, -13), F(5, -9)); }
      else if (bt === 2) { brow(F(-16, -9), F(-5, -16)); brow(F(16, -9), F(5, -16)); }
      else if (bt === 3) { brow(F(-15, -16), F(-5, -16)); brow(F(5, -10), F(15, -19)); }
    }
    if (pose === 'cry') { const a = F(-12, 6), b = F(-14, 24), c = F(12, 6), d = F(14, 24); g.moveTo(a.x, a.y).lineTo(b.x, b.y).moveTo(c.x, c.y).lineTo(d.x, d.y).stroke({ width: INNER + 1, color: 0x38bdf8, ...rnd }); }
    const mouth = Math.floor(r() * 4);
    const m0 = F(-8, 15), m1 = F(0, 21), m2 = F(8, 15), mc = F(0, 17);
    if (pose === 'cry') { const q = F(0, 10); g.moveTo(m0.x, m0.y + 4 * s).quadraticCurveTo(q.x, q.y + 4 * s, m2.x, m2.y + 4 * s).stroke(ink2); }
    else if (pose === 'cheer' || mouth === 0) { g.ellipse(mc.x, mc.y, 8 * s, 6 * s).fill(0x7f1d1d).stroke(ink2); g.ellipse(mc.x, mc.y + 3 * s, 4.5 * s, 2.6 * s).fill(0xf9a8d4); }
    else if (mouth === 1) g.moveTo(m0.x, m0.y).quadraticCurveTo(m1.x, m1.y, m2.x, m2.y).stroke(ink2);
    else if (mouth === 2) g.moveTo(m0.x, mc.y).lineTo(m2.x, mc.y).stroke(ink2);
    else { const sm = F(9, 11); g.moveTo(m0.x, mc.y).quadraticCurveTo(mc.x + 2 * s, mc.y + 3 * s, sm.x, sm.y).stroke(ink2); }
    if (r() < 0.45) { const c1 = F(-18, 10), c2 = F(18, 10); g.circle(c1.x, c1.y, 4 * s).fill({ color: 0xf87171, alpha: 0.5 }).circle(c2.x, c2.y, 4 * s).fill({ color: 0xf87171, alpha: 0.5 }); }
  }

  // --- accessories (everyday ~54%; novelty hats 2.5%) ---
  const forced = o.accessory;
  const acc = forced ? -1 : r();
  const hatBase = hy - hr * 0.55;
  const show = (k: string, lo: number, hi: number) => forced === k || (!forced && acc >= lo && acc < hi);
  const hatInk = { width: OUTER, color: OUT, ...rnd };
  if (!back && show('glasses', 0, 0.2)) { const gl = { width: INNER + 0.5, color: 0x111827, ...rnd }; g.circle(E1.x, E1.y, 8.5 * s).stroke(gl).circle(E2.x, E2.y, 8.5 * s).stroke(gl).moveTo(E1.x + 8 * s, E1.y).lineTo(E2.x - 8 * s, E2.y).stroke(gl); }
  else if (!back && show('shades', 0.2, 0.27)) { g.roundRect(E1.x - 9 * s, Math.min(E1.y, E2.y) - 6 * s, E2.x - E1.x + 18 * s, 12 * s, 4).fill(0x111827).stroke(ink2); }
  else if (show('cap', 0.27, 0.36)) { g.poly(flat(topPts(1.08))).fill(pick(r, [0xdc2626, 0x2563eb, 0x16a34a, 0xf59e0b])).stroke(hatInk); if (!back) g.roundRect(hx - hr - 6 + off, hy - 8 * s, hr + 22 * s, 7 * s, 3).fill(0x1c1917); }
  else if (show('headphones', 0.36, 0.43)) { g.moveTo(hx - hr - 2, hy).arc(hx, hy - 2 * s, hr + 3 * s, Math.PI, 0).stroke({ width: 5, color: 0x111827, ...rnd }); g.circle(hx - hr - 4 * s, hy + 2 * s, 9 * s).fill(0x111827).circle(hx + hr + 4 * s, hy + 2 * s, 9 * s).fill(0x111827); }
  else if (!back && show('moustache', 0.43, 0.49)) { const a = F(-15, 12), b = F(0, 12), c2 = F(15, 12), t1 = F(-6, 6), t2 = F(6, 6); g.moveTo(a.x, a.y).quadraticCurveTo(t1.x, t1.y, b.x, b.y).quadraticCurveTo(t2.x, t2.y, c2.x, c2.y).stroke({ width: 6, color: hair, ...rnd }); }
  else if (!back && show('beard', 0.49, 0.54)) { g.moveTo(hx - hr + 3, hy + 6 * s).quadraticCurveTo(hx, hy + hr + 20 * s, hx + hr - 3, hy + 6 * s).closePath().fill(hair).stroke(hatInk); }
  else if (show('party', 0.975, 0.985)) { g.poly([hx - 16 * s, hatBase, hx + 16 * s, hatBase, hx, hatBase - 46 * s]).fill(pick(r, [0xec4899, 0x22d3ee, 0xfacc15])).stroke(hatInk); g.circle(hx, hatBase - 48 * s, 6 * s).fill(0xffffff).stroke(ink2); }
  else if (show('chef', 0.985, 0.992)) { g.roundRect(hx - 20 * s, hatBase - 8 * s, 40 * s, 14 * s, 4).fill(0xffffff).stroke(hatInk); for (const dx of [-14, 0, 14]) g.circle(hx + dx * s, hatBase - 16 * s, 14 * s).fill(0xffffff).stroke(hatInk); }
  else if (show('pirate', 0.992, 1.01)) { g.poly(flat(topPts(1.07))).fill(0xdc2626).stroke(hatInk); if (!back) g.circle(E2.x, E2.y, 8 * s).fill(0x111827); }
  else if (forced === 'bowler') { g.ellipse(hx, hatBase + 2 * s, 28 * s, 6 * s).fill(0x1f2937).stroke(hatInk); g.moveTo(hx - 17 * s, hatBase).arc(hx, hatBase, 17 * s, Math.PI, 0).closePath().fill(0x1f2937).stroke(hatInk); }
  else if (forced === 'clown') { const n = F(0, 8); g.circle(n.x, n.y, 7 * s).fill(0xef4444).stroke(ink2); for (const dx of [-26, 26]) g.circle(hx + dx * s, hy - 8 * s, 13 * s).fill(0xf97316).stroke(hatInk); }
}

/** Palette used for office staff: whites and pastels plus bright accents. */
export const OFFICE_PALETTE = [0xffffff, 0x93c5fd, 0xfca5a5, 0x86efac, 0xfde68a, 0xc4b5fd, 0x1f2937, 0x64748b, 0xf9a8d4, 0xfdba74];
