import { Graphics } from 'pixi.js';
import { HAIRS, SHIRTS, SKINS, pick, shadowTint, type Rnd } from './common';
import { darken, style } from './style';

/**
 * Flat cartoon characters (see docs/ART_DIRECTION_SPEC.md and src/game/style.ts).
 * (x, y) is where the feet touch the ground; a character is ~124px tall at scale 1 with a head ~35% of that.
 * Two-tier ink: OUTER for silhouettes, INNER for interior detail (face, folds, patterns, prop details).
 */
export type Pose = 'stand' | 'walk' | 'wave' | 'cheer' | 'carry' | 'phone' | 'sit' | 'sleep' | 'cry' | 'point';
export type Outfit = 'shirt' | 'suit' | 'dress' | 'hoodie' | 'hivis' | 'lab' | 'jumper' | 'striped' | 'redblazer' | 'yellowsweater' | 'whitehoodie';
/** Three-quarter front (FL/FR), true side profile (L/R) and back (BL/BR). */
export type Facing = 'FL' | 'FR' | 'L' | 'R' | 'BL' | 'BR';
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
  /** Force one of the 8 expression presets (0 deadpan, 1 laugh, 2 panic, 3 smug, 4 grumpy, 5 cheerful, 6 yawn, 7 focus). */
  expression?: number;
}

const WILD_HAIR = [0x22c55e, 0xec4899, 0x38bdf8, 0xa855f7];
const rnd = { join: 'round', cap: 'round' } as const;
/** Kept as exports for other modules. Values come from the live style config. */
export const INK_OUTER = 2.2;
export const INK_INNER = 1.25;

export const OUTFITS: Outfit[] = ['shirt', 'shirt', 'shirt', 'suit', 'suit', 'dress', 'hoodie', 'jumper', 'shirt'];
export const POSES: Pose[] = ['stand', 'stand', 'walk', 'walk', 'wave', 'phone', 'cheer', 'carry', 'point'];
const SHAPES: HeadShape[] = ['oval', 'pear', 'square', 'cheek', 'bean'];

type Pt = { x: number; y: number };

/** Tapered, jointed limb: outline pass (silhouette ink) then flat colour pass. */
function chain(g: Graphics, pts: Pt[], ws: number[], cols: number[], hand: number | undefined, ink: number, outer: number, cuff?: number) {
  const quad = (a: Pt, b: Pt, wa: number, wb: number) => {
    const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    return [a.x + nx * wa / 2, a.y + ny * wa / 2, b.x + nx * wb / 2, b.y + ny * wb / 2, b.x - nx * wb / 2, b.y - ny * wb / 2, a.x - nx * wa / 2, a.y - ny * wa / 2];
  };
  for (let i = 0; i < pts.length - 1; i++) g.poly(quad(pts[i], pts[i + 1], ws[i], ws[i + 1])).fill(ink).stroke({ width: outer * 2, color: ink, ...rnd });
  for (let i = 0; i < pts.length; i++) g.circle(pts[i].x, pts[i].y, ws[i] / 2).fill(ink).stroke({ width: outer * 2, color: ink, ...rnd });
  for (let i = 0; i < pts.length - 1; i++) g.poly(quad(pts[i], pts[i + 1], ws[i], ws[i + 1])).fill(cols[i]);
  for (let i = 0; i < pts.length - 1; i++) g.circle(pts[i + 1].x, pts[i + 1].y, ws[i + 1] / 2).fill(cols[i]);
  if (hand !== undefined) {
    const e = pts[pts.length - 1], pv = pts[pts.length - 2], dx = e.x - pv.x, dy = e.y - pv.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux, w = ws[ws.length - 1];
    // distinct sleeve cuff, then a skin mitten with a thumb notch
    const c = { x: pv.x + dx * 0.8, y: pv.y + dy * 0.8 }, cw = w * 1.3 / 2, cl = 3.2;
    g.poly([c.x + nx * cw - ux * cl, c.y + ny * cw - uy * cl, c.x + nx * cw + ux * cl, c.y + ny * cw + uy * cl, c.x - nx * cw + ux * cl, c.y - ny * cw + uy * cl, c.x - nx * cw - ux * cl, c.y - ny * cw - uy * cl]).fill(cuff ?? 0xffffff).stroke({ width: outer * 0.7, color: ink, ...rnd });
    const hr = w * 0.62, h = { x: e.x + ux * hr * 0.55, y: e.y + uy * hr * 0.55 };
    g.circle(h.x, h.y, hr).fill(hand).stroke({ width: outer, color: ink, ...rnd });
    const th = { x: h.x + nx * hr * 0.8 - ux * hr * 0.15, y: h.y + ny * hr * 0.8 - uy * hr * 0.15 };
    g.ellipse(th.x, th.y, hr * 0.45, hr * 0.3).fill(hand).stroke({ width: outer * 0.6, color: ink, ...rnd }); // thumb
    g.moveTo(h.x + nx * hr * 0.3, h.y + ny * hr * 0.3).lineTo(h.x + nx * hr * 0.3 + ux * hr * 0.5, h.y + ny * hr * 0.3 + uy * hr * 0.5).stroke({ width: outer * 0.5, color: ink, alpha: 0.6, ...rnd }); // thumb notch
  }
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

function weighted(r: Rnd, w: number[]) {
  let t = r() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < w.length; i++) { t -= w[i]; if (t < 0) return i; }
  return w.length - 1;
}

