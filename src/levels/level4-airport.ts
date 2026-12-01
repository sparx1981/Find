import { floorBoundary, rectangleFootprint } from '../engine/spatial';
import { seatGuest } from './seating';
import { Graphics } from 'pixi.js';
import { label, pick } from '../engine/common';
import { INK, INNER, LW, P, depth, isoBox, lit, unproject, wallQuad } from '../engine/iso';
import type { PaintCtx, SceneBlueprint } from './schema';
import { airportVisuals } from './legacy/airport';
import { wallLabel } from './signs';

const outline = { color: INK, width: LW, join: 'round' } as const;
const detail = { ...outline, width: INNER };
const NAVY = 0x334857, OCHRE = 0xffd166;
const world = { width: 4096, height: 2732 };
const vignetteFootprints = [[1265, 1260], [2635, 1550], [3400, 2070]] as const;

function apron(ctx: PaintCtx) {
  const g = ctx.backdrop.addChild(new Graphics());
  g.rect(0, 0, ctx.W, 1350).fill(0x91adb9);
  g.rect(0, 234, ctx.W, 1120).fill(0x687e88);
  for (const [x, y] of [[480, 205], [1430, 142], [2600, 142], [3630, 205]]) {
    g.moveTo(x - 218, y + 58).lineTo(x + 225, y + 58).stroke({ width: 4, color: 0xe6c683 });
    g.poly([x - 160,y, x - 192,y - 50, x - 150,y - 50, x - 108,y - 6]).fill(0xb45a62).stroke(outline);
    g.roundRect(x - 166, y - 7, 322, 47, 22).fill(0xf2ece4).stroke(outline);
    g.poly([x - 15,y + 12, x + 60,y + 72, x + 17,y + 73, x - 73,y + 20]).fill(0xc4cfd0).stroke(outline);
    for (let i = 0; i < 12; i++) g.circle(x - 110 + i * 20, y + 9, 3).fill(NAVY);
  }
}

function terminal(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics());
  // Each gate sign is painted on its own opaque wall panel.
  const height = 344;
  for (const [plane, from, to, name] of [['B', 540, 1120, 'GATES 44–46'], ['A', 660, 1240, 'GATE 47'], ['A', 1510, 2220, 'BAG DROP']] as const) {
    wallQuad(g, plane, 60, from, to, 301, 388, NAVY);
    wallLabel(ctx.ground, name, plane, 60, from, to, height, 38, 0xffffff);
  }

  const board = ctx.ground.addChild(new Graphics());
  board.roundRect(1716, 349, 664, 247, 13).fill(0x273944).stroke(outline);
  board.roundRect(1733, 366, 630, 213, 7).stroke(detail);
  label('DEPARTURES', 2048, 399, 34, 0xffffff, ctx.ground);
  for (const [i, row] of ['06:10  LONDON       DELAYED', '07:25  NICE         DELAYED', '09:00  MALAGA       DELAYED', '10:15  EDINBURGH    ASK AGAIN'].entries()) {
    const y = 445 + i * 35;
    board.rect(1758, y + 14, 580, 1.25).fill(0x9db1b4);
    label(row, 2048, y, 21, OCHRE, ctx.ground);
  }
}

function object(ctx: PaintCtx, x: number, y: number, w: number, d: number, paint: (g: Graphics, u: number, v: number) => void) {
  const { u, v } = unproject(x, y);
  const u0 = u - w / 2, v0 = v - d / 2;
  ctx.obstacle(rectangleFootprint({ u0, v0, u1: u + w / 2, v1: v + d / 2 }));
  ctx.prop(depth(u, v) + (w + d) / 2, (g) => paint(g, u0, v0));
}

