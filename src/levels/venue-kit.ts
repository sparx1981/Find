import { Graphics } from 'pixi.js';
import type { Archetype, CharacterExpression, PoseKind } from '../engine/characters/director';
import { P, depth, isoFloor, shade, wallQuad } from '../engine/iso';
import { ellipseFootprint, rectangleFootprint, structureSections } from '../engine/spatial';
import { box, drum, fine, glass, gold, ink, ivory, line, navy, plane, red } from './iso-fittings';
import { object } from './moving-props';
import { setActor, supportedHunt } from './scene-details';
import { seatGuest } from './seating';
import { wallLabel } from './signs';
import type { PaintCtx, Pt, Rect } from './schema';

/** Furniture, walls and staging shared by the cutaway venues. */
export const oak = 0xb9855a, walnut = 0x7b5743, steel = 0xb3c0c4, slate = 0x43505a;
export const pink = 0xe58aa4, mint = 0x8cc3ae, butter = 0xf2d27c, tomato = 0xd9553f, sky = 0x8bbfd8, leaf = 0x5f9a63;
const moods: readonly CharacterExpression[] = ['annoyed', 'stressed', 'detached', 'amused', 'focused', 'neutral', 'surprised'];

export type Axis = 'A' | 'B';
type WallPattern = 'brick' | 'tile' | 'panel' | 'stripe';

const onWall = (axis: Axis, at: number) => (a: number, z: number, out = 0) =>
  axis === 'A' ? P(a, at + out, z) : P(at + out, a, z);

/** A full-height back wall that sorts with the people in front of and behind it. */
/** Walls already built in each scene, so pictures can clear every wall section they cross. */
const builtWalls = new WeakMap<object, { axis: Axis; at: number; from: number; to: number }[]>();

export function venueWall(ctx: PaintCtx, axis: Axis, at: number, from: number, to: number, h: number,
  face: number, trim: number, pattern: WallPattern = 'brick', z = 0) {
  const rect = axis === 'A' ? { u0: from, v0: at - 10, u1: to, v1: at } : { u0: at - 10, v0: from, u1: at, v1: to };
  const p = onWall(axis, at);
  builtWalls.set(ctx, [...builtWalls.get(ctx) ?? [], { axis, at, from, to }]);
  ctx.structure(rect, axis === 'A' ? 'u' : 'v', (g, s) => {
    wallQuad(g, axis, at, s.from, s.to, z, z + h, face, 1, false);
    if (pattern === 'stripe') {
      for (let a = Math.ceil(s.from / 24) * 24; a < s.to; a += 24)
        wallQuad(g, axis, at + .2, a, Math.min(a + 12, s.to), z, z + h, shade(face, .92), 1, false);
    } else if (pattern === 'panel') {
      for (let a = Math.ceil(s.from / 40) * 40; a < s.to; a += 40) line(g, p(a, z + 4, .3), p(a, z + h * .42, .3), shade(trim, .72));
    } else {
      const course = pattern === 'brick' ? 15 : 24, run = pattern === 'brick' ? 38 : 24;
      for (let row = 1; row * course < h; row++) {
        const y = z + row * course;
        line(g, p(s.from, y, .3), p(s.to, y, .3), shade(face, .86), 1);
        const shift = pattern === 'brick' && row % 2 ? run / 2 : 0;
        for (let a = Math.ceil((s.from - shift) / run) * run + shift; a < s.to; a += run)
          if (a > s.from) line(g, p(a, y - course, .3), p(a, y, .3), shade(face, .86), 1);
      }
    }
    wallQuad(g, axis, at + .5, s.from, s.to, z, z + (pattern === 'panel' ? h * .42 : 13), trim, pattern === 'panel' ? .55 : 1, false);
    // Solid cut edge
    const cap = axis === 'A'
      ? [{ u: s.from, v: at - 10 }, { u: s.to, v: at - 10 }, { u: s.to, v: at }, { u: s.from, v: at }]
      : [{ u: at - 10, v: s.from }, { u: at, v: s.from }, { u: at, v: s.to }, { u: at - 10, v: s.to }];
    plane(g, cap.map(q => ({ ...q, z: z + h })), shade(trim, 1.15), false);
    line(g, p(s.from, z + h), p(s.to, z + h), undefined, 2.2);
    line(g, p(s.from, z + 13, .6), p(s.to, z + 13, .6));
    line(g, p(s.from, z, .6), p(s.to, z, .6), undefined, 2.2);
    if (s.index === 0) line(g, p(s.from, z), p(s.from, z + h), undefined, 2.2);
    if (s.index === s.count - 1) {
      line(g, p(s.to, z), p(s.to, z + h), undefined, 2.2);
      const end = axis === 'A'
        ? [{ u: s.to, v: at - 10, z }, { u: s.to, v: at, z }, { u: s.to, v: at, z: z + h }, { u: s.to, v: at - 10, z: z + h }]
        : [{ u: at - 10, v: s.to, z }, { u: at, v: s.to, z }, { u: at, v: s.to, z: z + h }, { u: at - 10, v: s.to, z: z + h }];
      plane(g, end, shade(face, .8));
    }
  });
}

