import { P, depth, unproject, wallQuad } from '../engine/iso';
import { ellipseFootprint } from '../engine/spatial';
import { box, drum, fine, gold, ink, ivory, line, navy } from './iso-fittings';
import { object, refuseBin, signBoard } from './moving-props';
import { seatGuest } from './seating';
import { wallLabel } from './signs';
import { butter, chat, leaf, mint, picnic, pink, player, pottedPlant, roundTable, sky, slate, stall, tomato, walnut } from './venue-kit';
import type { CounterItem } from './venue-kit';
import { toiletPan } from './venue-landmarks';
import type { PaintCtx } from './schema';

/** All positions are percentages of the finished picture, so they can be read straight off a render. */
type Region = readonly [x0: number, y0: number, x1: number, y1: number];
type Spot = readonly [x: number, y: number];
type Goods = 'drinks' | 'pies' | 'fish' | 'boxes';
type Stunt = 'bin' | 'loo' | 'case' | 'tub';

export interface Dressing {
  colors: readonly number[];
  tables?: readonly Region[];
  umbrellas?: boolean;
  picnics?: readonly Region[];
  chats?: readonly Region[];
  plants?: readonly Region[];
  gags?: readonly (readonly [x: number, y: number, text: string])[];
  stalls?: readonly (readonly [x: number, y: number, title: string, goods: Goods])[];
  stunts?: readonly (readonly [x: number, y: number, kind: Stunt])[];
  /** Restrict placement to one storey or one side of a road. */
  only?: (u: number, v: number) => boolean;
  /** Ground outside the walkable polygon, such as a garden around a house. */
  outside?: boolean;
  /** Existing features that are not registered as obstacles, with a radius in floor units. */
  keep?: readonly (readonly [x: number, y: number, radius: number])[];
  /** Below 1 packs the scattered groups closer together. */
  pitch?: number;
}

