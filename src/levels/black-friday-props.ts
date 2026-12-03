import { Graphics } from 'pixi.js';
import { P, depth, shade, wallQuad } from '../engine/iso';
import { ellipseFootprint, rectangleFootprint } from '../engine/spatial';
import { box, drum, fine, glass, gold, ink, ivory, line, navy, plane, rope } from './iso-fittings';
import { cardboard, carton, object } from './moving-props';
import { wallLabel } from './signs';
import type { PaintCtx } from './schema';

export const mallBlue = 0x527887;
export const cherry = 0xa84648;
export const steel = 0x86999e;
export const brass = 0xc9a367;

export function mallSign(ctx: PaintCtx, text: string, axis: 'A' | 'B', at: number,
  from: number, to: number, z: number, plate: number, color = ivory, h = 38) {
  wallQuad(ctx.overlay.addChild(new Graphics()), axis, at, from, to, z - h / 2, z + h / 2, plate);
  wallLabel(ctx.overlay, text, axis, at + .7, from, to, z, h * .74, color);
}

export function queueRails(ctx: PaintCtx, points: readonly (readonly [number, number])[], z = 0) {
  for (let i = 0; i < points.length - 1; i++) {
    const [u, v] = points[i], [a, b] = points[i + 1];
    const n = Math.ceil(Math.hypot(a - u, b - v) / 93);
    for (let j = 0; j < n; j++) {
      const x = u + (a - u) * j / n, y = v + (b - v) * j / n;
      const endU = u + (a - u) * (j + 1) / n, endV = v + (b - v) * (j + 1) / n;
      ctx.fixture(ellipseFootprint(x, y, 6, 6), g => {
        drum(g, x, y, 8, 4, navy, z);
        drum(g, x, y, 2, 44, brass, z + 4);
        drum(g, x, y, 4, 4, gold, z + 46);
      });
      ctx.prop(depth((x + endU) / 2, (y + endV) / 2), g => rope(g, P(x, y, z + 45), P(endU, endV, z + 45), 10, cherry));
    }
  }
  const last = points.at(-1);
  if (last) ctx.fixture(ellipseFootprint(...last, 6, 6), g => {
    drum(g, ...last, 8, 4, navy, z);
    drum(g, ...last, 2, 44, brass, z + 4);
    drum(g, ...last, 4, 4, gold, z + 46);
  });
}

export function mallRailing(ctx: PaintCtx, v: number, start: number, end: number, z: number) {
  ctx.structure({ u0: start, v0: v, u1: end, v1: v + 5 }, 'u', (g, { from, to }) => {
    wallQuad(g, 'A', v, from, to, z + 6, z + 48, glass, .34);
    for (const a of [from, to]) line(g, P(a, v, z), P(a, v, z + 53), mallBlue, 3);
    line(g, P(from, v, z + 52), P(to, v, z + 52), navy, 4);
    line(g, P(from + 8, v + .4, z + 13), P(from + 30, v + .4, z + 41), ivory, 2);
  });
}

export type Escalator = { u: number; v: number; width: number; run: number; rise: number; up: boolean };

export function escalator(ctx: PaintCtx, { u, v, width, run, rise, up }: Escalator) {
  const end = v + run;
  const elevation = (at: number) => rise * (1 - (at - v) / run);
  const footprint = { u0: u, v0: v, u1: u + width, v1: end };
  ctx.obstacle(rectangleFootprint(footprint));
  ctx.prop(depth(u, v) + 16, g => {
    plane(g, [{ u: u + width, v, z: rise }, { u: u + width, v: end, z: 0 }, { u: u + width, v, z: 0 }], mallBlue);
    for (let i = 0; i < 19; i++) {
      const start = v + run * i / 19, next = v + run * (i + 1) / 19;
      const step = elevation(start);
      box(g, u + 4, start, width - 8, next - start, rise / 19 + 2, shade(steel, i % 2 ? 1.13 : 1.03), step - rise / 19);
      line(g, P(u + 7, next - 1, step + 2), P(u + width - 7, next - 1, step + 2), i % 3 ? navy : gold, 1.5);
    }
    for (const [at, z] of [[v - 19, rise], [end, 0]]) {
      box(g, u, at, width, 19, 3, steel, z);
      const centre = u + width / 2;
      const tip = at + (up ? 4 : 15), base = at + (up ? 15 : 4);
      plane(g, [{ u: centre - 10, v: base, z: z + 3.1 }, { u: centre, v: tip, z: z + 3.1 },
        { u: centre + 10, v: base, z: z + 3.1 }], up ? 0x759a75 : cherry, false);
    }
  });
  for (const [a, color] of [[u + 3, mallBlue], [u + width - 3, navy]]) {
    ctx.structure({ u0: a - 2, v0: v, u1: a + 2, v1: end }, 'v', (g, { from, to }) => {
      const h0 = elevation(from), h1 = elevation(to);
      g.poly([P(a, from, h0 + 6), P(a, to, h1 + 6), P(a, to, h1 + 51),
        P(a, from, h0 + 51)].flatMap(p => [p.x, p.y])).fill({color: glass, alpha: .32}).stroke(fine);
      line(g, P(a, from, h0 + 52), P(a, to, h1 + 52), color, 5);
      for (let at = from + 20; at < to; at += 41) line(g, P(a, at, elevation(at) + 5), P(a, at, elevation(at) + 48), color, 2);
    });
  }
}