/** Low cut-away wall so the room behind stays visible. */
export function lowWall(ctx: PaintCtx, axis: 'u' | 'v', at: number, from: number, to: number, h: number, color: number, planted = false) {
  const rect = axis === 'u' ? { u0: from, v0: at, u1: to, v1: at + 16 } : { u0: at, v0: from, u1: at + 16, v1: to };
  ctx.structure(rect, axis, (g, s) => {
    const [u, v, w, d] = axis === 'u' ? [s.from, at, s.to - s.from, 16] : [at, s.from, 16, s.to - s.from];
    const face = axis === 'u' ? 'A' : 'B', edge = at + 16;
    plane(g, [{ u, v, z: h }, { u: u + w, v, z: h }, { u: u + w, v: v + d, z: h }, { u, v: v + d, z: h }], shade(color, 1.16), false);
    wallQuad(g, face, edge, s.from, s.to, 0, h, color, 1, false);
    wallQuad(g, face, edge + .2, s.from + 6, s.to - 6, 7, h - 9, shade(color, .88), 1, false);
    const p = onWall(face, edge);
    line(g, p(s.from, h), p(s.to, h), undefined, 2.2);
    line(g, p(s.from, 0), p(s.to, 0), undefined, 2.2);
    const back = onWall(face, at);
    line(g, back(s.from, h), back(s.to, h));
    if (s.index === s.count - 1) {
      if (axis === 'u') wallQuad(g, 'B', s.to, at, edge, 0, h, shade(color, .8));
      else wallQuad(g, 'A', s.to, at, edge, 0, h, shade(color, .8));
    }
    if (planted) for (let a = s.from + 9; a < s.to - 4; a += 15) {
      const q = axis === 'u' ? P(a, at + 8, h) : P(at + 8, a, h);
      const tint = [leaf, 0x7bb06f, 0x4f8757][Math.floor(a / 15) % 3];
      g.ellipse(q.x, q.y - 6, 10, 9).fill(tint).stroke(fine);
      if (Math.floor(a / 15) % 2) g.circle(q.x + 2, q.y - 10, 3).fill([pink, butter, ivory][Math.floor(a / 30) % 3]).stroke({ ...fine, width: .8 });
    }
  });
}

/** Lettering board fixed to a wall and sorted with it. */
export function plaque(ctx: PaintCtx, text: string, axis: Axis, at: number, from: number, to: number, z: number,
  plate: number, color = ivory, h = 34) {
  ctx.mounted(to + at + 14, parent => {
    const g = parent.addChild(new Graphics());
    wallQuad(g, axis, at + .7, from, to, z - h / 2, z + h / 2, plate);
    wallQuad(g, axis, at + .8, from + 4, to - 4, z - h / 2 + 3, z + h / 2 - 3, shade(plate, 1.1), 1, false);
    wallLabel(parent, text, axis, at + 1, from + 4, to - 4, z, h * .66, color);
  });
}