/** Fill the quiet parts of a scene with small groups doing something, leaving routes and hiding spots clear. */
export function dress(ctx: PaintCtx, d: Dressing) {
  const tint = (i: number) => d.colors[Math.abs(i) % d.colors.length];
  const at = ([x, y]: Spot) => unproject(x * ctx.W / 100, y * ctx.H / 100);
  const taken: { u: number; v: number; r: number }[] = [];
  for (const [x, y, r] of d.keep ?? []) taken.push({ ...at([x, y]), r });
  const free = (u: number, v: number, w: number, h: number) => {
    const r = Math.max(w, h) / 2;
    if (d.outside && taken.some(t => Math.hypot(t.u - u, t.v - v) < t.r + r)) return false;
    for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) {
      const a = u - w / 2 + w * i / 4, b = v - h / 2 + h * j / 4, p = P(a, b);
      if (p.x < 70 || p.y < 90 || p.x > ctx.W - 70 || p.y > ctx.H - 40) return false;
      if (d.only && !d.only(a, b)) return false;
      if (!d.outside && !ctx.isWalkable(a, b)) return false;
      if (!ctx.clear(p.x, p.y - 45, 48)) return false;
    }
    return true;
  };
  const claim = (u: number, v: number, w: number, h: number) => { taken.push({ u, v, r: Math.max(w, h) / 2 }); };
  /** Look outwards from the wanted spot until the whole group fits. */
  const nearest = (spot: Spot, w: number, h: number) => {
    const { u, v } = at(spot);
    for (let ring = 0; ring < 9; ring++) for (let k = 0; k < Math.max(1, ring * 8); k++) {
      const a = k / Math.max(1, ring * 8) * Math.PI * 2, x = u + Math.cos(a) * ring * 48, y = v + Math.sin(a) * ring * 48;
      if (free(x, y, w, h)) { claim(x, y, w, h); return { u: x, v: y }; }
    }
    return undefined;
  };
  const scatter = (regions: readonly Region[] | undefined, w: number, step: number, place: (u: number, v: number, i: number) => void) => {
    const pitch = step * (d.pitch ?? 1);
    let i = 0;
    for (const [x0, y0, x1, y1] of regions ?? []) {
      const left = x0 * ctx.W / 100, right = x1 * ctx.W / 100, top = y0 * ctx.H / 100, bottom = y1 * ctx.H / 100;
      for (let y = top, row = 0; y <= bottom; y += pitch * .5, row++) for (let x = left + row % 2 * pitch / 2; x <= right; x += pitch) {
        const { u, v } = unproject(x + ctx.r() * 40 - 20, y + ctx.r() * 24 - 12);
        if (!free(u, v, w, w)) continue;
        claim(u, v, w, w);
        place(u, v, i++);
      }
    }
  };

  for (const [x, y, kind] of d.stunts ?? []) {
    const p = nearest([x, y], 130, 120);
    if (p) stunts[kind](ctx, p.u, p.v, tint(Math.round(x + y)));
  }
  for (const [i, [x, y, title, goods]] of (d.stalls ?? []).entries()) {
    const p = nearest([x, y], d.outside ? 260 : 330, 170);
    if (!p) continue;
    stall(ctx, p.u - 110, p.v - 60, 220, title, tint(i), stock[goods]);
    if (!d.outside) for (const [a, b] of [[-146, 34], [-134, -16], [146, 8]]) player(ctx, p.u + a, p.v + b, { pose: a > -140 ? 'carry' : 'phone', flip: a > 0, expression: b ? 'neutral' : 'annoyed' });
  }
  for (const [i, [x, y, text]] of (d.gags ?? []).entries()) {
    const width = Math.max(112, Math.min(170, text.length * 7));
    const p = nearest([x, y], width + 96, 104);
    if (!p) continue;
    signBoard(ctx, p.u - width / 2, p.v - 30, width, text, tint(i), ivory);
    for (const [a, b, flip] of [[-width / 2 + 40, -74, false], [-width / 2 - 22, width + 4, true]] as const) player(ctx, p.u + a, p.v + b, { pose: flip === (i % 2 === 0) ? 'gesture' : 'phone', flip, expression: (['amused', 'surprised', 'annoyed'] as const)[(i + (flip ? 1 : 0)) % 3], archetype: i % 4 === 1 && flip ? 'elderly' : undefined });
  }
  scatter(d.tables, 150, 250, (u, v, i) => roundTable(ctx, u, v, { laid: i % 3 ? 'drinks' : 'brunch', seat: tint(i), top: i % 2 ? ivory : butter, seed: i, umbrella: d.umbrellas && i % 2 === 0 ? tint(i + 1) : undefined }));
  scatter(d.picnics, 140, 250, (u, v, i) => picnic(ctx, u, v, tint(i), i));
  scatter(d.plants, 80, 260, (u, v, i) => pottedPlant(ctx, u, v, 1.1, tint(i)));
  scatter(d.chats, 110, 190, (u, v, i) => {
    if (!d.outside) { chat(ctx, u, v, i % 3 ? 3 : 2); return; }
    player(ctx, u - 32, v + 8, { pose: 'gesture', flip: false, expression: 'annoyed' });
    player(ctx, u + 34, v - 8, { pose: i % 2 ? 'phone' : 'stand', flip: true, expression: 'detached' });
  });
}

const stock: Record<Goods, CounterItem> = {
  drinks: (g, u, v, z, i) => { for (const a of [-11, 5]) drum(g, u + a, v, 6, 15, [gold, pink, mint, sky][(i + (a > 0 ? 1 : 0)) % 4], z); },
  pies: (g, u, v, z) => { drum(g, u, v, 15, 7, 0xd9994f, z); drum(g, u, v, 12, 2, 0xf0c275, z + 7); },
  fish: (g, u, v, z) => { const p = P(u, v, z + 6); g.ellipse(p.x, p.y, 16, 7).fill(0x8fb5c4).stroke(fine).poly([p.x - 14, p.y, p.x - 25, p.y - 7, p.x - 24, p.y + 7]).fill(0x8fb5c4).stroke(fine).circle(p.x + 9, p.y - 2, 1.8).fill(navy); },
  boxes: (g, u, v, z, i) => box(g, u - 13, v - 10, 26, 21, 14 + i % 3 * 6, [tomato, sky, gold, mint][i % 4], z),
};