export function television(g: Graphics, u: number, v: number, w: number, h: number, z: number, color = glass) {
  box(g, u + w * .25, v + 3, w * .5, 21, 3, navy, z);
  box(g, u + w * .45, v + 7, w * .11, 7, 13, navy, z + 3);
  box(g, u, v + 3, w, 9, h, 0x3f515a, z + 12);
  wallQuad(g, 'A', v + 12.5, u + 4, u + w - 4, z + 18, z + h + 8, color);
  line(g, P(u + 11, v + 13, z + 22), P(u + w * .63, v + 13, z + h + 3), shade(color, 1.32), 2.4);
  line(g, P(u + w * .67, v + 13, z + 22), P(u + w - 10, v + 13, z + h * .52), shade(color, 1.16));
  const led = P(u + w - 5, v + 13, z + 15);
  g.circle(led.x, led.y, 1.5).fill(gold);
}

export function washer(g: Graphics, u: number, v: number, width: number, z = 0) {
  box(g, u, v, width, width * .92, width * 1.14, 0xbfc2b8, z);
  const p = P(u + width * .52, v + width * .92 + .6, z + width * .52);
  g.ellipse(p.x, p.y, width * .28, width * .31).fill(steel).stroke(ink);
  g.ellipse(p.x, p.y, width * .21, width * .25).fill(navy).stroke(fine);
  g.arc(p.x, p.y, width * .16, 3.3, 5.7).stroke({ ...fine, color: glass, width: 3 });
  wallQuad(g, 'A', v + width * .92 + .8, u + 6, u + width - 5, z + width * .9, z + width * 1.03, ivory);
  const dial = P(u + width * .74, v + width * .92 + .9, z + width * .97);
  g.circle(dial.x, dial.y, 3.7).fill(steel).stroke(fine);
}

export function tumblingCarton(g: Graphics, u: number, v: number, z: number, w: number, tilt: number) {
  const p = P(u, v, z);
  const corners = [[-w * .53, w * .28], [w * .07, w * .58], [w * .56, w * .34], [w * .56, -w * .34],
    [w * .05, -w * .59], [-w * .53, -w * .33], [w * .07, -w * .05]]
    .map(([x, y]) => ({x: p.x + x * Math.cos(tilt) - y * Math.sin(tilt), y: p.y + x * Math.sin(tilt) + y * Math.cos(tilt)}));
  for (const [indices, color] of [[[0, 1, 6, 5], cardboard], [[1, 2, 3, 6], 0x9e7957], [[3, 4, 5, 6], 0xd9b684]] as const) {
    g.poly(indices.flatMap(i => [corners[i].x, corners[i].y])).fill(color).stroke(ink);
  }
  const lerp = (a: number, b: number, t: number) => ({ x: corners[a].x * (1 - t) + corners[b].x * t, y: corners[a].y * (1 - t) + corners[b].y * t });
  line(g, lerp(4, 5, .53), lerp(3, 6, .53), ivory, 5);
  line(g, lerp(3, 6, .53), lerp(2, 1, .53), 0xdcba85, 4);
  line(g, lerp(0, 5, .34), lerp(1, 6, .34), 0x896649);
}

export function shoppingBag(g: Graphics, u: number, v: number, color: number, z = 0) {
  box(g, u, v, 25, 18, 27, color, z);
  const left = P(u + 6, v + 18.4, z + 25), right = P(u + 20, v + 18.4, z + 25);
  g.moveTo(left.x, left.y).quadraticCurveTo((left.x + right.x) / 2, left.y - 16, right.x, right.y).stroke(fine);
  const label = P(u + 14, v + 18.9, z + 13);
  g.ellipse(label.x, label.y, 4.6, 3.5).fill(ivory);
}