export type Decoration = 'window' | 'poster' | 'mirror' | 'menu' | 'clock' | 'shelf' | 'frame' | 'door' | 'exit' | 'heart' | 'board';
/** Something on nearly every stretch of wall, sorted just in front of it. */
export function hang(ctx: PaintCtx, axis: Axis, at: number, start: number, width: number, z: number, h: number,
  kind: Decoration, color: number, second = ivory) {
  const mid = start + width / 2, p = onWall(axis, at + 1);
  let order = depth(mid, at) + 50;
  // Anything hung above head height sits over the last wall section behind it.
  if (z >= 80) for (const wall of builtWalls.get(ctx) ?? []) if (wall.axis === axis && wall.at === at)
    for (const section of structureSections({ u0: wall.from, v0: at - 10, u1: wall.to, v1: at }, 'u'))
      if (section.from < start + width && section.to > start) order = Math.max(order, section.depth + 1);
  const quad = (g: Graphics, a: number, b: number, z0: number, z1: number, fill: number, outlined = true) =>
    wallQuad(g, axis, at + 1, start + a, start + b, z + z0, z + z1, fill, 1, outlined);
  ctx.prop(order, g => {
    const centre = p(mid, z + h / 2);
    switch (kind) {
      case 'window': {
        quad(g, 0, width, 0, h, second);
        quad(g, 5, width - 5, 5, h - 5, glass);
        const bars = Math.max(1, Math.round(width / 48));
        for (let i = 1; i < bars; i++) line(g, p(start + width * i / bars, z + 5), p(start + width * i / bars, z + h - 5), second, 4);
        line(g, p(start + 5, z + h * .62), p(start + width - 5, z + h * .62), second, 4);
        for (let i = 0; i < bars; i++) line(g, p(start + width * (i + .25) / bars, z + h * .15), p(start + width * (i + .7) / bars, z + h * .52), 0xe4f1ec, 2);
        quad(g, -4, width + 4, -7, 0, shade(second, .85));
        break;
      }
      case 'door': {
        quad(g, 0, width, 0, h, second);
        quad(g, 6, width - 6, 0, h - 6, color);
        quad(g, 14, width - 14, h * .54, h - 16, shade(color, 1.18));
        quad(g, 14, width - 14, 10, h * .46, shade(color, .87));
        const knob = p(start + width - 13, z + h * .47);
        g.circle(knob.x, knob.y, 3.6).fill(gold).stroke(fine);
        break;
      }
      case 'mirror':
        quad(g, 0, width, 0, h, color);
        quad(g, 5, width - 5, 5, h - 5, 0xc3dcdc);
        line(g, p(start + 11, z + h * .2), p(start + width * .5, z + h - 12), ivory, 2.4);
        line(g, p(start + 22, z + h * .2), p(start + width * .68, z + h - 14), ivory, 1.4);
        break;
      case 'menu':
      case 'board':
        quad(g, 0, width, 0, h, kind === 'menu' ? walnut : steel);
        quad(g, 4, width - 4, 4, h - 4, kind === 'menu' ? 0x34423f : ivory);
        for (let i = 0; i < Math.floor((h - 16) / 9); i++) {
          const inset = i === 0 ? width * .28 : 10;
          line(g, p(start + inset, z + h - 12 - i * 9), p(start + width * (i ? .5 + (i * 37 % 20) / 100 : .72), z + h - 12 - i * 9),
            kind === 'menu' ? (i ? ivory : gold) : (i ? slate : red), i ? 1.4 : 2.6);
          if (i) line(g, p(start + width - 21, z + h - 12 - i * 9), p(start + width - 10, z + h - 12 - i * 9), kind === 'menu' ? gold : slate, 1.6);
        }
        break;
      case 'clock':
        g.ellipse(centre.x, centre.y, h * .42, h * .5).fill(ivory).stroke(ink);
        line(g, centre, { x: centre.x + h * .16, y: centre.y - h * .17 }, navy, 2.4);
        line(g, centre, { x: centre.x - h * .05, y: centre.y - h * .36 }, navy, 1.8);
        break;
      case 'shelf':
        for (const [tier, base] of [[0, 0], [1, h / 2]] as const) {
          quad(g, 0, width, base, base + 5, oak);
          for (let i = 0, a = 5; a < width - 9; i++, a += 13) {
            const tall = 13 + (i * 7 + tier * 5) % 15;
            quad(g, a, a + 9, base + 5, base + 5 + tall, [color, second, leaf, tomato, butter][(i + tier) % 5]);
            quad(g, a + 2, a + 7, base + 9, base + 14, ivory, false);
          }
        }
        break;
      case 'exit':
        quad(g, 0, width, 0, h, 0x3f9465);
        line(g, p(start + 8, z + h / 2), p(start + width - 10, z + h / 2), ivory, 3);
        line(g, p(start + width - 18, z + h - 6), p(start + width - 8, z + h / 2), ivory, 3);
        line(g, p(start + width - 18, z + 6), p(start + width - 8, z + h / 2), ivory, 3);
        break;
      case 'heart':
        g.moveTo(centre.x, centre.y + h * .4).bezierCurveTo(centre.x - h * .9, centre.y - h * .1, centre.x - h * .4, centre.y - h * .75, centre.x, centre.y - h * .2)
          .bezierCurveTo(centre.x + h * .4, centre.y - h * .75, centre.x + h * .9, centre.y - h * .1, centre.x, centre.y + h * .4).fill(color).stroke(ink);
        break;
      default: {
        quad(g, 0, width, 0, h, kind === 'frame' ? walnut : second);
        quad(g, 4, width - 4, 4, h - 4, kind === 'frame' ? second : color);
        quad(g, 4, width - 4, 4, h * .36, shade(color, .74), false);
        g.ellipse(centre.x, centre.y - h * .06, width * .19, h * .2).fill(kind === 'frame' ? color : second).stroke(fine);
        for (const row of [.14, .23]) line(g, p(start + 11, z + h * row), p(start + width - 13, z + h * row), ivory, 2);
      }
    }
  });
}

export function stool(g: Graphics, u: number, v: number, color: number, h = 36, z = 0) {
  drum(g, u, v, 11, 4, slate, z);
  drum(g, u, v, 3, h - 7, steel, z + 4);
  drum(g, u, v, 15, 6, color, z + h - 5);
}