/** Small hand-drawn comic marks in 1.75px ink: '!', '?', motion arcs '))', steam squiggles and sweat drops. */
export function actionMark(g: Graphics, x: number, y: number, kind: '!' | '?' | 'arc' | 'steam' | 'sweat', s = 1, f = 1) {
  const ink = style.ink.color, w = style.ink.inner + 0.5;
  if (kind === '!') { g.moveTo(x, y - 14 * s).lineTo(x, y - 3 * s).stroke({ width: w + 1, color: ink, ...rnd }); g.circle(x, y + 3 * s, 1.9 * s).fill(ink); }
  else if (kind === '?') { g.moveTo(x - 5 * s, y - 11 * s).quadraticCurveTo(x - 5 * s, y - 17 * s, x, y - 17 * s).quadraticCurveTo(x + 6 * s, y - 17 * s, x + 5 * s, y - 10 * s).quadraticCurveTo(x + 3 * s, y - 6 * s, x, y - 4 * s).stroke({ width: w + 1, color: ink, ...rnd }); g.circle(x, y + 2 * s, 1.9 * s).fill(ink); }
  else if (kind === 'arc') { for (const k of [0, 1]) g.moveTo(x + k * 7 * s * f, y - 9 * s).quadraticCurveTo(x + (7 + k * 7) * s * f, y, x + k * 7 * s * f, y + 9 * s).stroke({ width: w, color: ink, ...rnd }); }
  else if (kind === 'steam') { for (const dx of [-3, 4]) g.moveTo(x + dx * s, y).bezierCurveTo(x + (dx - 5) * s, y - 6 * s, x + (dx + 5) * s, y - 11 * s, x + dx * s, y - 17 * s).stroke({ width: w, color: ink, alpha: 0.8, ...rnd }); }
  else { g.poly([x, y - 7 * s, x + 4 * s, y, x, y + 4 * s, x - 4 * s, y]).fill(0x7dd3fc).stroke({ width: w, color: ink, ...rnd }); }
}