function benches(ctx: PaintCtx) {
  for (let row = 0; row < 5; row++) for (let col = 0; col < 5; col++) {
    const x = 550 + col * 710 + (row % 2) * 55;
    const y = 1040 + row * 299 + col * 19;
    if (!ctx.clear(x, y - 40, 175) || vignetteFootprints.some(([cx, cy]) => Math.abs(cx - x) < 385 && Math.abs(cy - y) < 245)) continue;
    const upholstery = (row + col) % 2 ? 0x678385 : 0x8d6a75;
    object(ctx, x, y, 280, 94, (g, u, v) => {
      for (let i = 0; i < 4; i++) {
        const a = u + i * 67;
        isoBox(g, a + 14, v + 19, 40, 53, 23, lit(NAVY));
        isoBox(g, a, v, 63, 87, 11, lit(upholstery), 23);
        isoBox(g, a, v, 63, 22, 50, lit(upholstery), 34);
      }
    });
    for (let i = 0; i < 3; i++) {
      const { u, v } = unproject(x, y);
      seatGuest(ctx, u - 109 + i * 67, v + 10, 34, 'left', depth(u, v) + 188);
    }
  }

  for (const [x, y] of [[1100, 875], [2770, 890], [3420, 1220], [3350, 1960]]) {
    object(ctx, x, y, 222, 145, (g, u, v) => {
      isoBox(g, u, v, 222, 145, 88, lit(NAVY));
      isoBox(g, u, v, 222, 145, 10, lit(0xcfc1a8), 88);
      for (let i = 0; i < 4; i++) {
        const p = P(u + 40 + i * 44, v + 77, 102);
        g.roundRect(p.x - 12, p.y - 5, 24, 12, 3).fill(i % 2 ? 0x8d6a75 : 0xb5c0ad).stroke(detail);
      }
    });
  }

  for (let i = 0; i < 55; i++) {
    const x = 80 + ctx.r() * (ctx.W - 160), y = 780 + ctx.r() * 1750, { u, v } = unproject(x, y);
    if (!ctx.isWalkable(u, v) || !ctx.clear(x, y - 25, 75)) continue;
    const color = pick(ctx.r, [0x797893, 0x567c84, 0xa5745c, 0x845764]);
    const a = u - 27, b = v - 28;
    ctx.floorProp({ u0: a, v0: b, u1: u + 27, v1: v + 28 }, (g) => {
      isoBox(g, a, b, 54, 56, 65, lit(color));
      const h = P(a + 27, b + 28, 69);
      g.roundRect(h.x - 11, h.y - 6, 22, 8, 2).stroke(detail);
    });
  }
}

function airportGags(ctx: PaintCtx) {
  // Keep the physical footprint of each little group clear of generated passengers.
  for (const [x, y] of vignetteFootprints) {
    const { u, v } = unproject(x, y);
    ctx.reserveCrowdSpace(rectangleFootprint({ u0: u - 94, u1: u + 94, v0: v - 94, v1: v + 94 }));
  }
  // A bag check with fuzzy cuffs and two customers blaming each other.
  ctx.crowdChar(1180, 1266, { archetype: 'average', poses: ['gesture'], modes: ['F'], expression: 'surprised', gaze: 'ahead', flip: false });
  ctx.crowdChar(1348, 1264, { archetype: 'average', poses: ['gesture'], modes: ['F'], expression: 'surprised', gaze: 'ahead', flip: true });
  ctx.crowdChar(1261, 1202, { archetype: 'average', poses: ['stand'], modes: ['F'], expression: 'neutral', gaze: 'down' });
  object(ctx, 1265, 1270, 84, 73, (g, u, v) => {
    isoBox(g, u, v, 84, 73, 47, lit(0x6f677d));
    g.roundRect(1211, 1178, 101, 41, 7).fill(0xc1a591).stroke(outline);
    g.roundRect(1218, 1184, 87, 28, 5).fill(0x6b5f70).stroke(detail);
    for (const x of [1244, 1280]) {
      g.ellipse(x, 1198, 12, 8).stroke({ width: 5, color: 0xd68caa });
      g.ellipse(x, 1198, 14, 10).stroke(detail);
    }
    g.moveTo(1256,1198).lineTo(1268,1198).stroke({ width: 3, color: 0xd7c8a9 });
    g.roundRect(1214,1228,102,26,4).fill(NAVY).stroke(detail);
  });
  label('BAG CHECK', 1265, 1241, 14, 0xffffff, ctx.overlay);

  // A traveller puts on a pile of jumpers next to the bag sizer.
  ctx.crowdChar(2550, 1549, { archetype: 'average', poses: ['carry'], modes: ['F'], expression: 'focused', gaze: 'down' });
  ctx.crowdChar(2717, 1560, { archetype: 'average', poses: ['gesture'], modes: ['P'], expression: 'amused', flip: true });
  object(ctx, 2635, 1562, 79, 72, (g, u, v) => {
    isoBox(g,u,v,79,72,66,lit(0xa2795b));
    for (let i = 0; i < 4; i++) g.roundRect(2610 + i * 2, 1493 - i * 9, 52 - i * 3, 12, 4).fill(i % 2 ? 0xab6f7f : 0x789587).stroke(detail);
  });

  // Handwritten drinks deal on a deliberately screen-facing sign.
  ctx.crowdChar(3300, 2070, { archetype: 'average', poses: ['phone'], modes: ['F'], expression: 'surprised', gaze: 'down' });
  ctx.crowdChar(3500, 2070, { archetype: 'average', poses: ['gesture'], modes: ['F'], expression: 'amused', flip: true });
  object(ctx, 3400, 2070, 110, 85, (g, u, v) => {
    isoBox(g,u,v,110,85,62,lit(NAVY));
    g.roundRect(3318,1996,164,38,4).fill(0x3d4a4c).stroke(outline);
  });
  label('WATER: £9', 3400, 2015, 19, 0xffffff, ctx.overlay);
}