type Laid = 'brunch' | 'drinks' | 'laptops' | 'cards' | 'paper' | 'none';
/** Crockery, food or paperwork for one place on a tabletop. */
export function setting(g: Graphics, u: number, v: number, z: number, kind: Laid, seed: number) {
  if (kind === 'none') return;
  const p = P(u, v, z);
  if (kind === 'laptops') {
    box(g, u - 12, v - 9, 24, 17, 2, steel, z);
    wallQuad(g, 'A', v - 9, u - 12, u + 12, z + 2, z + 19, slate);
    wallQuad(g, 'A', v - 8.7, u - 10, u + 10, z + 4, z + 17, [sky, mint, pink][seed % 3], 1, false);
    drum(g, u + 20, v + 5, 4.5, 7, ivory, z);
  } else if (kind === 'cards' || kind === 'paper') {
    for (let i = 0; i < 3; i++) plane(g, [{ u: u - 11 + i * 5, v: v - 8 + i * 4, z: z + i }, { u: u + 7 + i * 5, v: v - 8 + i * 4, z: z + i },
      { u: u + 7 + i * 5, v: v + 6 + i * 4, z: z + i }, { u: u - 11 + i * 5, v: v + 6 + i * 4, z: z + i }], i === 2 ? ivory : [pink, butter, sky][(seed + i) % 3]);
    line(g, P(u + 3, v + 4, z + 2.5), P(u + 13, v + 4, z + 2.5), slate);
  } else if (kind === 'drinks') {
    for (let i = 0; i < 3; i++) {
      const q = P(u - 9 + i * 10, v + (i % 2) * 9 - 4, z), tint = [butter, pink, tomato][(seed + i) % 3];
      g.poly([q.x - 5, q.y - 17, q.x + 5, q.y - 17, q.x + 2, q.y - 6, q.x - 2, q.y - 6]).fill(tint).stroke(fine);
      line(g, { x: q.x, y: q.y - 6 }, q, undefined, 1.6);
      g.ellipse(q.x, q.y, 4, 1.8).fill(ivory).stroke({ ...fine, width: .8 });
    }
  } else {
    g.ellipse(p.x, p.y, 14, 7.5).fill(ivory).stroke(fine);
    if (seed % 3 === 0) { // avocado toast
      g.ellipse(p.x - 1, p.y - 2, 8, 4).fill(0xb98a57).stroke({ ...fine, width: .8 });
      g.ellipse(p.x, p.y - 4, 6, 2.8).fill(0x9cbf55);
    } else if (seed % 3 === 1) { // two poached eggs
      for (const x of [-5, 5]) {
        g.ellipse(p.x + x, p.y - 2, 5.6, 3.8).fill(0xfffdf2).stroke({ ...fine, width: .8 });
        g.circle(p.x + x, p.y - 3, 2.1).fill(0xf0a52b);
      }
    } else { // pancakes
      for (let i = 0; i < 3; i++) g.ellipse(p.x, p.y - 2 - i * 3, 8, 4).fill([0xc98d4a, 0xdba75d][i % 2]).stroke({ ...fine, width: .8 });
      g.circle(p.x, p.y - 11, 2.4).fill(tomato);
    }
    drum(g, u + 15, v - 9, 5, 8, seed % 2 ? ivory : sky, z);
    line(g, P(u - 14, v + 9, z + .4), P(u - 3, v + 14, z + .4), steel, 2);
  }
}

/** A small table with facing guests, dressed with its own order. */
export function roundTable(ctx: PaintCtx, u: number, v: number, o: { top?: number; seat?: number; laid?: Laid; guests?: 0 | 1 | 2; seed?: number; umbrella?: number } = {}) {
  const { top = oak, seat = tomato, laid = 'brunch', guests = 2, seed = Math.round(u + v) } = o;
  ctx.fixture(ellipseFootprint(u, v, 35, 33), g => {
    drum(g, u, v, 15, 5, slate);
    drum(g, u, v, 5, 36, slate, 5);
    drum(g, u, v, 36, 6, top, 41);
    setting(g, u - 13, v + 6, 47, laid, seed);
    setting(g, u + 15, v - 12, 47, laid, seed + 1);
    if (laid === 'brunch') {
      drum(g, u - 4, v - 17, 4, 13, tomato, 47);
      drum(g, u + 5, v + 20, 4, 9, seed % 2 ? butter : mint, 47);
    }
  });
  if (o.umbrella !== undefined) {
    const color = o.umbrella;
    ctx.prop(depth(u, v) + 55, g => {
      line(g, P(u, v, 47), P(u, v, 164), walnut, 5);
      const tip = P(u, v, 176), rim = Array.from({ length: 9 }, (_, i) => {
        const a = -Math.PI / 4 + i * Math.PI / 4;
        return P(u + Math.cos(a) * 67, v + Math.sin(a) * 67, 139);
      });
      for (const i of [3, 4, 5, 6, 2, 7, 1, 0]) g.poly([tip.x, tip.y, rim[i].x, rim[i].y, rim[i + 1].x, rim[i + 1].y]).fill(i % 2 ? color : ivory).stroke(fine);
      for (const i of [7, 0, 1, 2]) {
        const a = rim[i], b = rim[i + 1];
        g.moveTo(a.x, a.y).quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + 17, b.x, b.y).closePath().fill(shade(i % 2 ? color : ivory, .9)).stroke(fine);
      }
    });
  }
  for (const [side, a, b] of [[0, u - 58, v + 8], [1, u + 58, v - 8]] as const) {
    ctx.fixture(ellipseFootprint(a, b, 15, 15), g => stool(g, a, b, seat, 38));
    if (guests > side) seatGuest(ctx, a, b, 40, side ? 'left' : 'right', depth(a, b) + 14);
  }
}