export function basketCart(ctx: PaintCtx, u: number, v: number, z: number, load: number) {
  object(ctx, u, v, 62, 48, g => {
    for (const a of [u + 8, u + 54]) for (const b of [v + 9, v + 39]) drum(g, a, b, 5, 6, navy, z);
    for (const a of [u + 6, u + 57]) for (const b of [v + 6, v + 42]) line(g, P(a, b, z + 7), P(a, b, z + 46), navy, 2.6);
    box(g, u + 7, v + 6, 49, 36, 3, steel, z + 19);
    if (load) {
      carton(g, u + 14, v + 11, 24, 22, 30, cardboard, z + 22);
      shoppingBag(g, u + 36, v + 12, load % 2 ? cherry : mallBlue, z + 22);
    }
    for (const b of [v + 6, v + 42]) {
      for (const h of [22, 30, 37, 45]) line(g, P(u + 6, b, z + h), P(u + 57, b, z + h), steel, 2);
      for (let a = u + 15; a < u + 55; a += 10) line(g, P(a, b, z + 21), P(a, b, z + 45), steel);
    }
    line(g, P(u + 4, v + 5, z + 49), P(u + 4, v + 43, z + 49), cherry, 5);
  });
}

export function bear(g: Graphics, u: number, v: number, z: number, s: number, color: number) {
  const p = P(u, v, z);
  const ellipse = (x: number, y: number, rx: number, ry: number, tint: number) =>
    g.ellipse(p.x + x * s, p.y + y * s, rx * s, ry * s).fill(tint).stroke(s > .7 ? ink : fine);
  ellipse(-22, -78, 11, 12, color);
  ellipse(24, -76, 11, 12, color);
  ellipse(-29, -39, 12, 18, shade(color, .92));
  ellipse(31, -34, 12, 18, color);
  ellipse(0, -38, 29, 35, color);
  ellipse(-22, -11, 17, 14, shade(color, 1.08));
  ellipse(23, -11, 17, 14, shade(color, 1.07));
  ellipse(0, -61, 30, 27, shade(color, 1.05));
  ellipse(0, -51, 15, 11, 0xe3b6a6);
  ellipse(0, -56, 5, 3.5, 0x4f3640);
  for (const x of [-11, 11]) g.circle(p.x + x * s, p.y - 67 * s, 2.3 * s).fill(0x392e31);
  g.poly([p.x - 16 * s, p.y - 38 * s, p.x + 15 * s, p.y - 25 * s, p.x + 17 * s, p.y - 39 * s,
    p.x - 13 * s, p.y - 24 * s]).fill(mallBlue).stroke(fine);
  g.circle(p.x, p.y - 32 * s, 4.3 * s).fill(shade(mallBlue, 1.15)).stroke(fine);
}

export function looseDog(ctx: PaintCtx, u: number, v: number) {
  ctx.fixture(ellipseFootprint(u, v, 19, 14), g => {
    const p = P(u, v);
    const tone = 0xbe946a;
    g.moveTo(p.x - 15, p.y - 20).quadraticCurveTo(p.x - 26, p.y - 19, p.x - 32, p.y - 34).stroke({ ...ink, width: 4 });
    for (const [x, lean] of [[-13, -5], [-7, 4], [8, -3], [14, 7]])
      line(g, {x: p.x + x, y: p.y - 16}, {x: p.x + x + lean, y: p.y - 2}, shade(tone, .67), 4);
    g.ellipse(p.x - 2, p.y - 18, 20, 9).fill(tone).stroke(ink);
    g.ellipse(p.x + 18, p.y - 26, 10, 10).fill(tone).stroke(fine);
    g.ellipse(p.x + 14, p.y - 30, 4.8, 8).fill(0x86654d).stroke(fine);
    g.ellipse(p.x + 26, p.y - 24, 6, 4).fill(0xcdab82).stroke(fine);
    g.circle(p.x + 30, p.y - 25, 2.5).fill(navy);
    g.circle(p.x + 20, p.y - 28, 1.8).fill(navy);
    line(g, {x:p.x + 12,y:p.y - 23}, {x:p.x + 20,y:p.y - 17}, cherry, 2.8);
  });
}
