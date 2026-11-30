import { Graphics } from 'pixi.js';
import { HAIRS, SHIRTS, SKINS, pick, type Rnd } from './common';

/**
 * Flat cartoon characters in the style described in docs/STYLE_GUIDE.md:
 * big round head, dot eyes, mitten hands, thick dark outline, lots of variety.
 * (x, y) is the point where the feet touch the ground; a character is ~124px tall at scale 1.
 */
export type Pose = 'stand' | 'walk' | 'wave' | 'cheer' | 'carry' | 'phone' | 'sit' | 'sleep' | 'cry' | 'point';
export type Outfit = 'shirt' | 'suit' | 'dress' | 'hoodie' | 'hivis' | 'lab' | 'jumper';

export interface CharOpts {
  pose?: Pose;
  outfit?: Outfit;
  /** Shirt colour pool; defaults to the shared palette. */
  palette?: readonly number[];
  lanyard?: boolean;
  /** Mirror horizontally (affects which side the raised arm / walk goes). */
  flip?: boolean;
  /** Item held in the free hand. */
  holding?: 'cup' | 'box' | 'phone' | 'megaphone' | 'cake' | 'paper' | 'none';
  /** Force a head accessory instead of a random one. */
  accessory?: 'party' | 'chef' | 'pirate' | 'bowler' | 'moustache' | 'beard' | 'clown' | 'none';
  /** Superhero cape colour. */
  cape?: number;
}

const WILD_HAIR = [0x22c55e, 0xec4899, 0x38bdf8, 0xa855f7];

const OUT = 0x181818;
/** Monoline weight in world px: ~1.5-2px on screen at fit zoom (world is 4096 wide). */
const LINE = 5;

export const OUTFITS: Outfit[] = ['shirt', 'shirt', 'shirt', 'suit', 'dress', 'hoodie', 'jumper', 'shirt'];
export const POSES: Pose[] = ['stand', 'stand', 'walk', 'walk', 'wave', 'phone', 'cheer', 'carry', 'point'];

function limb(g: Graphics, x1: number, y1: number, x2: number, y2: number, col: number, w: number, hand?: number) {
  g.moveTo(x1, y1).lineTo(x2, y2).stroke({ width: w + LINE * 2, color: OUT, cap: 'round', join: 'round' });
  g.moveTo(x1, y1).lineTo(x2, y2).stroke({ width: w, color: col, cap: 'round' });
  if (hand !== undefined) g.circle(x2, y2, w * 0.62).fill(hand).stroke({ width: LINE - 0.5, color: OUT, join: 'round', cap: 'round' });
}