const spot = (x: number, y: number) => unproject(x, y);

export const airportBlueprint = (): SceneBlueprint => ({
  id: 'airport', targetTint: 0xebf5fb, environmentMode: 'walled', style: {}, world,
  shadowTint: (x, y) => x > 2800 && y > 1550 ? 0xc8b18a : 0xb7c5c4,
  backdrop: apron, decor: terminal,
  walkablePolygon: floorBoundary(4096, 2732, 60),
  floorZones: [
    { rect: { u0: 1750, v0: 95, u1: 4900, v1: 1250 }, tile: 'checker', colors: [0xc8b18a, 0xdec9a1] },
    { rect: { u0: 800, v0: 1400, u1: 2450, v1: 4500 }, tile: 'rug', colors: [0x91a5a1, 0x9aaea9], accent: 0xaabdb4 },
    { tile: 'plain', colors: [0xb7c5c4, 0xaebdbe] },
  ],
  walls: [
    { plane: 'A', at: 60, from: 60, to: 3800, height: 425, face: 0xc7d1cb, base: 0x819b9e, cap: true },
    { plane: 'B', at: 60, from: 60, to: 3800, height: 425, face: 0xaebdb7, base: 0x819b9e, cap: true },
  ],
  landmarks: [], props: [airportGags, benches],
  crowd: {
    archetypeWeights: { average: 7, stocky: 2.2, child: 0.6, elderly: 1.2, tall_lanky: 1.2 },
    wardrobe: { tops: ['#627F91', '#A8757C', '#A28863', '#547D75', '#7D708A', '#B48B72', '#D0C2A3'], trousers: ['#454F5B', '#67685F', '#574E56'] },
    heldProps: ['carry', 'coffee', 'phone'], camouflage: { rate: 0.025, colours: ['white', 'red', 'yellow'] },
  },
  queues: [], rings: [],
  microStories: [{ id: 'still-waiting', members: [{ du: -24, dv: 26, pose: 'gesture', expression: 'amused' }, { du: 32, dv: -20, pose: 'stand' }] }],
  microStoryCount: 30, clusters: { count: 52, per: 5 }, strays: 460,
  targetPlacement: {
    primary: spot(600, 2050),
    bonus: { 'bird-gull': spot(3850, 2620), 'bird-magpie': spot(2380, 2600), 'bird-eye-roller': spot(2100, 1210) },
    decoys: { board: spot(2048, 485), vending: spot(3700, 1500), wetfloor: spot(1000, 1700), luggage: spot(3000, 2250), speaker: spot(700, 520) },
  },
  visuals: airportVisuals,
});