export function drawChar(g: Graphics, x: number, y: number, r: Rnd, s = 1, o: CharOpts = {}) {
  const C = style.character;
  const INK = style.ink.color, OUTER = style.ink.outer, INNER = style.ink.inner;
  const HR = C.headRadius;
  const pose = o.pose ?? pick(r, POSES);
  let outfit = o.outfit;
  if (!outfit) { const t = r(); outfit = t < C.stripedRate ? 'striped' : t < C.stripedRate + C.camoOutfitRate ? pick(r, ['redblazer', 'yellowsweater', 'whitehoodie'] as Outfit[]) : pick(r, OUTFITS); }
  const build: Build = o.build ?? pick(r, ['slim', 'regular', 'regular', 'stocky'] as Build[]);
  const M = style.mascot;
  const tcPick = pick(r, o.palette ?? SHIRTS);
  const col = outfit === 'striped' || outfit === 'whitehoodie' ? M.white : outfit === 'redblazer' ? M.red : outfit === 'yellowsweater' ? M.yellow : tcPick;
  const skin = pick(r, SKINS), hair = r() < 0.08 ? pick(r, WILD_HAIR) : pick(r, HAIRS);
  const sit = pose === 'sit' || pose === 'sleep';
  const frontOnly = pose === 'cry' || pose === 'sleep' || pose === 'sit' || o.holding === 'megaphone';

  let facing = o.facing;
  if (!facing) {
    const t = r(), F = style.facing;
    if (frontOnly || t < F.threeQuarter) facing = r() < 0.5 ? 'FL' : 'FR';
    else if (t < F.threeQuarter + F.profile) facing = r() < 0.5 ? 'L' : 'R';
    else facing = r() < 0.5 ? 'BL' : 'BR';
  }
  const back = facing === 'BL' || facing === 'BR', profile = facing === 'L' || facing === 'R';
  const dir = facing === 'FL' || facing === 'L' || facing === 'BL' ? -1 : 1;
  const off = back || profile ? 0 : dir * 6 * s;
  const f = o.flip ? -1 : 1;
  const bob = pose === 'walk' ? (r() - 0.5) * 6 : 0;
  const bw = build === 'slim' ? 0.85 : build === 'stocky' ? 1.22 : 1;
  const half = 24 * bw * s;

  // adult proportions: head ~35% of height, distinct neck, longer torso/legs
  const torsoTop = y - (sit ? 55 : 73) * s, torsoH = (sit ? 36 : 44) * s, legTop = y - 29 * s;
  const hr = HR * s;
  // curved spine: a forward lean / S-bend of up to +-8 degrees, with a matching shoulder tilt
  const canLean = pose === 'stand' || pose === 'walk' || pose === 'phone' || pose === 'point' || pose === 'wave';
  const spine = canLean ? ((r() * 2 - 1) * 8 * Math.PI) / 180 : 0;
  const leanX = Math.sin(spine) * torsoH * 0.9, shDy = Math.sin(spine) * half * 1.1;
  const hx = x + (pose === 'sleep' ? 8 * s * f : 0) + leanX * 0.9, hy = y - (sit ? 84 : 102) * s + bob;
  const shoulderY = torsoTop + 10 * s;
  const trousers = pick(r, [0x334155, 0x1f2937, 0x78350f, 0x1e3a8a, 0x44403c, 0x3f3f46]);
  const tilt = ((r() * 2 - 1) * C.tiltDeg * Math.PI) / 180, cs = Math.cos(tilt), sn = Math.sin(tilt);
  const F = (dx: number, dy: number): Pt => ({ x: hx + (dx * cs - dy * sn) * s + off, y: hy + (dx * sn + dy * cs) * s });
  const shape = pick(r, SHAPES);
  const ink = { width: INNER, color: INK, ...rnd };
  const outer = { width: OUTER, color: INK, ...rnd };

  // --- directional shadow tinted from the floor colour, swept 35deg down-right (no grey halo) ---
  {
    const tint = darken(shadowTint(x, y), 0.75), rx = 26 * s * bw, ry = 6 * s, rot = (20 * Math.PI) / 180, cx0 = x + 10 * s, cy0 = y + 3 * s;
    const pts: number[] = [];
    for (let i = 0; i < 16; i++) { const t = (i / 16) * Math.PI * 2, px = Math.cos(t) * rx, py = Math.sin(t) * ry; pts.push(cx0 + px * Math.cos(rot) - py * Math.sin(rot), cy0 + px * Math.sin(rot) + py * Math.cos(rot)); }
    g.poly(pts).fill(tint);
  }

  // --- legs: tapered trousers, bent knees, black shoes with crisp soles ---
  if (!sit) {
    const spread = pose === 'walk' ? 12 * s : 6 * s;
    const bare = outfit === 'dress';
    const legCol = bare ? skin : trousers;
    for (const side of [-1, 1]) {
      const hip = { x: x + side * 9 * s * bw, y: legTop };
      const lift = pose === 'walk' && side === 1 ? 6 * s : 0;
      const ankle = { x: x + side * (spread + 3 * s), y: y - 5 * s - lift };
      const knee = bent(hip, ankle, side * 0.12);
      chain(g, [hip, knee, ankle], [15 * s * bw, 12 * s, 10 * s], [legCol, legCol], undefined, INK, OUTER);
      const shoeCol = bare ? pick(r, [0xdc2626, 0x26201e, 0xf9a8d4]) : pick(r, [0x2b2b2b, 0x2b2b2b, 0xf3f4f6, 0xdc2626, 0x1e3a8a]);
      const ax = ankle.x, ay = ankle.y + 1 * s, sd = side;
      g.poly([ax - sd * 5 * s, ay - 3 * s, ax + sd * 3 * s, ay - 5 * s, ax + sd * 13 * s, ay + 2 * s, ax + sd * 17 * s, ay + 6 * s, ax - sd * 6 * s, ay + 6 * s]).fill(shoeCol).stroke(outer); // angled sneaker
      g.poly([ax - sd * 6 * s, ay + 6 * s, ax + sd * 17 * s, ay + 6 * s, ax + sd * 17 * s, ay + 9 * s, ax - sd * 6 * s, ay + 9 * s]).fill(0xf5f5f4).stroke(ink); // sole line
      for (const dx of [4, 8]) g.moveTo(ax + sd * dx * s, ay - 3 * s).lineTo(ax + sd * (dx + 2) * s, ay + 1 * s).stroke({ width: INNER, color: shoeCol === 0xf3f4f6 ? INK : 0xffffff, alpha: 0.8, ...rnd }); // laces
    }
  }

  // --- hair: separate, larger outer mass behind the head (long / afro) ---
  const hairStyle = Math.floor(r() * 8);
  const volume = 1.15 + r() * 0.2; // 1.15x-1.35x skull width
  if (hairStyle === 1) g.ellipse(hx, hy + 14 * s, hr * volume * 1.12, hr * 1.5).fill(hair).stroke(outer);
  if (hairStyle === 2) g.circle(hx, hy - 3 * s, hr * 1.38).fill(hair).stroke(outer);

  // --- cape / hood behind torso ---
  if (o.cape !== undefined) g.poly([x - 22 * s, torsoTop + 4 * s, x + 22 * s, torsoTop + 4 * s, x + 42 * s, legTop + 20 * s, x - 42 * s, legTop + 20 * s]).fill(o.cape).stroke(outer);
  if (outfit === 'hoodie' || outfit === 'whitehoodie') g.circle(x, torsoTop + 2 * s, 17 * s).fill(col).stroke(outer);

  // --- arms: tapered sleeves with bent elbow; left/right deliberately asymmetric ---
  const sleeve = outfit === 'lab' ? 0xf8fafc : outfit === 'suit' ? 0x1f2937 : outfit === 'hivis' ? 0xfacc15 : col;
  const rolled = (outfit === 'shirt' || outfit === 'striped') && r() < 0.4;
  const lsx = x - (half - 2 * s) + leanX * 0.5, rsx = x + (half - 2 * s) + leanX * 0.5;
  const armW = 11 * s * (build === 'stocky' ? 1.15 : build === 'slim' ? 0.88 : 1);
  const jl = (-3 - r() * 8) * s, jr = (r() * 12) * s; // different on each side
  const arm = (side: number, ex: number, ey: number, bend: number) => {
    const sh = { x: side < 0 ? lsx : rsx, y: shoulderY + (side < 0 ? -shDy : shDy) }, hand = { x: ex, y: ey };
    chain(g, [sh, bent(sh, hand, bend), hand], [armW, armW * 0.88, armW * 0.74], [sleeve, rolled ? skin : sleeve], skin, INK, OUTER, sleeve === 0xffffff || sleeve === M.white ? 0xd8e2e8 : 0xffffff);
  };
  const A: Record<Pose, () => void> = {
    stand: () => { arm(-1, lsx - (5 + r() * 6) * s, shoulderY + 34 * s + jl, -0.16); arm(1, rsx + (3 + r() * 8) * s, shoulderY + 34 * s + jr, 0.16); },
    walk: () => { arm(-1, lsx - 11 * s, shoulderY + 30 * s + jl, -0.2); arm(1, rsx + 13 * s, shoulderY + 27 * s + jr, 0.22); },
    wave: () => { arm(-1, lsx - 6 * s, shoulderY + 34 * s + jl, -0.16); arm(1, rsx + 22 * s, shoulderY - 30 * s, 0.2); },
    cheer: () => { arm(-1, lsx - 20 * s, shoulderY - 32 * s, -0.2); arm(1, rsx + 20 * s, shoulderY - 32 * s, 0.2); },
    carry: () => { arm(-1, x - 7 * s, shoulderY + 29 * s, -0.2); arm(1, x + 7 * s, shoulderY + 29 * s, 0.2); },
    phone: () => { arm(-1, lsx - 6 * s, shoulderY + 34 * s + jl, -0.16); arm(1, hx + 14 * s, hy + 10 * s, 0.3); },
    point: () => { arm(-1, lsx - 4 * s, shoulderY + 34 * s + jl, -0.16); arm(1, rsx + 36 * s, shoulderY - 8 * s, 0.1); },
    sit: () => { arm(-1, lsx + 8 * s, shoulderY + 30 * s + jl, -0.12); arm(1, rsx - 5 * s, shoulderY + 34 * s + jr, 0.12); },
    sleep: () => { arm(-1, lsx + 12 * s, shoulderY + 32 * s, -0.1); arm(1, rsx - 8 * s, shoulderY + 36 * s, 0.1); },
    cry: () => { arm(-1, hx - 12 * s, hy + 12 * s, -0.3); arm(1, hx + 14 * s, hy + 14 * s, 0.3); },
  };
  const behind = pose === 'stand' || pose === 'walk' || pose === 'sit' || pose === 'sleep';
  if (behind) A[pose]();

  // --- neck (7px) then torso ---
  g.rect(x + leanX * 0.45 - 7 * s, hy + hr * 0.7, 14 * s, torsoTop - hy - hr * 0.7 + 5 * s).fill(skin).stroke(ink);
  const tc = outfit === 'suit' ? 0x1f2937 : outfit === 'lab' ? 0xf8fafc : outfit === 'hivis' ? 0xfacc15 : col;
  if (outfit === 'dress') {
    g.poly([x - 18 * s * bw, torsoTop, x + 18 * s * bw, torsoTop, x + 30 * s * bw, legTop + 16 * s, x - 30 * s * bw, legTop + 16 * s]).fill(col).stroke(outer);
    if (!back) g.moveTo(x - 8 * s, torsoTop).lineTo(x, torsoTop + 11 * s).lineTo(x + 8 * s, torsoTop).stroke(ink); // V-neck seam
  } else {
    {
      const hipHalf = half * (0.8 + r() * 0.3), lx = leanX * 0.5, bot = torsoTop + torsoH, midY = torsoTop + torsoH * 0.55, r8 = 8 * s;
      const tl = { x: x - half + lx, y: torsoTop - shDy }, tr = { x: x + half + lx, y: torsoTop + shDy };
      const bl = { x: x - hipHalf - leanX * 0.3, y: bot }, br = { x: x + hipHalf - leanX * 0.3, y: bot };
      const cl = { x: x - half * (0.86 + r() * 0.12) + leanX * 0.1, y: midY }, cr = { x: x + half * (0.86 + r() * 0.12) + leanX * 0.1, y: midY };
      g.moveTo(tl.x + r8, tl.y).lineTo(tr.x - r8, tr.y).quadraticCurveTo(tr.x, tr.y, tr.x, tr.y + r8 + 1).quadraticCurveTo(cr.x, cr.y, br.x, br.y).lineTo(bl.x, bl.y).quadraticCurveTo(cl.x, cl.y, tl.x, tl.y + r8 + 1).quadraticCurveTo(tl.x, tl.y, tl.x + r8, tl.y).closePath().fill(tc).stroke(outer);
    }
    const innerX0 = x - half + 3, innerW = half * 2 - 6;
    if (!back) {
      // clothing patterns on ~25% of shirts: pinstripes, plaid, polka dots
      if ((outfit === 'shirt' || outfit === 'hoodie') && r() < C.patternRate) {
        const pat = Math.floor(r() * 3), pc = darken(tc, 0.62);
        if (pat === 0) for (let px = innerX0 + 4; px < innerX0 + innerW; px += 7 * s) g.moveTo(px, torsoTop + 4).lineTo(px, torsoTop + torsoH - 3).stroke({ width: INNER, color: pc, alpha: 0.7, ...rnd });
        else if (pat === 1) { for (let px = innerX0 + 5; px < innerX0 + innerW; px += 10 * s) g.moveTo(px, torsoTop + 4).lineTo(px, torsoTop + torsoH - 3).stroke({ width: INNER, color: pc, alpha: 0.6, ...rnd }); for (let py = torsoTop + 8; py < torsoTop + torsoH - 3; py += 10 * s) g.moveTo(innerX0, py).lineTo(innerX0 + innerW, py).stroke({ width: INNER, color: pc, alpha: 0.6, ...rnd }); }
        else for (let py = torsoTop + 8; py < torsoTop + torsoH - 3; py += 9 * s) for (let px = innerX0 + 6 + ((py / (9 * s)) | 0) % 2 * 4; px < innerX0 + innerW - 2; px += 9 * s) g.circle(px, py, 1.8 * s).fill(pc);
      }
      if (outfit === 'striped') for (let i = 0; i < 4; i++) g.rect(innerX0, torsoTop + (5 + i * 9) * s, innerW, 4.5 * s).fill(M.red);
      if (outfit === 'jumper') for (const yy of [10, 22]) g.rect(innerX0, torsoTop + yy * s, innerW, 5 * s).fill(0xffffff);
      if (outfit === 'hivis') g.rect(innerX0, torsoTop + 14 * s, innerW, 6 * s).fill(0xd1d5db);
      if (outfit === 'whitehoodie') { g.circle(x + 4 * s, torsoTop + 22 * s, 7 * s).fill(M.red).stroke(ink); g.moveTo(x - 4 * s, torsoTop + 8 * s).lineTo(x - 4 * s, torsoTop + 14 * s).moveTo(x + 4 * s, torsoTop + 8 * s).lineTo(x + 4 * s, torsoTop + 14 * s).stroke(ink); }
      // collars, lapels, V-necks, pockets
      if (outfit === 'suit' || outfit === 'redblazer') {
        g.poly([x - 8 * s, torsoTop, x + 8 * s, torsoTop, x, torsoTop + 16 * s]).fill(0xffffff).stroke(ink); // shirt V
        g.moveTo(x - 8 * s, torsoTop).lineTo(x - 13 * s, torsoTop + 20 * s).moveTo(x + 8 * s, torsoTop).lineTo(x + 13 * s, torsoTop + 20 * s).stroke(ink); // lapels
        if (outfit === 'suit') g.poly([x - 2.5 * s, torsoTop + 5 * s, x + 2.5 * s, torsoTop + 5 * s, x + 3.5 * s, torsoTop + 26 * s, x, torsoTop + 30 * s, x - 3.5 * s, torsoTop + 26 * s]).fill(pick(r, [0xdc2626, 0x2563eb, M.yellow, 0x16a34a])).stroke(ink);
        g.circle(x, torsoTop + 28 * s, 1.8 * s).fill(INK);
      } else if (outfit === 'jumper' || outfit === 'yellowsweater' || outfit === 'hoodie' || outfit === 'whitehoodie') {
        g.moveTo(x - 8 * s, torsoTop).lineTo(x, torsoTop + 12 * s).lineTo(x + 8 * s, torsoTop).stroke(ink);
      } else if (outfit === 'shirt' || outfit === 'striped') {
        g.poly([x - 9 * s, torsoTop - 1, x - 1 * s, torsoTop + 9 * s, x - 11 * s, torsoTop + 7 * s]).fill(0xffffff).stroke(ink);
        g.poly([x + 9 * s, torsoTop - 1, x + 1 * s, torsoTop + 9 * s, x + 11 * s, torsoTop + 7 * s]).fill(0xffffff).stroke(ink);
        if (r() < 0.35) g.rect(x + half * 0.3, torsoTop + 14 * s, 11 * s, 11 * s).stroke(ink); // chest pocket
      }
      // belt with buckle (not under jackets or while seated)
      if (!sit && outfit !== 'suit' && outfit !== 'redblazer' && outfit !== 'lab') { g.rect(x - half, torsoTop + torsoH - 8 * s, half * 2, 5 * s).fill(0x3f2d1d).stroke({ width: INNER, color: INK, ...rnd }); g.rect(x - 3 * s, torsoTop + torsoH - 8.5 * s, 6 * s, 6 * s).fill(0xfacc15).stroke(ink); }
    } else if (outfit === 'suit' || outfit === 'redblazer') g.moveTo(x, torsoTop + 6 * s).lineTo(x, torsoTop + torsoH - 3 * s).stroke({ width: INNER, color: 0x6b7280, ...rnd }); // jacket vent
    else if (r() < 0.45) g.roundRect(x - half * 0.7, torsoTop + 5 * s, half * 1.4, torsoH * 0.85, 8 * s).fill(pick(r, [M.red, 0x2563eb, 0x16a34a, M.yellow, 0x64748b])).stroke(outer); // backpack
  }
  if (o.lanyard && !back) { g.moveTo(x - 7 * s, torsoTop).lineTo(x, torsoTop + 22 * s).lineTo(x + 7 * s, torsoTop).stroke({ width: INNER + 0.5, color: 0x2563eb, ...rnd }); g.rect(x - 6 * s, torsoTop + 22 * s, 12 * s, 14 * s).fill(0xffffff).stroke(ink); }

  if (!behind) A[pose]();

  // held items
  const hold = o.holding ?? 'none';
  const hand = pose === 'carry' ? { x, y: shoulderY + 29 * s } : { x: lsx - 6 * s, y: shoulderY + 34 * s + jl };
  if (hold === 'cup') { g.roundRect(hand.x - 7 * s, hand.y - 16 * s, 14 * s, 18 * s, 3).fill(0xffffff).stroke(ink); actionMark(g, hand.x, hand.y - 19 * s, 'steam', s * 0.8); }
  if (hold === 'box') g.rect(hand.x - 22 * s, hand.y - 10 * s, 44 * s, 32 * s).fill(0xd97706).stroke(outer);
  if (hold === 'paper') g.rect(hand.x - 10 * s, hand.y - 16 * s, 20 * s, 26 * s).fill(0xffffff).stroke(ink);
  if (hold === 'clipboard') { g.rect(hand.x - 11 * s, hand.y - 18 * s, 22 * s, 28 * s).fill(0xd6a45f).stroke(ink); g.rect(hand.x - 8 * s, hand.y - 14 * s, 16 * s, 20 * s).fill(0xffffff); }
  if (hold === 'laptop') { g.poly([hand.x - 22 * s, hand.y, hand.x + 18 * s, hand.y, hand.x + 26 * s, hand.y + 8 * s, hand.x - 14 * s, hand.y + 8 * s]).fill(0x9ca3af).stroke(ink); g.rect(hand.x - 16 * s, hand.y - 24 * s, 36 * s, 24 * s).fill(0x38bdf8).stroke(ink); }
  if (hold === 'cake') { g.roundRect(hand.x - 22 * s, hand.y - 6 * s, 44 * s, 22 * s, 5).fill(0xf9a8d4).stroke(outer); g.rect(hand.x - 2 * s, hand.y - 20 * s, 4 * s, 14 * s).fill(0xfef08a); g.circle(hand.x, hand.y - 24 * s, 4 * s).fill(0xf97316); }
  if (hold === 'megaphone') { const mx = rsx; g.poly([mx, shoulderY - 20 * s, mx + 44 * s, shoulderY - 40 * s, mx + 44 * s, shoulderY, mx, shoulderY - 12 * s]).fill(M.red).stroke(outer); }

  // --- head ---
  const base = headPts(shape, hr);
  const place = (kx: number, ky = kx): Pt[] => base.map((p) => ({ x: hx + (p.x * cs - p.y * sn) * kx, y: hy + (p.x * sn + p.y * cs) * ky }));
  const topPts = (kx: number, ky = kx) => place(kx, ky).filter((p) => p.y < hy + hr * 0.12 * ky);
  // ears sit 18% below the head centre for the overhead camera
  const earY = 0.18 * HR + 1;
  if (!back && !profile) { for (const sg of [-1, 1]) { const e = F(sg * (HR * 0.98), earY); g.circle(e.x - off, e.y, 5 * s).fill(skin).stroke({ width: INNER + 0.5, color: INK, ...rnd }); } }
  if (!back && hairStyle !== 3 && hairStyle !== 1 && hairStyle !== 2) g.poly(flat(place(1.1, 1.13).map((q) => ({ x: q.x, y: q.y + 3 * s })))).fill(hair).stroke(outer); // back layer wrapping the skull
  g.poly(flat(place(1))).fill(back && hairStyle !== 3 ? hair : skin).stroke(outer);

  // hair cap (outer polygon wider than the skull) with fringe, buns, tufts, curly clouds and strand lines
  const wideX = volume, wideY = 1 + (volume - 1) * 0.55;
  const front = !back;
  if (hairStyle !== 3 && front) {
    if (hairStyle === 6) { for (const dx of [-9, 0, 9]) g.poly([hx + dx * s - 5 * s, hy - hr * 0.85, hx + dx * s, hy - hr - 16 * s, hx + dx * s + 5 * s, hy - hr * 0.85]).fill(hair).stroke(outer); }
    else if (hairStyle === 5) { for (let i = 0; i < 7; i++) { const a = Math.PI * (1.05 + (i / 6) * 0.9); g.circle(hx + Math.cos(a) * hr * 1.02, hy + Math.sin(a) * hr * 0.98, hr * 0.42).fill(hair).stroke(outer); } g.poly(flat(topPts(1.02))).fill(hair); }
    else {
      g.poly(flat(topPts(wideX, wideY))).fill(hair).stroke(outer);
      if (hairStyle === 4) g.circle(hx, hy - hr * 1.15, hr * 0.42).fill(hair).stroke(outer); // bun
      if (hairStyle === 0 || hairStyle === 7 || hairStyle === 1) for (const dx of [-11, 0, 11]) { const fp = F(dx, -8); g.circle(fp.x - off * 0.4, fp.y, hr * 0.3).fill(hair).stroke(ink); } // fringe overlapping forehead
    }
    for (const sg of [-1, 1]) { const t = F(sg * (HR - 2), -3); g.circle(t.x - off * 0.3, t.y, hr * 0.2).fill(hair).stroke(ink); } // side locks at the temples
    for (let k = 0; k < 4; k++) { const ang = -Math.PI * (0.12 + r() * 0.76), r0 = hr * 1.0, r1 = hr * (1.14 + r() * 0.12); g.moveTo(hx + Math.cos(ang) * r0, hy + Math.sin(ang) * r0 * 1.02).quadraticCurveTo(hx + Math.cos(ang + 0.25) * (r0 + r1) / 2, hy + Math.sin(ang + 0.25) * (r0 + r1) / 2, hx + Math.cos(ang + 0.1) * r1, hy + Math.sin(ang + 0.1) * r1).stroke({ width: INNER, color: INK, ...rnd }); } // stray hair flicks
    for (const dx of [-12, 0, 12]) { const a = F(dx, -16), b = F(dx + 6, -6); g.moveTo(a.x, a.y).quadraticCurveTo(a.x + 5 * s, (a.y + b.y) / 2, b.x, b.y).stroke({ width: INNER, color: INK, alpha: 0.55, ...rnd }); } // strand lines
  } else if (back) {
    if (hairStyle !== 3) {
      if (hairStyle === 4) g.circle(hx, hy - hr * 1.12, hr * 0.42).fill(hair).stroke(outer);
      if (hairStyle === 5) for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.circle(hx + Math.cos(a) * hr * 1.0, hy + Math.sin(a) * hr * 0.96, hr * 0.3).fill(hair).stroke(outer); }
      g.poly(flat(place(1.06))).fill(hair).stroke(outer);
      for (let k = -1; k <= 1; k++) g.moveTo(hx + k * hr * 0.4, hy - hr * 0.75).quadraticCurveTo(hx + k * hr * 0.5, hy, hx + k * hr * 0.3, hy + hr * 0.7).stroke({ width: INNER, color: INK, alpha: 0.5, ...rnd }); // strands
    }
    for (const sg of [-1, 1]) g.circle(hx + sg * hr * 0.95, hy + 5 * s, 5 * s).fill(skin).stroke(ink);
  }

  // --- face ---
  const E1 = profile ? { x: hx + dir * 8 * s, y: hy + 4 * s } : F(-6.5, earY), E2 = F(6.5, earY);
  const ex = o.expression ?? (pose === 'cheer' ? 1 : weighted(r, style.expressionWeights));
  if (!back) {
    const eyeDot = (e: Pt) => g.circle(e.x, e.y, 2.5 * s).fill(INK);
    const eyeLine = (e: Pt, t: '^' | 'u' | '-') => { const a = { x: e.x - 5 * s, y: e.y }, b = { x: e.x + 5 * s, y: e.y }; if (t === '-') g.moveTo(a.x, a.y).lineTo(b.x, b.y).stroke(ink); else if (t === '^') g.moveTo(a.x, a.y + 2 * s).quadraticCurveTo(e.x, e.y - 6 * s, b.x, b.y + 2 * s).stroke(ink); else g.moveTo(a.x, a.y - 1 * s).quadraticCurveTo(e.x, e.y + 6 * s, b.x, b.y - 1 * s).stroke(ink); };
    const eyes = profile ? [E1] : [E1, E2];
    const mouthAt = profile ? { x: hx + dir * 8 * s, y: hy + 12 * s } : F(0, 12.5);
    const mw = profile ? 3.5 * s : 5.5 * s;
    const brow = (a: Pt, b: Pt) => g.moveTo(a.x, a.y).lineTo(b.x, b.y).stroke({ width: INNER + 0.75, color: INK, ...rnd });
    const browPair = (kind: 'raised' | 'furrow' | 'angled' | 'worried') => {
      for (const [i, e] of eyes.entries()) {
        const sg = profile ? dir : i === 0 ? -1 : 1;
        const by = e.y - 7 * s;
        if (kind === 'raised') g.moveTo(e.x - 5 * s, by + 1 * s).quadraticCurveTo(e.x, by - 5 * s, e.x + 5 * s, by + 1 * s).stroke({ width: INNER + 0.5, color: INK, ...rnd });
        else if (kind === 'furrow') brow({ x: e.x - sg * -5 * s, y: by - 2 * s }, { x: e.x + sg * -5 * s * -1, y: by + 3 * s });
        else if (kind === 'angled') brow({ x: e.x - 5 * s, y: by + (sg > 0 ? 3 : -2) * s }, { x: e.x + 5 * s, y: by + (sg > 0 ? -2 : 3) * s });
        else brow({ x: e.x - sg * 5 * s, y: by + 3 * s }, { x: e.x + sg * 5 * s, y: by - 3 * s });
      }
    };
    const mouth = (kind: 'flat' | 'laugh' | 'wavy' | 'smirk' | 'frown' | 'smile' | 'O' | 'pursed') => {
      const m = mouthAt;
      if (kind === 'flat') g.moveTo(m.x - mw, m.y).lineTo(m.x + mw, m.y).stroke(ink);
      else if (kind === 'laugh') { g.ellipse(m.x, m.y, mw * 1.1, 6 * s).fill(0x7f1d1d).stroke(ink); g.ellipse(m.x, m.y + 3 * s, mw * 0.65, 2.6 * s).fill(0xf9a8d4); }
      else if (kind === 'wavy') g.moveTo(m.x - mw, m.y).quadraticCurveTo(m.x - mw / 2, m.y - 4 * s, m.x, m.y).quadraticCurveTo(m.x + mw / 2, m.y + 4 * s, m.x + mw, m.y).stroke(ink);
      else if (kind === 'smirk') g.moveTo(m.x - mw, m.y + 1 * s).quadraticCurveTo(m.x + 1 * s, m.y + 4 * s, m.x + mw, m.y - 3 * s).stroke(ink);
      else if (kind === 'frown') g.moveTo(m.x - mw, m.y + 3 * s).quadraticCurveTo(m.x, m.y - 3 * s, m.x + mw, m.y + 3 * s).stroke(ink);
      else if (kind === 'smile') g.moveTo(m.x - mw, m.y - 1 * s).quadraticCurveTo(m.x, m.y + 7 * s, m.x + mw, m.y - 1 * s).stroke(ink);
      else if (kind === 'O') g.ellipse(m.x, m.y + 1 * s, 3 * s, 3.6 * s).fill(0x7f1d1d).stroke(ink);
      else { g.moveTo(m.x - mw * 0.6, m.y).lineTo(m.x + mw * 0.6, m.y).stroke(ink); g.moveTo(m.x - mw * 0.6, m.y - 2 * s).lineTo(m.x - mw * 0.6, m.y + 2 * s).moveTo(m.x + mw * 0.6, m.y - 2 * s).lineTo(m.x + mw * 0.6, m.y + 2 * s).stroke(ink); }
    };
    if (pose === 'sleep') { for (const e of eyes) eyeLine(e, 'u'); mouth('O'); }
    else if (pose === 'cry') { for (const e of eyes) eyeDot(e); browPair('worried'); mouth('frown'); for (const e of eyes) g.moveTo(e.x, e.y + 3 * s).lineTo(e.x - 1 * s, e.y + 18 * s).stroke({ width: INNER + 1, color: 0x38bdf8, ...rnd }); }
    else switch (ex) {
      case 0: for (const e of eyes) { eyeDot(e); g.moveTo(e.x - 6 * s, e.y - 2 * s).lineTo(e.x + 6 * s, e.y - 2 * s).stroke(ink); g.moveTo(e.x - 4 * s, e.y + 6 * s).quadraticCurveTo(e.x, e.y + 8 * s, e.x + 4 * s, e.y + 6 * s).stroke({ width: INNER, color: INK, alpha: 0.6, ...rnd }); } mouth('flat'); break; // deadpan overworked: half lids + under-eye crease
      case 1: for (const e of eyes) eyeLine(e, '^'); browPair('raised'); mouth('laugh'); break; // mid-laugh gossip
      case 2: for (const e of eyes) { g.circle(e.x, e.y, 6.5 * s).fill(0xffffff).stroke(ink); g.circle(e.x + (r() - 0.5) * 3 * s, e.y + (r() - 0.5) * 3 * s, 2.4 * s).fill(INK); } browPair('raised'); mouth('wavy'); { const sw = F(dir * 17 + (profile ? 0 : 0), -4); actionMark(g, sw.x + 6 * s * dir, sw.y, 'sweat', s); actionMark(g, hx + dir * -1 * (HR + 10) * s, hy - HR * s * 0.9, '!', s * 0.9); } break; // mild panic
      case 3: for (const e of eyes) eyeDot(e); brow({ x: E1.x - 5 * s, y: E1.y - 7 * s }, { x: E1.x + 5 * s, y: E1.y - 9 * s }); if (!profile) brow({ x: E2.x - 5 * s, y: E2.y - 6 * s }, { x: E2.x + 5 * s, y: E2.y - 6 * s }); mouth('smirk'); break; // smug coffee sip
      case 4: for (const e of eyes) { g.moveTo(e.x - 5 * s, e.y).arc(e.x, e.y, 5 * s, 0, Math.PI).closePath().fill(INK); } browPair('furrow'); mouth('frown'); break; // grumpy: flat-top squint
      case 5: for (const e of eyes) eyeDot(e); mouth('smile'); if (r() < 0.25 && !profile) for (const sg of [-1, 1]) { const c1 = F(sg * 15, earY + 7); g.circle(c1.x, c1.y, 3.6 * s).fill({ color: 0xf87171, alpha: 0.5 }); } break; // cheerful
      case 6: for (const e of eyes) { eyeLine(e, 'u'); g.moveTo(e.x - 4 * s, e.y + 6 * s).lineTo(e.x + 4 * s, e.y + 6 * s).stroke({ width: INNER, color: INK, alpha: 0.5, ...rnd }); } mouth('O'); break; // exhausted yawn
      default: for (const e of eyes) eyeLine(e, '-'); browPair('angled'); mouth('pursed'); break; // squinting focus
    }
    // nose: protruding profile wedge, or an outlined 3/4 nose overlapping the far eye
    if (profile) { g.poly([hx + dir * hr * 0.9, hy + 5 * s, hx + dir * (hr + 9 * s), hy + 11 * s, hx + dir * hr * 0.86, hy + 15 * s]).fill(skin).stroke(outer); g.circle(hx - dir * 1 * s, hy + 6 * s, 5 * s).fill(skin).stroke(ink); }
    else {
      const N = F(-dir * 2, 9), nt = Math.floor(r() * 4);
      if (nt === 0) g.circle(N.x, N.y, 3 * s).stroke(ink);
      else if (nt === 1) g.moveTo(N.x - dir * 1, N.y - 6 * s).lineTo(N.x - dir * 1, N.y + 3 * s).lineTo(N.x + dir * 5 * s, N.y + 3 * s).stroke(ink);
      else if (nt === 2) g.moveTo(N.x - dir * 2, N.y - 5 * s).quadraticCurveTo(N.x + dir * 5 * s, N.y, N.x + dir * 4 * s, N.y + 4 * s).stroke(ink);
      else g.moveTo(N.x - 4 * s, N.y).quadraticCurveTo(N.x, N.y + 7 * s, N.x + 4 * s, N.y).stroke(ink);
    }
  }

  // --- accessories (everyday ~54%; novelty hats under 2.5%) ---
  const forced = o.accessory;
  const acc = forced ? -1 : r();
  const hatBase = hy - hr * 0.55;
  const show = (k: string, lo: number, hi: number) => forced === k || (!forced && acc >= lo && acc < hi);
  const nv = 1 - C.noveltyHatRate;
  const gl = { width: INNER + 0.5, color: 0x111827, ...rnd };
  if (!back && show('glasses', 0, 0.2)) { if (profile) { g.circle(E1.x, E1.y, 7.5 * s).stroke(gl).moveTo(E1.x - dir * 7.5 * s, E1.y).lineTo(hx - dir * hr, E1.y - 1 * s).stroke(gl); } else g.circle(E1.x, E1.y, 7.5 * s).stroke(gl).circle(E2.x, E2.y, 7.5 * s).stroke(gl).moveTo(E1.x + 7.5 * s, E1.y).lineTo(E2.x - 7.5 * s, E2.y).stroke(gl); }
  else if (!back && show('shades', 0.2, 0.27)) { if (profile) g.roundRect(E1.x - 7 * s, E1.y - 5 * s, 14 * s, 10 * s, 3).fill(0x111827).stroke(ink); else g.roundRect(E1.x - 8 * s, Math.min(E1.y, E2.y) - 5 * s, E2.x - E1.x + 16 * s, 11 * s, 4).fill(0x111827).stroke(ink); }
  else if (show('cap', 0.27, 0.36)) { g.poly(flat(topPts(1.1, 1.08))).fill(pick(r, [0xdc2626, 0x2563eb, 0x16a34a, 0xf59e0b])).stroke(outer); if (!back) g.roundRect(hx - hr - 4 + off + (profile ? dir * 8 * s : 0), hy - 6 * s, hr + 20 * s, 6 * s, 3).fill(0x1c1917); }
  else if (show('headphones', 0.36, 0.43)) { g.moveTo(hx - hr - 2, hy).arc(hx, hy - 2 * s, hr + 3 * s, Math.PI, 0).stroke({ width: 5, color: 0x111827, ...rnd }); g.circle(hx - hr - 3 * s, hy + 2 * s, 8 * s).fill(0x111827).circle(hx + hr + 3 * s, hy + 2 * s, 8 * s).fill(0x111827); }
  else if (!back && !profile && show('moustache', 0.43, 0.49)) { const a = F(-13, 12), b = F(0, 12), c2 = F(13, 12), t1 = F(-6, 7), t2 = F(6, 7); g.moveTo(a.x, a.y).quadraticCurveTo(t1.x, t1.y, b.x, b.y).quadraticCurveTo(t2.x, t2.y, c2.x, c2.y).stroke({ width: 5, color: hair, ...rnd }); }
  else if (!back && !profile && show('beard', 0.49, 0.54)) { g.moveTo(hx - hr + 3, hy + 6 * s).quadraticCurveTo(hx, hy + hr + 14 * s, hx + hr - 3, hy + 6 * s).closePath().fill(hair).stroke(outer); }
  else if (show('party', nv, nv + C.noveltyHatRate / 3)) { g.poly([hx - 14 * s, hatBase, hx + 14 * s, hatBase, hx, hatBase - 40 * s]).fill(pick(r, [0xec4899, 0x22d3ee, M.yellow])).stroke(outer); g.circle(hx, hatBase - 42 * s, 5 * s).fill(0xffffff).stroke(ink); }
  else if (show('chef', nv + C.noveltyHatRate / 3, nv + (C.noveltyHatRate * 2) / 3)) { g.roundRect(hx - 17 * s, hatBase - 7 * s, 34 * s, 12 * s, 4).fill(0xffffff).stroke(outer); for (const dx of [-12, 0, 12]) g.circle(hx + dx * s, hatBase - 14 * s, 12 * s).fill(0xffffff).stroke(outer); }
  else if (show('pirate', nv + (C.noveltyHatRate * 2) / 3, 1.01)) { g.poly(flat(topPts(1.08))).fill(M.red).stroke(outer); if (!back && !profile) g.circle(E2.x, E2.y, 7 * s).fill(0x111827); }
  else if (forced === 'bowler') { g.ellipse(hx, hatBase + 2 * s, 24 * s, 5 * s).fill(0x1f2937).stroke(outer); g.moveTo(hx - 14 * s, hatBase).arc(hx, hatBase, 14 * s, Math.PI, 0).closePath().fill(0x1f2937).stroke(outer); }
  else if (forced === 'clown') { const n = F(0, 10); g.circle(n.x, n.y, 6 * s).fill(M.red).stroke(ink); for (const dx of [-24, 24]) g.circle(hx + dx * s, hy - 8 * s, 11 * s).fill(0xf97316).stroke(outer); }

  // --- comic action marks beside waving / cheering hands ---
  if (pose === 'wave') actionMark(g, rsx + 36 * s, shoulderY - 34 * s, 'arc', s * 0.9, 1);
  if (pose === 'cheer') { actionMark(g, rsx + 34 * s, shoulderY - 34 * s, 'arc', s * 0.9, 1); actionMark(g, lsx - 34 * s, shoulderY - 34 * s, 'arc', s * 0.9, -1); }
}

/** Palette used for office staff: whites and pastels plus bright accents. */
export const OFFICE_PALETTE = [0xffffff, 0x93c5fd, 0xfca5a5, 0x86efac, 0xfde68a, 0xc4b5fd, 0x1f2937, 0x64748b, 0xf9a8d4, 0xfdba74];