const stunts: Record<Stunt, (ctx: PaintCtx, u: number, v: number, color: number) => void> = {
  // Someone went in after a dropped phone.
  bin(ctx, u, v, color) {
    object(ctx, u - 18, v - 22, 37, 45, g => {
      refuseBin(g, u - 18, v - 22, slate);
      const p = P(u, v, 62);
      for (const [x, t] of [[-10, -13], [9, 15]]) {
        line(g, { x: p.x + x, y: p.y }, { x: p.x + t, y: p.y - 46 }, 0x26201e, 17);
        line(g, { x: p.x + x, y: p.y }, { x: p.x + t, y: p.y - 46 }, color, 12);
        g.ellipse(p.x + t + 5, p.y - 51, 14, 7).fill(ivory).stroke(ink);
      }
    });
    player(ctx, u + 62, v + 20, { pose: 'phone', flip: true, expression: 'amused' });
    player(ctx, u - 56, v + 30, { pose: 'gesture', flip: false, expression: 'surprised' });
  },
  // An outdoor convenience with nothing convenient about it.
  loo(ctx, u, v, color) {
    object(ctx, u - 16, v - 30, 32, 44, g => toiletPan(g, u, v));
    seatGuest(ctx, u, v, 34, 'right', depth(u, v) + 32);
    object(ctx, u + 44, v - 34, 12, 60, g => { wallQuad(g, 'B', u + 50, v - 34, v + 26, 4, 60, color); wallQuad(g, 'B', u + 50.5, v - 30, v + 22, 24, 48, ivory, 1, false); });
    ctx.mounted(depth(u + 58, v + 28), parent => wallLabel(parent, 'ENGAGED', 'B', u + 51, v - 28, v + 20, 36, 13, navy));
    player(ctx, u - 60, v + 44, { pose: 'gesture', flip: false, expression: 'surprised' });
  },
  // The one bag everyone hoped would stay shut.
  case(ctx, u, v, color) {
    object(ctx, u - 38, v - 26, 76, 52, g => {
      box(g, u - 38, v - 26, 76, 52, 15, color);
      wallQuad(g, 'A', v - 25, u - 38, u + 38, 15, 60, color);
      wallQuad(g, 'A', v - 24, u - 32, u + 32, 20, 54, ivory);
      for (const [i, [a, b]] of [[-22, -8], [3, 6], [22, -7], [-8, 14]].entries()) {
        const p = P(u + a, v + b, 18);
        g.poly([p.x - 13, p.y - 7, p.x + 13, p.y - 7, p.x + 10, p.y + 1, p.x + 3, p.y + 8, p.x - 3, p.y + 8, p.x - 10, p.y + 1]).fill([pink, tomato, butter, mint][i]).stroke(fine);
        for (const x of [-5, 4]) g.circle(p.x + x, p.y - 2, 1.8).fill(navy);
      }
    });
    player(ctx, u + 66, v + 16, { pose: 'gesture', flip: true, expression: 'stressed' });
    player(ctx, u - 60, v + 36, { pose: 'phone', flip: false, expression: 'amused' });
  },
  // Two strangers, one tub, no plan.
  tub(ctx, u, v) {
    ctx.fixture(ellipseFootprint(u, v, 54, 54), g => {
      drum(g, u, v, 56, 40, walnut);
      drum(g, u, v, 49, 2, 0x62c5d6, 40);
      for (const [a, b, c, hat] of [[-18, 6, 0xe0ab84, tomato], [20, -8, 0x9a6242, gold]] as const) {
        const p = P(u + a, v + b, 46);
        g.ellipse(p.x, p.y, 17, 7).fill(ivory).circle(p.x, p.y - 14, 11).fill(c).stroke(ink).ellipse(p.x, p.y - 23, 12, 6).fill(hat).stroke(fine);
        for (const x of [-4, 4]) g.circle(p.x + x, p.y - 14, 1.6).fill(navy);
      }
      const q = P(u, v + 28, 47);
      g.ellipse(q.x, q.y, 9, 6).fill(gold).stroke(fine).circle(q.x + 7, q.y - 7, 5).fill(gold).stroke(fine);
    });
    drumSteps(ctx, u, v);
    player(ctx, u + 108, v + 4, { pose: 'gesture', flip: true, expression: 'surprised' });
  },
};

function drumSteps(ctx: PaintCtx, u: number, v: number) {
  ctx.fixture({ u0: u - 18, v0: v + 58, u1: u + 18, v1: v + 76 }, g => { box(g, u - 18, v + 58, 36, 18, 14, leaf); });
}