/** Long shared table with benches. `axis` is the direction in which it runs. */
export function longTable(ctx: PaintCtx, u: number, v: number, length: number, axis: 'u' | 'v',
  o: { top?: number; bench?: number; laid?: Laid | readonly Laid[]; fill?: number; cloth?: boolean } = {}) {
  const { top = oak, bench = walnut, laid = 'brunch', fill = .8 } = o;
  const width = 74, along = axis === 'u';
  const rect = along ? { u0: u, v0: v, u1: u + length, v1: v + width } : { u0: u, v0: v, u1: u + width, v1: v + length };
  const start = along ? u : v;
  ctx.structure(rect, axis, (g, s) => {
    const [a, b, w, d] = along ? [s.from, v, s.to - s.from, width] : [u, s.from, width, s.to - s.from];
    const face = along ? 'A' : 'B', near = (along ? v : u) + width;
    if (s.index % 3 === 0 || s.index === s.count - 1)
      for (const edge of [6, width - 14]) box(g, along ? a + 4 : u + edge, along ? v + edge : b + 4, 8, 8, 42, shade(top, .7));
    plane(g, [{ u: a, v: b, z: 48 }, { u: a + w, v: b, z: 48 }, { u: a + w, v: b + d, z: 48 }, { u: a, v: b + d, z: 48 }], shade(top, 1.12), false);
    wallQuad(g, face, near, s.from, s.to, o.cloth ? 12 : 40, 48, shade(top, .9), 1, false);
    const p = onWall(face, near);
    line(g, p(s.from, 48), p(s.to, 48), undefined, 2.2);
    line(g, p(s.from, o.cloth ? 12 : 40), p(s.to, o.cloth ? 12 : 40), undefined, 2);
    const q = onWall(face, along ? v : u);
    line(g, q(s.from, 48), q(s.to, 48), undefined, 2.2);
    if (s.index === 0 && along) line(g, P(u, v, 48), P(u, v + width, 48), undefined, 2.2);
    if (s.index === 0 && !along) line(g, P(u, v, 48), P(u + width, v, 48), undefined, 2.2);
    if (s.index === s.count - 1) wallQuad(g, along ? 'B' : 'A', start + length, along ? v : u, (along ? v : u) + width, o.cloth ? 12 : 40, 48, shade(top, .8));
    const mid = (s.from + s.to) / 2, kind = typeof laid === 'string' ? laid : laid[s.index % laid.length];
    for (const edge of [19, width - 20]) setting(g, along ? mid : u + edge, along ? v + edge : mid, 48, kind, s.index * 2 + (edge > 30 ? 1 : 0));
    if (s.index % 4 === 2 && kind === 'brunch') drum(g, along ? mid : u + 37, along ? v + 37 : mid, 6, 22, leaf, 48);
  });
  for (const side of [-39, width + 15]) {
    const r = along ? { u0: u, v0: v + side, u1: u + length, v1: v + side + 24 } : { u0: u + side, v0: v, u1: u + side + 24, v1: v + length };
    ctx.structure(r, axis, (g, s) => {
      if (along) box(g, s.from, r.v0, s.to - s.from, 24, 6, bench, 30);
      else box(g, r.u0, s.from, 24, s.to - s.from, 6, bench, 30);
      if (s.index % 3 === 0) box(g, along ? s.from + 4 : r.u0 + 8, along ? r.v0 + 8 : s.from + 4, 7, 7, 30, slate);
    });
    for (let a = start + 34; a < start + length - 20; a += 62) {
      if (ctx.r() > fill) continue;
      const x = along ? a : r.u0 + 12, y = along ? r.v0 + 12 : a;
      seatGuest(ctx, x, y, 38, along ? (side < 0 ? 'left' : 'right') : (side < 0 ? 'right' : 'left'), depth(x, y) + 13);
    }
  }
}

export type CounterItem = (g: Graphics, u: number, v: number, z: number, index: number) => void;
/** Serving counter with a panelled front and props repeated along its top. */
export function serviceCounter(ctx: PaintCtx, u: number, v: number, length: number, axis: 'u' | 'v', color: number, top: number,
  item: CounterItem, h = 62, width = 68) {
  const along = axis === 'u';
  const rect: Rect = along ? { u0: u, v0: v, u1: u + length, v1: v + width } : { u0: u, v0: v, u1: u + width, v1: v + length };
  ctx.structure(rect, axis, (g, s) => {
    const face = along ? 'A' : 'B', near = (along ? v : u) + width;
    const [a, b, w, d] = along ? [s.from, v, s.to - s.from, width] : [u, s.from, width, s.to - s.from];
    wallQuad(g, face, near, s.from, s.to, 0, h, color, 1, false);
    wallQuad(g, face, near + .3, s.from + 5, s.to - 5, 9, h - 11, shade(color, .86));
    wallQuad(g, face, near + .4, s.from + 10, s.to - 10, 15, h - 17, shade(color, 1.1), 1, false);
    plane(g, [{ u: a, v: b, z: h }, { u: a + w, v: b, z: h }, { u: a + w, v: b + d, z: h }, { u: a, v: b + d, z: h }], top, false);
    wallQuad(g, face, near + 1, s.from, s.to, h - 6, h, shade(top, .86), 1, false);
    const p = onWall(face, near + 1), q = onWall(face, along ? v : u);
    for (const z of [0, h - 6, h]) line(g, p(s.from, z), p(s.to, z), undefined, z === h - 6 ? 1.25 : 2.2);
    line(g, q(s.from, h), q(s.to, h), undefined, 2.2);
    if (s.index === 0) line(g, P(u, v, h), along ? P(u, v + width, h) : P(u + width, v, h), undefined, 2.2);
    if (s.index === s.count - 1) wallQuad(g, along ? 'B' : 'A', (along ? u : v) + length, along ? v : u, near, 0, h, shade(color, .78));
    const mid = (s.from + s.to) / 2;
    item(g, along ? mid : u + width / 2, along ? v + width / 2 : mid, h, s.index);
  });
}