export function drawChar(g: Graphics, x: number, y: number, r: Rnd, s = 1, o: CharOpts = {}) {
  const pose = o.pose ?? pick(r, POSES);
  const outfit = o.outfit ?? pick(r, OUTFITS);
  const col = pick(r, o.palette ?? SHIRTS);
  const skin = pick(r, SKINS), hair = r() < 0.08 ? pick(r, WILD_HAIR) : pick(r, HAIRS);
  const sit = pose === 'sit' || pose === 'sleep';
  const f = o.flip ? -1 : 1;
  const bob = pose === 'walk' ? (r() - 0.5) * 6 : 0;

  const legTop = y - 26 * s, torsoTop = y - 74 * s, torsoH = (sit ? 40 : 50) * s;
  const hx = x + (pose === 'sleep' ? 8 * s * f : 0), hy = y - (sit ? 82 : 98) * s + bob;
  const hr = 29 * s;
  const shoulderY = torsoTop + 12 * s;
  const trousers = pick(r, [0x334155, 0x1f2937, 0x78350f, 0x1e3a8a, 0x44403c]);

  // --- flat ground shadow ---
  g.ellipse(x + 4 * s, y + 1, 26 * s, 8 * s).fill({ color: 0x000000, alpha: 0.18 });

  // --- legs ---
  if (!sit && outfit !== 'dress') {
    const spread = pose === 'walk' ? 11 * s : 6 * s;
    limb(g, x - 8 * s, legTop, x - spread - 3 * s, y - 4 * s, trousers, 13 * s);
    limb(g, x + 8 * s, legTop, x + spread + 3 * s * f, y - (pose === 'walk' ? 8 : 4) * s, trousers, 13 * s);
    g.ellipse(x - spread - 3 * s, y - 2 * s, 9 * s, 5 * s).fill(0x1c1917);
    g.ellipse(x + spread + 3 * s * f, y - (pose === 'walk' ? 6 : 2) * s, 9 * s, 5 * s).fill(0x1c1917);
  } else if (!sit) { // dress: bare legs
    limb(g, x - 8 * s, legTop + 12 * s, x - 8 * s, y - 4 * s, skin, 10 * s);
    limb(g, x + 8 * s, legTop + 12 * s, x + 8 * s, y - 4 * s, skin, 10 * s);
    g.ellipse(x - 8 * s, y - 2 * s, 8 * s, 4.5 * s).fill(pick(r, [0xdc2626, 0x1c1917, 0xf9a8d4]));
    g.ellipse(x + 8 * s, y - 2 * s, 8 * s, 4.5 * s).fill(pick(r, [0xdc2626, 0x1c1917, 0xf9a8d4]));
  }

  // --- hair behind head ---
  const hairStyle = Math.floor(r() * 8);
  if (hairStyle === 1) g.ellipse(hx, hy + 12 * s, 31 * s, 38 * s).fill(hair).stroke({ width: LINE, color: OUT, join: 'round', cap: 'round' }); // long
  if (hairStyle === 2) g.circle(hx, hy - 4 * s, 38 * s).fill(hair).stroke({ width: LINE, color: OUT, join: 'round', cap: 'round' }); // afro

  // --- hoodie hood ---
  if (outfit === 'hoodie') g.circle(x, torsoTop + 2 * s, 20 * s).fill(col).stroke({ width: LINE, color: OUT, join: 'round', cap: 'round' });

  // --- arms (behind torso for 'down', in front for raised) ---
  const sleeve = outfit === 'lab' ? 0xf8fafc : outfit === 'suit' ? 0x1f2937 : outfit === 'hivis' ? 0xfacc15 : col;
  const lsx = x - 22 * s, rsx = x + 22 * s;
  const armW = 11 * s;
  const arms: Record<string, () => void> = {
    stand: () => { limb(g, lsx, shoulderY, lsx - 5 * s, shoulderY + 34 * s, sleeve, armW, skin); limb(g, rsx, shoulderY, rsx + 5 * s, shoulderY + 34 * s, sleeve, armW, skin); },
    walk: () => { limb(g, lsx, shoulderY, lsx - 8 * s, shoulderY + 30 * s, sleeve, armW, skin); limb(g, rsx, shoulderY, rsx + 10 * s, shoulderY + 28 * s, sleeve, armW, skin); },
    wave: () => { limb(g, lsx, shoulderY, lsx - 5 * s, shoulderY + 34 * s, sleeve, armW, skin); limb(g, rsx, shoulderY, rsx + 20 * s, shoulderY - 30 * s, sleeve, armW, skin); },
    cheer: () => { limb(g, lsx, shoulderY, lsx - 18 * s, shoulderY - 32 * s, sleeve, armW, skin); limb(g, rsx, shoulderY, rsx + 18 * s, shoulderY - 32 * s, sleeve, armW, skin); },
    carry: () => { limb(g, lsx, shoulderY, x - 6 * s, shoulderY + 30 * s, sleeve, armW, skin); limb(g, rsx, shoulderY, x + 6 * s, shoulderY + 30 * s, sleeve, armW, skin); },
    phone: () => { limb(g, lsx, shoulderY, lsx - 5 * s, shoulderY + 34 * s, sleeve, armW, skin); limb(g, rsx, shoulderY, x + 16 * s, hy + 10 * s, sleeve, armW, skin); },
    point: () => { limb(g, lsx, shoulderY, lsx - 5 * s, shoulderY + 34 * s, sleeve, armW, skin); limb(g, rsx, shoulderY, rsx + 34 * s, shoulderY - 8 * s, sleeve, armW, skin); },
    sit: () => { limb(g, lsx, shoulderY, lsx + 6 * s, shoulderY + 34 * s, sleeve, armW, skin); limb(g, rsx, shoulderY, rsx - 6 * s, shoulderY + 34 * s, sleeve, armW, skin); },
    sleep: () => { limb(g, lsx, shoulderY, lsx + 10 * s, shoulderY + 38 * s, sleeve, armW, skin); limb(g, rsx, shoulderY, rsx - 10 * s, shoulderY + 38 * s, sleeve, armW, skin); },
    cry: () => { limb(g, lsx, shoulderY, x - 14 * s, hy + 14 * s, sleeve, armW, skin); limb(g, rsx, shoulderY, x + 14 * s, hy + 14 * s, sleeve, armW, skin); },
  };
  const behind = pose === 'stand' || pose === 'walk' || pose === 'sit' || pose === 'sleep';
  if (behind) arms[pose]();

  if (o.cape !== undefined) g.poly([x - 22 * s, torsoTop + 4 * s, x + 22 * s, torsoTop + 4 * s, x + 40 * s, legTop + 20 * s, x - 40 * s, legTop + 20 * s]).fill(o.cape).stroke({ width: LINE, color: OUT, join: 'round', cap: 'round' });

  // --- torso ---
  if (outfit === 'dress') {
    g.poly([x - 20 * s, torsoTop, x + 20 * s, torsoTop, x + 30 * s, legTop + 16 * s, x - 30 * s, legTop + 16 * s]).fill(col).stroke({ width: LINE, color: OUT, join: 'round', cap: 'round' });
  } else {
    const tc = outfit === 'suit' ? 0x1f2937 : outfit === 'lab' ? 0xf8fafc : outfit === 'hivis' ? 0xfacc15 : col;
    g.roundRect(x - 25 * s, torsoTop, 50 * s, torsoH, 12 * s).fill(tc).stroke({ width: LINE, color: OUT, join: 'round', cap: 'round' });
    if (outfit === 'suit') { g.poly([x - 8 * s, torsoTop, x + 8 * s, torsoTop, x, torsoTop + 18 * s]).fill(0xffffff); g.poly([x - 3 * s, torsoTop + 6 * s, x + 3 * s, torsoTop + 6 * s, x + 4 * s, torsoTop + 30 * s, x, torsoTop + 34 * s, x - 4 * s, torsoTop + 30 * s]).fill(pick(r, [0xdc2626, 0x2563eb, 0xfacc15, 0x16a34a])); }
    if (outfit === 'hivis') { g.rect(x - 25 * s, torsoTop + 14 * s, 50 * s, 7 * s).fill(0xd1d5db); }
    if (outfit === 'jumper') { g.rect(x - 25 * s, torsoTop + 12 * s, 50 * s, 6 * s).fill(0xffffff); g.rect(x - 25 * s, torsoTop + 26 * s, 50 * s, 6 * s).fill(0xffffff); }
  }
  if (o.lanyard) { g.moveTo(x - 7 * s, torsoTop).lineTo(x, torsoTop + 22 * s).lineTo(x + 7 * s, torsoTop).stroke({ width: 2.5, color: 0x2563eb, join: 'round', cap: 'round' }); g.rect(x - 6 * s, torsoTop + 22 * s, 12 * s, 16 * s).fill(0xffffff).stroke({ width: 2, color: OUT, join: 'round', cap: 'round' }); }

  if (!behind) arms[pose]();

  // held items
  const hold = o.holding ?? 'none';
  const hand = pose === 'carry' ? { x, y: shoulderY + 30 * s } : { x: lsx - 5 * s, y: shoulderY + 34 * s };
  if (hold === 'cup') g.roundRect(hand.x - 7 * s, hand.y - 16 * s, 14 * s, 18 * s, 3).fill(0xffffff).stroke({ width: 2.5, color: OUT, join: 'round', cap: 'round' });
  if (hold === 'box') g.rect(hand.x - 22 * s, hand.y - 10 * s, 44 * s, 32 * s).fill(0xd97706).stroke({ width: 3, color: OUT, join: 'round', cap: 'round' });
  if (hold === 'paper') g.rect(hand.x - 10 * s, hand.y - 16 * s, 20 * s, 26 * s).fill(0xffffff).stroke({ width: 2.5, color: OUT, join: 'round', cap: 'round' });
  if (hold === 'cake') { g.roundRect(hand.x - 22 * s, hand.y - 6 * s, 44 * s, 22 * s, 5).fill(0xf9a8d4).stroke({ width: 3, color: OUT, join: 'round', cap: 'round' }); g.rect(hand.x - 2 * s, hand.y - 20 * s, 4 * s, 14 * s).fill(0xfef08a); g.circle(hand.x, hand.y - 24 * s, 4 * s).fill(0xf97316); }
  if (hold === 'megaphone') g.poly([rsxOf(x, s), shoulderY - 20 * s, rsxOf(x, s) + 44 * s, shoulderY - 40 * s, rsxOf(x, s) + 44 * s, shoulderY, rsxOf(x, s), shoulderY - 12 * s]).fill(0xef4444).stroke({ width: 3, color: OUT, join: 'round', cap: 'round' });

  // --- head ---
  g.circle(hx - hr, hy + 2 * s, 7 * s).fill(skin).stroke({ width: LINE - 0.5, color: OUT, join: 'round', cap: 'round' }); // ears
  g.circle(hx + hr, hy + 2 * s, 7 * s).fill(skin).stroke({ width: LINE - 0.5, color: OUT, join: 'round', cap: 'round' });
  g.circle(hx, hy, hr).fill(skin).stroke({ width: LINE, color: OUT, join: 'round', cap: 'round' });
  // hair cap (front)
  if (hairStyle !== 3) {
    if (hairStyle === 6) g.poly([hx - 6 * s, hy - hr + 2, hx, hy - hr - 20 * s, hx + 6 * s, hy - hr + 2]).fill(hair).stroke({ width: LINE, color: OUT, join: 'round', cap: 'round' });
    else if (hairStyle === 5) for (const dx of [-16, 0, 16]) g.circle(hx + dx * s, hy - hr + 4 * s, 11 * s).fill(hair).stroke({ width: LINE - 0.5, color: OUT, join: 'round', cap: 'round' });
    else { g.moveTo(hx - hr, hy - 2 * s).arc(hx, hy - 2 * s, hr, Math.PI, 0).closePath().fill(hair).stroke({ width: LINE, color: OUT, join: 'round', cap: 'round' }); if (hairStyle === 4) g.circle(hx, hy - hr - 6 * s, 10 * s).fill(hair).stroke({ width: LINE, color: OUT, join: 'round', cap: 'round' }); }
  }
  // face
  const ey = hy + 2 * s;
  if (pose === 'sleep') { for (const dx of [-10, 10]) g.moveTo(hx + dx * s - 5 * s, ey).quadraticCurveTo(hx + dx * s, ey + 5 * s, hx + dx * s + 5 * s, ey).stroke({ width: 2.5, color: OUT, join: 'round', cap: 'round' }); }
  else if (r() < 0.55) {
    const lx = (r() - 0.5) * 5 * s, ly = (r() - 0.5) * 4 * s; // pupils look in varied directions
    for (const dx of [-10, 10]) g.circle(hx + dx * s, ey, 7.5 * s).fill(0xffffff).stroke({ width: 2.5, color: OUT, join: 'round', cap: 'round' }).circle(hx + dx * s + lx, ey + ly, 3.4 * s).fill(OUT);
  } else { g.circle(hx - 10 * s, ey, 3.4 * s).fill(OUT).circle(hx + 10 * s, ey, 3.4 * s).fill(OUT); }
  if (pose !== 'sleep') {
    const bt = Math.floor(r() * 5), by = ey - 13 * s;
    const brow = (x0: number, y0: number, x1: number, y1: number) => g.moveTo(x0, y0).lineTo(x1, y1).stroke({ width: 3.5 * s + 1, color: OUT, join: 'round', cap: 'round' });
    if (bt === 1) { brow(hx - 16 * s, by - 2 * s, hx - 5 * s, by + 4 * s); brow(hx + 16 * s, by - 2 * s, hx + 5 * s, by + 4 * s); } // angry
    else if (bt === 2) { brow(hx - 16 * s, by + 4 * s, hx - 5 * s, by - 3 * s); brow(hx + 16 * s, by + 4 * s, hx + 5 * s, by - 3 * s); } // worried
    else if (bt === 3) { brow(hx - 15 * s, by - 3 * s, hx - 5 * s, by - 3 * s); brow(hx + 5 * s, by + 3 * s, hx + 15 * s, by - 6 * s); } // suspicious
  }
  if (pose === 'cry') { g.moveTo(hx - 12 * s, ey + 4 * s).lineTo(hx - 14 * s, ey + 22 * s).moveTo(hx + 12 * s, ey + 4 * s).lineTo(hx + 14 * s, ey + 22 * s).stroke({ width: 3, color: 0x38bdf8, join: 'round', cap: 'round' }); }
  const mouth = Math.floor(r() * 4);
  if (pose === 'cry') g.moveTo(hx - 8 * s, ey + 18 * s).quadraticCurveTo(hx, ey + 10 * s, hx + 8 * s, ey + 18 * s).stroke({ width: 2.5, color: OUT, join: 'round', cap: 'round' });
  else if (pose === 'cheer' || mouth === 0) { g.ellipse(hx, ey + 15 * s, 8 * s, 6 * s).fill(0x7f1d1d).stroke({ width: 2.5, color: OUT, join: 'round', cap: 'round' }); g.ellipse(hx, ey + 18 * s, 4.5 * s, 2.6 * s).fill(0xf9a8d4); }
  else if (mouth === 1) g.moveTo(hx - 8 * s, ey + 13 * s).quadraticCurveTo(hx, ey + 21 * s, hx + 8 * s, ey + 13 * s).stroke({ width: 2.5, color: OUT, join: 'round', cap: 'round' });
  else if (mouth === 2) g.moveTo(hx - 7 * s, ey + 16 * s).lineTo(hx + 7 * s, ey + 16 * s).stroke({ width: 2.5, color: OUT, join: 'round', cap: 'round' });
  else g.moveTo(hx - 7 * s, ey + 16 * s).quadraticCurveTo(hx + 2 * s, ey + 18 * s, hx + 9 * s, ey + 11 * s).stroke({ width: 2.5, color: OUT, join: 'round', cap: 'round' });
  if (r() < 0.45) g.circle(hx - 18 * s, ey + 10 * s, 4 * s).fill({ color: 0xf87171, alpha: 0.5 }).circle(hx + 18 * s, ey + 10 * s, 4 * s).fill({ color: 0xf87171, alpha: 0.5 });
  // accessories
  const forced = o.accessory;
  const acc = forced ? -1 : r();
  const hatBase = hy - hr * 0.55;
  const showAcc = (k: string, lo: number, hi: number) => forced === k || (!forced && acc >= lo && acc < hi);
  if (showAcc('glasses', 0, 0.2)) { g.circle(hx - 10 * s, ey, 8.5 * s).stroke({ width: 3, color: 0x111827, join: 'round', cap: 'round' }).circle(hx + 10 * s, ey, 8.5 * s).stroke({ width: 3, color: 0x111827, join: 'round', cap: 'round' }).moveTo(hx - 2 * s, ey).lineTo(hx + 2 * s, ey).stroke({ width: 3, color: 0x111827, join: 'round', cap: 'round' }); }
  else if (showAcc('shades', 0.2, 0.28)) { g.roundRect(hx - 17 * s, ey - 5 * s, 34 * s, 11 * s, 4).fill(0x111827).stroke({ width: 2.5, color: OUT, join: 'round', cap: 'round' }); }
  else if (showAcc('cap', 0.28, 0.37)) { g.moveTo(hx - hr + 2, hy - 4 * s).arc(hx, hy - 4 * s, hr + 3 * s, Math.PI, 0).closePath().fill(pick(r, [0xdc2626, 0x2563eb, 0x16a34a, 0xf59e0b])).stroke({ width: LINE, color: OUT, join: 'round', cap: 'round' }); g.roundRect(hx - hr - 8, hy - 8 * s, hr + 22 * s, 7 * s, 3).fill(0x1c1917); }
  else if (showAcc('headphones', 0.37, 0.44)) { g.moveTo(hx - hr - 2, hy).arc(hx, hy - 2 * s, hr + 3 * s, Math.PI, 0).stroke({ width: 6, color: 0x111827, join: 'round', cap: 'round' }); g.circle(hx - hr - 4 * s, hy + 2 * s, 9 * s).fill(0x111827).circle(hx + hr + 4 * s, hy + 2 * s, 9 * s).fill(0x111827); }
  else if (showAcc('party', 0.44, 0.5)) { g.poly([hx - 16 * s, hatBase, hx + 16 * s, hatBase, hx, hatBase - 46 * s]).fill(pick(r, [0xec4899, 0x22d3ee, 0xfacc15])).stroke({ width: LINE, color: OUT, join: 'round', cap: 'round' }); g.circle(hx, hatBase - 48 * s, 6 * s).fill(0xffffff).stroke({ width: 2.5, color: OUT }); }
  else if (showAcc('chef', 0.5, 0.52)) { g.roundRect(hx - 20 * s, hatBase - 8 * s, 40 * s, 14 * s, 4).fill(0xffffff).stroke({ width: LINE, color: OUT, join: 'round', cap: 'round' }); for (const dx of [-14, 0, 14]) g.circle(hx + dx * s, hatBase - 16 * s, 14 * s).fill(0xffffff).stroke({ width: LINE, color: OUT, join: 'round', cap: 'round' }); }
  else if (showAcc('pirate', 0.52, 0.58)) { g.moveTo(hx - hr, hy - 6 * s).arc(hx, hy - 6 * s, hr + 2 * s, Math.PI, 0).closePath().fill(0xdc2626).stroke({ width: LINE, color: OUT, join: 'round', cap: 'round' }); g.circle(hx + 10 * s, ey, 8 * s).fill(0x111827); }
  else if (showAcc('bowler', 0.59, 0.64)) { g.ellipse(hx, hatBase + 2 * s, 28 * s, 6 * s).fill(0x1f2937).stroke({ width: LINE, color: OUT, join: 'round', cap: 'round' }); g.moveTo(hx - 17 * s, hatBase).arc(hx, hatBase, 17 * s, Math.PI, 0).closePath().fill(0x1f2937).stroke({ width: LINE, color: OUT, join: 'round', cap: 'round' }); }
  else if (showAcc('moustache', 0.64, 0.7)) { g.moveTo(hx - 15 * s, ey + 12 * s).quadraticCurveTo(hx - 6 * s, ey + 6 * s, hx, ey + 12 * s).quadraticCurveTo(hx + 6 * s, ey + 6 * s, hx + 15 * s, ey + 12 * s).stroke({ width: 7, color: hair, join: 'round', cap: 'round' }); }
  else if (showAcc('beard', 0.7, 0.74)) { g.moveTo(hx - hr + 3, hy + 6 * s).quadraticCurveTo(hx, hy + hr + 20 * s, hx + hr - 3, hy + 6 * s).closePath().fill(hair).stroke({ width: LINE, color: OUT, join: 'round', cap: 'round' }); }
  else if (showAcc('clown', 0.74, 0.78)) { g.circle(hx, ey + 8 * s, 7 * s).fill(0xef4444).stroke({ width: 2.5, color: OUT }); for (const dx of [-26, 26]) g.circle(hx + dx * s, hy - 8 * s, 13 * s).fill(0xf97316).stroke({ width: LINE, color: OUT, join: 'round', cap: 'round' }); }
}

function rsxOf(x: number, s: number) { return x + 22 * s; }

/** A tiny character-heap of "types" per theme palette. */
export const OFFICE_PALETTE = [0xffffff, 0x93c5fd, 0xfca5a5, 0x86efac, 0xfde68a, 0xc4b5fd, 0x1f2937, 0x64748b, 0xf9a8d4, 0xfdba74];