export function espressoMachine(g: Graphics, u: number, v: number, z: number) {
  box(g, u - 20, v - 24, 42, 30, 33, tomato, z);
  wallQuad(g, 'A', v + 6.3, u - 16, u + 18, z + 6, z + 20, slate);
  for (const a of [-8, 8]) { drum(g, u + a, v + 11, 4, 6, ivory, z); line(g, P(u + a, v + 9, z + 18), P(u + a, v + 9, z + 9), steel, 3); }
  for (const a of [-12, 0, 12]) drum(g, u + a, v - 9, 5, 6, ivory, z + 33);
}

export function cakeStand(g: Graphics, u: number, v: number, z: number, seed: number) {
  drum(g, u, v, 3, 11, steel, z);
  drum(g, u, v, 17, 2, ivory, z + 11);
  if (seed % 2) { drum(g, u, v, 12, 12, [pink, 0x7a4c36, butter][seed % 3], z + 13); drum(g, u, v, 3, 3, tomato, z + 25); }
  else for (const [a, b] of [[-7, -5], [6, -6], [0, 6]]) drum(g, u + a, v + b, 5.5, 7, 0xc98c4d, z + 13);
}

export function tillPoint(g: Graphics, u: number, v: number, z: number) {
  box(g, u - 13, v - 12, 26, 22, 9, slate, z);
  wallQuad(g, 'A', v - 2, u - 11, u + 12, z + 9, z + 29, navy);
  wallQuad(g, 'A', v - 1.7, u - 8, u + 9, z + 12, z + 26, sky, 1, false);
}

/** A leafy pot with sorted floor contact. */
export function pottedPlant(ctx: PaintCtx, u: number, v: number, s = 1, pot = 0xc77450) {
  ctx.fixture(ellipseFootprint(u, v, 18 * s, 18 * s), g => {
    drum(g, u, v, 18 * s, 25 * s, pot, 0);
    drum(g, u, v, 15 * s, 2, 0x5a4638, 25 * s);
    const p = P(u, v, 27 * s);
    for (const [i, [x, y]] of [[-30, -38], [30, -36], [-20, -62], [21, -60], [0, -74], [-36, -18], [37, -15], [4, -48]].entries()) {
      const tipX = p.x + x * s, tipY = p.y + y * s;
      g.moveTo(p.x, p.y).quadraticCurveTo(p.x + x * s * .1 - 12 * s, p.y + y * s * .7, tipX, tipY)
        .quadraticCurveTo(p.x + x * s * .8 + 8 * s, p.y + y * s * .3, p.x, p.y).fill([leaf, 0x78b072, 0x4c8456][i % 3]).stroke(fine);
      line(g, p, { x: p.x + x * s * .8, y: p.y + y * s * .8 }, 0x3f6f4a, 1);
    }
  });
}

export function bicycle(ctx: PaintCtx, u: number, v: number, color: number, basket = true) {
  object(ctx, u, v - 6, 86, 12, g => {
    const hub = (a: number) => P(u + a, v, 19);
    const [back, front] = [hub(17), hub(70)];
    for (const w of [back, front]) {
      g.ellipse(w.x, w.y, 16, 19).stroke({ ...ink, width: 4.4 });
      g.ellipse(w.x, w.y, 13, 16).stroke({ ...fine, color: steel });
      for (const t of [0, .8, 1.6, 2.4]) line(g, { x: w.x - Math.cos(t) * 13, y: w.y - Math.sin(t) * 16 }, { x: w.x + Math.cos(t) * 13, y: w.y + Math.sin(t) * 16 }, steel, .8);
    }
    const crank = P(u + 41, v, 17), saddle = P(u + 31, v, 51), bars = P(u + 65, v, 57);
    for (const [a, b] of [[back, crank], [crank, saddle], [back, P(u + 32, v, 45)], [P(u + 32, v, 45), P(u + 64, v, 46)], [crank, P(u + 64, v, 46)], [front, bars]] as const) {
      line(g, a, b, undefined, 5.6); line(g, a, b, color, 3.2);
    }
    g.ellipse(saddle.x, saddle.y, 8, 3.5).fill(walnut).stroke(fine);
    line(g, { x: bars.x - 8, y: bars.y - 4 }, { x: bars.x + 8, y: bars.y + 3 }, undefined, 3.6);
    if (basket) { const b = P(u + 76, v, 42); g.poly([b.x - 9, b.y - 11, b.x + 10, b.y - 7, b.x + 7, b.y + 8, b.x - 6, b.y + 4]).fill(0xc99a5f).stroke(fine); }
  });
}

export function pram(ctx: PaintCtx, u: number, v: number, color: number) {
  object(ctx, u, v, 56, 32, g => {
    for (const [a, b] of [[8, 4], [46, 4], [8, 29], [46, 29]]) {
      const w = P(u + a, v + b, 9);
      g.ellipse(w.x, w.y, 7.5, 9).fill(slate).stroke(fine).circle(w.x, w.y, 3).fill(steel);
    }
    line(g, P(u + 8, v + 16, 10), P(u + 45, v + 16, 32), steel, 3);
    line(g, P(u + 46, v + 16, 10), P(u + 9, v + 16, 32), steel, 3);
    box(g, u + 6, v + 3, 42, 26, 17, color, 27);
    const hood = P(u + 16, v + 16, 44);
    g.moveTo(hood.x - 23, hood.y + 4).bezierCurveTo(hood.x - 24, hood.y - 31, hood.x + 17, hood.y - 31, hood.x + 19, hood.y + 9).closePath().fill(shade(color, 1.13)).stroke(ink);
    for (const x of [-10, 4]) line(g, { x: hood.x + x, y: hood.y + 4 }, { x: hood.x + x * .6, y: hood.y - 19 }, shade(color, .7));
    line(g, P(u + 47, v + 5, 45), P(u + 60, v + 5, 63), slate, 3);
    line(g, P(u + 47, v + 27, 45), P(u + 60, v + 27, 63), slate, 3);
    line(g, P(u + 60, v + 5, 63), P(u + 60, v + 27, 63), slate, 4.5);
  });
}

/** Market stall with a striped awning and an open front. */
export function stall(ctx: PaintCtx, u: number, v: number, w: number, title: string, color: number, item: CounterItem) {
  const d = 84;
  ctx.fixture({ u0: u, v0: v, u1: u + w, v1: v + d }, g => {
    for (const a of [u + 2, u + w - 8]) box(g, a, v + 2, 6, 6, 128, walnut);
    box(g, u, v + 26, w, d - 26, 46, shade(color, .86));
    box(g, u - 3, v + 22, w + 6, d - 18, 5, oak, 46);
    const n = Math.floor(w / 42);
    for (let i = 0; i < n; i++) item(g, u + (i + .5) * w / n, v + 56, 51, i);
    for (const a of [u + 2, u + w - 8]) box(g, a, v + d - 6, 6, 6, 108, walnut);
    const strips = Math.max(4, Math.round(w / 26));
    for (let i = 0; i < strips; i++) {
      const a = u - 6 + (w + 12) * i / strips, b = u - 6 + (w + 12) * (i + 1) / strips, tint = i % 2 ? ivory : color;
      plane(g, [{ u: a, v: v - 4, z: 137 }, { u: b, v: v - 4, z: 137 }, { u: b, v: v + d + 10, z: 108 }, { u: a, v: v + d + 10, z: 108 }], tint);
      wallQuad(g, 'A', v + d + 10, a, b, 96, 108, shade(tint, .9));
    }
    wallQuad(g, 'A', v + d + .5, u + 14, u + w - 14, 10, 34, ivory);
  });
  ctx.obstacle(rectangleFootprint({ u0: u, v0: v, u1: u + w, v1: v + d }));
  ctx.mounted(u + w + v + d + 2, parent => wallLabel(parent, title, 'A', v + d + 1, u + 16, u + w - 16, 22, 17, navy));
}

type Want = { pose: PoseKind; expression?: CharacterExpression; archetype?: Archetype; flip?: boolean; scale?: number };
/** A deliberately staged person. `flip` false faces screen right. */
export function player(ctx: PaintCtx, u: number, v: number, want: Want, z = 0, order = 1) {
  const p = P(u, v, z);
  if (!ctx.clear(p.x, p.y - 43, 14)) return;
  const spec = ctx.director.next(p.x, p.y, { poses: [want.pose], archetype: want.archetype, expression: want.expression ?? 'stressed', flip: want.flip, scale: want.scale ?? .95 });
  ctx.supportedChar(p.x, p.y, { ...spec, noShadow: z > 0 }, depth(u, v) + order);
}

/** People queueing along a route, close enough to read as one line. */
export function lineUp(ctx: PaintCtx, points: readonly (readonly [number, number])[], step = 58, z = 0) {
  for (let i = 1, k = 0; i < points.length; i++) {
    const [u, v] = points[i - 1], [endU, endV] = points[i];
    const n = Math.floor(Math.hypot(endU - u, endV - v) / step);
    for (let j = 0; j < n; j++, k++) {
      const t = (j + .5) / n, a = u + (endU - u) * t + ctx.r() * 14 - 7, b = v + (endV - v) * t + ctx.r() * 14 - 7;
      const p = P(a, b, z);
      if (z === 0 && !ctx.isWalkable(a, b)) continue;
      if (ctx.census.some(q => Math.hypot(q.x - p.x, q.y - p.y) < 42)) continue;
      setActor(ctx, a, b, z, { poses: [(['phone', 'stand', 'lean', 'carry', 'gesture'] as const)[k % 5]], expression: moods[(k * 3 + i) % moods.length] }, 19);
    }
  }
}

/** Two to four people facing one another. */
export function chat(ctx: PaintCtx, u: number, v: number, n: 2 | 3 | 4 = 3, mood?: CharacterExpression) {
  for (const [i, [a, b, flip]] of ([[-34, 12, false], [36, -14, true], [8, 44, true], [-6, -42, false]] as const).slice(0, n).entries()) {
    const p = P(u + a, v + b);
    if (!ctx.isWalkable(u + a, v + b) || !ctx.clear(p.x, p.y - 44, 24)) continue;
    ctx.crowdChar(p.x, p.y, { poses: [(['gesture', 'stand', 'phone', 'lean'] as const)[(i + Math.abs(Math.round(u))) % 4]], modes: ['F', 'P'], flip, expression: mood ?? moods[(i * 2 + Math.abs(Math.round(v))) % moods.length] });
  }
}

/** Tilted paper, crumbs and petals so no stretch of floor is empty. */
export function floorLitter(g: Graphics, r: Rect, count: number, colors: readonly number[], seed = 7) {
  for (let i = 0; i < count; i++) {
    const u = r.u0 + (i * 719 + seed * 131) % Math.max(1, Math.round(r.u1 - r.u0)), v = r.v0 + (i * 433 + seed * 57) % Math.max(1, Math.round(r.v1 - r.v0));
    const p = P(u, v, 1), c = colors[i % colors.length];
    if (i % 3 === 0) g.poly([p.x, p.y, p.x + 5, p.y - 5, p.x + 13, p.y - 1, p.x + 8, p.y + 4]).fill(c).stroke({ ...fine, width: .9 });
    else if (i % 3 === 1) g.ellipse(p.x, p.y, 4, 2.4).fill(c).stroke({ ...fine, width: .8 });
    else line(g, p, { x: p.x + 7, y: p.y + (i % 5) - 2 }, shade(c, .8), 2);
  }
}

export function bunting(ctx: PaintCtx, a: Pt, b: Pt, colors: readonly number[], sag = 34) {
  const g = ctx.overlay.addChild(new Graphics());
  const at = (t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t + Math.sin(Math.PI * t) * sag });
  const n = Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 24);
  for (let i = 0; i < n; i++) {
    const p = at(i / n), q = at((i + 1) / n);
    line(g, p, q, undefined, 1.6);
    g.poly([p.x + 2, p.y, q.x - 2, q.y, (p.x + q.x) / 2, (p.y + q.y) / 2 + 17]).fill(colors[i % colors.length]).stroke(fine);
  }
}

/** Picnic rug with a spread; the sitters bring their own cushions. */
export function picnic(ctx: PaintCtx, u: number, v: number, color: number, seed = 0) {
  const g = ctx.ground.addChild(new Graphics());
  isoFloor(g, u - 58, v - 48, 116, 96, color);
  for (let i = 1; i < 6; i++) {
    isoFloor(g, u - 58 + i * 19, v - 48, 7, 96, shade(color, 1.22), 1, false);
    isoFloor(g, u - 58, v - 48 + i * 16, 116, 5, shade(color, .86), 1, false);
  }
  ctx.fixture(ellipseFootprint(u, v, 20, 18), h => {
    box(h, u - 17, v - 13, 30, 23, 15, 0xc99a5f); line(h, P(u - 15, v + 2, 16), P(u + 11, v + 2, 16), walnut, 3);
    setting(h, u + 26, v + 20, 1, 'brunch', seed);
    drum(h, u - 24, v + 25, 5, 20, seed % 2 ? tomato : leaf);
  });
  for (const [a, b, flip] of [[-46, 6, 'right'], [48, -10, 'left']] as const) {
    ctx.fixture(ellipseFootprint(u + a, v + b, 14, 14), h => drum(h, u + a, v + b, 16, 13, [pink, mint, butter][(seed + (a > 0 ? 1 : 0)) % 3]));
    seatGuest(ctx, u + a, v + b, 24, flip, depth(u + a, v + b) + 14);
  }
}

/** Standard hunt anchors for levels whose bonus birds have their own names. */
export function namedHunt(ids: readonly [string, string, string], ...args: Parameters<typeof supportedHunt> extends [string, ...infer R] ? R : never) {
  const hunt = supportedHunt('x', ...args), spots = args[1];
  return { ...hunt, targetPlacement: { ...hunt.targetPlacement!, bonus: Object.fromEntries(ids.map((id, i) => [id, spots[i]])) } };
}
