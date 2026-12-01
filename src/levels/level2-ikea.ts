import { wallPlane } from '../engine/planes';
import { ellipseFootprint, floorBoundary, rectangleFootprint } from '../engine/spatial';
import { seatGuest } from './seating';
import { Graphics } from 'pixi.js';
import { seeded, type LiveVisuals } from '../engine/common';
import { INK, INNER, LW, P, depth, isoBox, isoCylinder, isoFloor, lit, shade, shadowOval, unproject, wallQuad } from '../engine/iso';
import { charSpec, POSE_SETS } from '../engine/characters/director';
import { liveChar } from '../engine/characters/live';
import { DEFAULT_STYLE } from '../engine/style';
import { drawPlant } from './props';
import { wallLabel } from './signs';
import type { PaintCtx, Rect, SceneBlueprint } from './schema';

/**
 * Level 2: Saturday Afternoon at IKEA, a SceneBlueprint built on the same engine as Level 1.
 * Blue/yellow floor arrows, showroom room-boxes, warehouse racking, shoppers with flat-pack trolleys, blue bags and meatballs.
 */
const WALL = 60;
const WALL_H = 420;
const BLUE = 0x0058a3, YELLOW = 0xffda1a, CARTON = 0xd9a35f;
// The rack fronts are solid. Use the floor at the aisle mouth so the cartons read as grounded.
const WAREHOUSE_TARGET = { u: 1240, v: 1540, z: 40 };
const WAREHOUSE_STACK_X = -43, WAREHOUSE_STACK_Y = 65;
const stroke = { width: LW, color: INK, join: 'round', cap: 'round' } as const;
type Sink = { push: (it: { k: number; draw: (g: Graphics) => void }) => void };
const sinkOf = (ctx: PaintCtx): Sink => ({ push: (it) => ctx.prop(it.k, it.draw) });

const inside = (u: number, v: number, r: Rect, pad = 0) => u > r.u0 - pad && u < r.u1 + pad && v > r.v0 - pad && v < r.v1 + pad;

const SHOWROOM: Rect = { u0: 100, v0: 60, u1: 1950, v1: 620 };
const RESTAURANT: Rect = { u0: 2100, v0: 1200, u1: 3500, v1: 2500 };
const ROOMS: { rect: Rect; floor: number; wall: number; name: string }[] = [
  { rect: { u0: 150, v0: 70, u1: 750, v1: 590 }, floor: 0xf2c6d3, wall: 0xf7dde5, name: 'BEDROOM' },
  { rect: { u0: 800, v0: 70, u1: 1400, v1: 590 }, floor: 0xcfe3f5, wall: 0xe3eefa, name: 'LIVING ROOM' },
  { rect: { u0: 1450, v0: 70, u1: 1950, v1: 590 }, floor: 0xf4e3b1, wall: 0xfbf0cf, name: 'KITCHEN' },
];
const RACK_ROWS = [900, 1300, 1700, 2100];
const RACK_U0 = 150, RACK_LEN = 850;

const LANDMARKS: Rect[] = [
  { u0: 2450, v0: 1750, u1: 2800, v1: 2050 }, // giant plate of meatballs
  { u0: 1520, v0: 640, u1: 1720, v1: 840 },   // giant floor lamp
  { u0: 560, v0: 2200, u1: 900, v1: 2420 },   // giant flat-pack with Allen key
  { u0: 2400, v0: 500, u1: 2650, v1: 760 },   // giant blue bag
];

/* ---------------- small iso prop helpers ---------------- */

function carton(g: Graphics, u: number, v: number, w: number, d: number, h: number, z0 = 0, col = CARTON) {
  isoBox(g, u, v, w, d, h, lit(col), z0);
  const a = P(u, v + d / 2, z0 + h), b = P(u + w, v + d / 2, z0 + h);
  g.moveTo(a.x, a.y).lineTo(b.x, b.y).stroke({ width: 5, color: 0xf4e3b1, join: 'round', cap: 'round' }); // packing tape
  g.moveTo(a.x, a.y).lineTo(b.x, b.y).stroke({ width: INNER, color: INK, alpha: 0.6, join: 'round', cap: 'round' });
  const l = u + w / 2;
  wallQuad(g, 'A', v + d, l - 11, l + 11, z0 + h * 0.45 - 6, z0 + h * 0.45 + 6, BLUE, 1, false);
}

function trolley(g: Graphics, u: number, v: number, boxes: number) {
  const f = P(u, v);
  shadowOval(g, f.x + 6, f.y + 6, 70);
  isoBox(g, u - 50, v - 30, 100, 60, 8, lit(0x9aa4b2), 22); // deck
  for (const [du, dv] of [[-44, -24], [44, -24], [-44, 24], [44, 24]] as const) { const w = P(u + du, v + dv, 6); g.ellipse(w.x, w.y, 8, 8).fill(0x2b2d35).stroke({ width: INNER, color: INK }); }
  for (let i = 0; i < boxes; i++) carton(g, u - 40 + (i % 2) * 14, v - 22 + (i % 2) * 8, 80 - i * 6, 44, 34, 30 + i * 34, i % 2 ? 0xc8975a : CARTON);
  const h = P(u - 54, v, 70); const h2 = P(u - 54, v, 22); g.moveTo(h.x, h.y).lineTo(h2.x, h2.y).stroke({ width: 5, color: 0x6b7280, join: 'round', cap: 'round' }); // handle
}

function blueBag(g: Graphics, x: number, y: number, scale = 1) {
  const { u, v } = unproject(x, y);
  const w = 40 * scale, d = 34 * scale, height = 46 * scale;
  shadowOval(g, x + 6 * scale, y + 4 * scale, 34 * scale);
  isoBox(g, u - w / 2, v - d / 2, w, d, height, lit(BLUE));
  isoBox(g, u - w * 0.39, v - d * 0.37, w * 0.78, d * 0.74, 1, lit(0x163e60), height);
  wallQuad(g, 'A', v + d / 2, u - w * 0.38, u + w * 0.38, height * 0.36, height * 0.62, YELLOW, 1, false);
  for (const side of [-1, 1]) {
    const face = v + side * d * 0.4;
    const left = P(u - w * 0.31, face, height), right = P(u + w * 0.31, face, height);
    const h = 32 * scale;
    for (const [width, color] of [[4.5 * scale, INK], [2.6 * scale, BLUE]]) {
      g.moveTo(left.x, left.y).bezierCurveTo(left.x, left.y - h, right.x, right.y - h, right.x, right.y)
        .stroke({ width, color, cap: 'round' });
    }
  }
}

function rack(ctx: PaintCtx, u0: number, v0: number, len: number, seed: number) {
  const depthOfShelf = 140;
  ctx.structure({ u0, v0, u1: u0 + len, v1: v0 + depthOfShelf }, 'u', (g, { from, to, index, count }) => {
    const rr = seeded(seed + index * 101);
    const width = to - from;
    for (let tier = 0; tier < 4; tier++) {
      isoBox(g, from, v0, width, depthOfShelf, 8, lit(0xffb703), tier * 100 + 18);
      carton(g, from + 5, v0 + 10 + rr() * 20, width - 10, 90 + rr() * 20,
        43 + rr() * 34, tier * 100 + 26, rr() < 0.5 ? CARTON : 0xc8975a);
    }
    if (index % 4 === 0) isoBox(g, from, v0 + 128, 11, 12, 410, lit(BLUE));
    if (index === count - 1) isoBox(g, to - 11, v0 + 128, 11, 12, 410, lit(BLUE));
  });
}

function roomBox(ctx: PaintCtx, room: typeof ROOMS[number]) {
  const { rect, floor, wall } = room;
  const g = new Graphics();
  ctx.ground.addChild(g);
  isoFloor(g, rect.u0, rect.v0, rect.u1 - rect.u0, rect.v1 - rect.v0, floor);
  wallQuad(g, 'A', WALL, rect.u0, rect.u1, 40, 330, wall);   // wallpaper on the main wall
  ctx.structure({ u0: rect.u0 - 2, v0: rect.v0, u1: rect.u0, v1: rect.v1 }, 'v', (panel, { from, to }) => {
    wallQuad(panel, 'B', rect.u0, from, to, 0, 330, shade(wall, 0.85), 1, false);
  });
  for (let u = rect.u0 + 40; u < rect.u1 - 60; u += 150) wallQuad(g, 'A', WALL, u, u + 80, 170, 280, 0xffffff); // framed pictures
  const middle = (rect.u0 + rect.u1) / 2;
  wallQuad(g, 'A', WALL, middle - 120, middle + 120, 288, 324, BLUE);
  wallLabel(ctx.ground, room.name, 'A', WALL, middle - 120, middle + 120, 306, 23, 0xffffff);
}

/* ---------------- painters ---------------- */

function backdrop(ctx: PaintCtx) {
  const g = new Graphics();
  ctx.backdrop.addChild(g);
  g.rect(0, 0, ctx.W, 1400).fill(0x6b7a8f);
  for (let x = 100; x < ctx.W; x += 380) for (let y = 120; y < 900; y += 260) { g.roundRect(x, y, 240, 40, 8).fill(0xf4efe0).stroke({ width: INNER, color: INK, join: 'round' }); }
}

function decor(ctx: PaintCtx) {
  const g = new Graphics();
  ctx.ground.addChild(g);
  for (const room of ROOMS) roomBox(ctx, room);
  // big wall signs
  const signs: [string, 'A' | 'B', number, number, number][] = [['SHOWROOM', 'A', 300, 700, 330], ['MARKETPLACE', 'A', 2000, 2400, 330], ['SELF-SERVE FURNITURE WAREHOUSE (GOOD LUCK)', 'B', 700, 1900, 330]];
  for (const [text, plane, a, b, z] of signs) {
    wallQuad(g, plane, WALL, a, b, 340, 410, YELLOW);
    wallLabel(ctx.ground, text, plane, WALL, a, b, z + 45, plane === 'B' ? 26 : 30, 0x152537);
  }
  for (let i = 0; i < 6; i++) { const u = 2100 + i * 90; wallQuad(g, 'A', WALL, u, u + 60, 120, 240, i % 2 ? YELLOW : BLUE); } // hanging flags
}

function showrooms(ctx: PaintCtx) {
  const items = sinkOf(ctx);
  // block furniture footprints only, so the open floor of every room-box is filled by the density pass
  for (const b of [
    { u0: 620, v0: 80, u1: 740, v1: 300 }, { u0: 190, v0: 90, u1: 290, v1: 170 }, { u0: 330, v0: 170, u1: 600, v1: 340 },
    { u0: 870, v0: 290, u1: 1150, v1: 460 }, { u0: 950, v0: 470, u1: 1070, v1: 560 }, { u0: 1280, v0: 80, u1: 1390, v1: 280 },
    { u0: 1460, v0: 80, u1: 1940, v1: 190 }, { u0: 1550, v0: 370, u1: 1810, v1: 550 },
  ]) ctx.obstacle(rectangleFootprint(b));
  // micro-props: rugs, plants, cushions, lamps on every room floor
  const micro = (u: number, v: number, kind: number) => ctx.floorProp({ u0: u - 27, v0: v - 27, u1: u + 27, v1: v + 27 }, (g) => {
    const f = P(u, v);
    if (kind === 0) { g.ellipse(f.x, f.y, 46, 17).fill(0xfef08a).stroke({ width: LW, color: INK }); g.ellipse(f.x, f.y, 30, 10).stroke({ width: INNER, color: INK, alpha: 0.7 }); g.ellipse(f.x, f.y, 14, 5).stroke({ width: INNER, color: INK, alpha: 0.6 }); }
    else if (kind === 1) { isoBox(g, u - 14, v - 14, 28, 28, 22, lit(0xb7791f)); const a = P(u, v, 22); for (let i = 0; i < 5; i++) g.ellipse(a.x + (i - 2) * 9, a.y - 14 - (i % 2) * 10, 7, 14).fill(0x2e8b57).stroke({ width: INNER, color: INK }); }
    else if (kind === 2) { isoBox(g, u - 24, v - 24, 48, 48, 14, lit(BLUE)); const a = P(u, v, 14); g.roundRect(a.x - 17, a.y - 12, 34, 14, 6).fill(0xffffff).stroke({ width: INNER, color: INK }); g.moveTo(a.x - 10, a.y - 5).lineTo(a.x + 10, a.y - 5).stroke({ width: INNER, color: INK, alpha: 0.6 }); }
    else { isoBox(g, u - 5, v - 5, 10, 10, 90, lit(0x6b7280)); const a = P(u, v, 90); g.poly([a.x - 22, a.y, a.x + 22, a.y, a.x + 14, a.y - 28, a.x - 14, a.y - 28]).fill(0xfef08a).stroke({ width: LW, color: INK, join: 'round' }); g.moveTo(a.x - 10, a.y - 14).lineTo(a.x + 10, a.y - 14).stroke({ width: INNER, color: INK, alpha: 0.6 }); }
  });
  ROOMS.forEach((rm, ri) => { for (let i = 0; i < 8; i++) { const u = rm.rect.u0 + 50 + ctx.r() * (rm.rect.u1 - rm.rect.u0 - 100), v = rm.rect.v0 + 30 + ctx.r() * (rm.rect.v1 - rm.rect.v0 - 60); micro(u, v, (i + ri) % 4); } });
  // bedroom: wardrobe + nightstand (the bed itself is the live "bed" decoy)
  ctx.structure({ u0: 640, v0: 90, u1: 730, v1: 290 }, 'v', (g, { from, to, index }) => {
    isoBox(g, 640, from, 90, to - from, 300, lit(0xe9e3d6));
    if (index % 2 === 1) wallQuad(g, 'B', 730, from + 13, from + 19, 133, 161, 0x6b7280);
  });
  items.push({ k: depth(330, 140), draw: (g) => { isoBox(g, 200, 100, 80, 60, 70, lit(0xd2a679)); isoBox(g, 220, 110, 30, 30, 50, lit(YELLOW), 70); } });
  // living room: blue sofa, coffee table, bookcase, TV unit
  ctx.structure({ u0: 880, v0: 300, u1: 1140, v1: 450 }, 'u', (g, { from, to }) => {
    isoBox(g, from, 330, to - from, 120, 60, lit(BLUE));
    isoBox(g, from, 300, to - from, 40, 120, lit(shade(BLUE, 0.9)));
  });
  items.push({ k: depth(1060, 550), draw: (g) => isoBox(g, 960, 480, 100, 70, 30, lit(0xd2a679)) });
  ctx.structure({ u0: 1290, v0: 90, u1: 1380, v1: 270 }, 'v', (g, { from, to, index }) => {
    isoBox(g, 1290, from, 90, to - from, 300, lit(0xefe6d2));
    for (let t = 0; t < 4; t++) isoBox(g, 1300, from + 6, 32, to - from - 12, 38, lit([BLUE, YELLOW, 0xe63946, 0x2e8b57][(t + index) % 4]), 8 + t * 75);
  });
  ctx.structure({ u0: 1470, v0: 90, u1: 1930, v1: 180 }, 'u', (g, { from, to, index }) => {
    isoBox(g, from, 90, to - from, 90, 90, lit(0xe9e3d6));
    isoBox(g, from, 90, to - from, 90, 8, lit(0x6b7280), 90);
    if (index % 2 === 0) wallQuad(g, 'A', 180, from + 12, from + 28, 49, 53, 0xe5e7eb);
  });
  ctx.structure({ u0: 1560, v0: 380, u1: 1800, v1: 490 }, 'u', (g, { from, to }) => {
    isoBox(g, from, 380, to - from, 110, 80, lit(0xf4e3b1));
  });
  for (const u of [1600, 1680, 1760]) {
    ctx.obstacle(rectangleFootprint({ u0: u - 14, v0: 512, u1: u + 14, v1: 540 }));
    ctx.prop(depth(u + 14, 540), (g) => isoBox(g, u - 14, 512, 28, 28, 56, lit(YELLOW)));
  }
  // shoppers inside the room-boxes
  for (const [u, v] of [[420, 400], [1000, 520], [1650, 300]] as const) { const f = P(u, v); ctx.crowdChar(f.x, f.y, { poses: ['stand', 'gesture'], modes: ['F', 'P'] }); }
}

function warehouse(ctx: PaintCtx) {
  RACK_ROWS.forEach((v, i) => rack(ctx, RACK_U0, v, RACK_LEN, 11 + i));
  // checkout tills
  const items = sinkOf(ctx);
  for (let i = 0; i < 4; i++) {
    const u = 620 + i * 250, v = 2600;
    items.push({ k: depth(u + 130, v + 70), draw: (g) => { const f = P(u + 60, v + 30); shadowOval(g, f.x, f.y + 12, 90); isoBox(g, u, v, 130, 60, 60, lit(BLUE)); isoBox(g, u + 20, v + 10, 90, 40, 6, lit(0x2b2d35), 60); isoBox(g, u + 100, v + 8, 24, 20, 40, lit(0x9ca3af), 66); } });
  }
  ctx.obstacle(rectangleFootprint({ u0: 580, v0: 2570, u1: 1650, v1: 2690 }));
}

function restaurant(ctx: PaintCtx) {
  const items = sinkOf(ctx);
  // serving counter with trays of meatballs
  ctx.structure({ u0: 2300, v0: 1260, u1: 3400, v1: 1330 }, 'u', (g, { from, to, index }) => {
    const mid = (from + to) / 2;
    isoBox(g, from, 1260, to - from, 70, 80, lit(0xd2a679));
    isoBox(g, from, 1260, to - from, 70, 8, lit(0xefe6d2), 80);
    if (index % 2 === 0) wallQuad(g, 'A', 1330, mid - 9, mid + 9, 42, 46, 0xe5e7eb);
    if (index % 3 === 0) {
      const q = P(mid, 1295, 89);
      g.ellipse(q.x, q.y, 24, 10).fill(0xffffff).stroke({ width: INNER, color: INK });
      for (let m = -1; m <= 1; m++) g.circle(q.x + m * 8, q.y - 4, 6).fill(0x92400e).stroke({ width: INNER, color: INK });
    }
    if (index % 3 === 1) isoBox(g, mid - 5, 1290, 10, 10, 14, lit(index % 2 ? YELLOW : 0xffffff), 88);
  });
  // bistro tables with seated diners
  const tables: [number, number][] = [[2300, 1600], [2600, 1450], [2950, 1700], [3250, 1550], [2350, 2250], [3100, 2150], [3250, 1950], [2800, 2350]];
  tables.forEach(([u, v]) => {
    ctx.obstacle(rectangleFootprint({ u0: u - 60, v0: v - 60, u1: u + 60, v1: v + 60 }));
    items.push({ k: depth(u + 60, v + 60), draw: (g) => { const f = P(u, v); shadowOval(g, f.x, f.y + 10, 80); isoBox(g, u - 60, v - 60, 120, 120, 60, lit(0xefe6d2)); for (let m = 0; m < 4; m++) { const q = P(u - 30 + (m % 2) * 40, v - 20 + Math.floor(m / 2) * 40, 62); g.ellipse(q.x, q.y, 14, 6).fill(0xffffff).stroke({ width: INNER, color: INK }); g.circle(q.x - 3, q.y - 3, 4).fill(0x92400e); } } });
    for (const du of [-107, 107]) {
      const x = u + du;
      ctx.obstacle(rectangleFootprint({ u0: x - 27, v0: v - 25, u1: x + 27, v1: v + 25 }));
      const order = depth(x, v);
      items.push({ k: order, draw: (g) => {
        isoBox(g, x - 13, v - 15, 26, 30, 29, lit(0x687e83));
        isoBox(g, x - 27, v - 25, 54, 50, 7, lit(0x78949e), 29);
      } });
      seatGuest(ctx, x, v, 36, du > 0 ? 'left' : 'right', order + 0.1);
    }
  });
}

function setDressing(ctx: PaintCtx) {
  // Keeping these fixtures in the baked depth queue lets shoppers pass in front of them.
  ctx.structure({ u0: 332, v0: 171, u1: 600, v1: 339 }, 'u', (g, { from, to }) => {
    isoBox(g, from, 171, to - from, 168, 38, lit(0xa77954));
    isoBox(g, from, 175, to - from, 160, 24, lit(0xbfdbfe), 38);
    if (from === 332) isoBox(g, from + 6, 205, 39, 84, 14, lit(0xffffff), 62);
  });
  ctx.structure({ u0: 1040, v0: 1510, u1: 1160, v1: 1610 }, 'u', (g, { from, to }) => {
    isoBox(g, from, 1510, to - from, 10, 174, lit(BLUE));
    for (let i = 0; i < 3; i++) {
      isoBox(g, from, 1510, to - from, 100, 7, lit(YELLOW), i * 60 + 8);
      carton(g, from + 5, 1522, to - from - 10, 68, 36, i * 60 + 15);
    }
  });
  const bin = { u0: 2948, v0: 1434, u1: 3018, v1: 1498 };
  ctx.obstacle(rectangleFootprint(bin));
  ctx.prop(depth(bin.u1, bin.v1), (g) => {
    isoBox(g, bin.u0, bin.v0, 70, 64, 66, lit(0xdc2626));
    isoBox(g, bin.u0, bin.v0, 70, 64, 12, lit(0xffb703), 66);
    isoBox(g, 2964, 1459, 38, 14, 2, lit(0x342721), 78);
  });
  ctx.floorProp({ u0: 1278, v0: 278, u1: 1322, v1: 322 }, (g) => {
    isoBox(g, 1278, 278, 44, 44, 8, lit(0x57534e));
    isoBox(g, 1296, 296, 8, 8, 110, lit(0x57534e), 8);
    isoCylinder(g, 1300, 300, 22, 42, lit(0xfef08a), 118, 28);
  });
}

function clutter(ctx: PaintCtx) {
  const { r, W, H } = ctx;
  let trolleys = 0, bags = 0;
  for (let guard = 0; (trolleys < 34 || bags < 46) && guard < 3000; guard++) {
    const x = 80 + r() * (W - 160), y = 420 + r() * (H - 470), q = unproject(x, y);
    if (q.u < 150 || q.v < 150 || !ctx.isWalkable(q.u, q.v) || ctx.nearWalkway(x, y, 40) || !ctx.clear(x, y, 80)) continue;
    const { u, v } = q;
    if (trolleys < 34 && (bags >= 46 || r() < 0.45)) {
      const n = 1 + Math.floor(r() * 3);
      if (ctx.floorProp({ u0: u - 54, v0: v - 30, u1: u + 50, v1: v + 30 }, (g) => trolley(g, u, v, n))) trolleys++;
    } else {
      const scale = 0.8 + r() * 0.33;
      const pad = 24 * scale;
      if (ctx.floorProp({ u0: u - pad, v0: v - pad, u1: u + pad, v1: v + pad }, (g) => blueBag(g, x, y, scale))) bags++;
    }
  }
  for (const [u, v] of [[1050, 1180], [1100, 1930], [250, 1500], [900, 2480]] as const) {
    const f = P(u, v);
    ctx.floorProp({ u0: u - 28, v0: v - 28, u1: u + 28, v1: v + 28 }, (g) => drawPlant(g, f.x, f.y - 63, 0.9));
  }
}

/* ---------------- landmarks ---------------- */

function landmarks(ctx: PaintCtx) {
  const items = sinkOf(ctx);
  // giant plate of meatballs
  const centre = P(2625, 1900);
  ctx.prop(depth(2625, 1900) - 250, (g) => shadowOval(g, centre.x, centre.y + 20, 230));
  ctx.curvedStructure(ellipseFootprint(2625, 1900, 172, 172), (g) => {
    const ring = (z: number, rx: number, rv: number) => Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2, q = P(2625 + Math.cos(a) * rx, 1900 + Math.sin(a) * rv, z); return [q.x, q.y]; }).flat();
    isoCylinder(g, 2625, 1900, 170, 16, lit(0xffffff), 0, 164); g.poly(ring(18, 120, 120)).fill(0xf3f4f6).stroke({ width: INNER, color: INK });
    for (const [du, dv, z] of [[-60, -40, 22], [50, -50, 22], [-20, 40, 22], [70, 30, 22], [0, -5, 66], [-50, 10, 60]] as const) { const q = P(2625 + du, 1900 + dv, z + 40); g.circle(q.x, q.y, 40).fill(0x92400e).stroke(stroke); g.circle(q.x - 14, q.y - 12, 8).fill(0xb45309); g.circle(q.x + 12, q.y + 8, 6).fill(0x78350f); }
    const t = P(2625, 1900, 170); g.rect(t.x - 3, t.y - 40, 6, 60).fill(0xfef3c7).stroke({ width: INNER, color: INK }); // giant toothpick
    for (let i = 0; i < 4; i++) { const q = P(2625 + 90 + i * 14, 1900 - 80 + i * 40, 24); g.circle(q.x, q.y, 11).fill(0xc2255c).stroke({ width: INNER, color: INK }); } // lingonberry jam
  });
  // giant floor lamp
  items.push({ k: depth(1720, 840), draw: (g) => {
    const b = P(1620, 740); shadowOval(g, b.x, b.y + 16, 110);
    isoBox(g, 1560, 680, 120, 120, 14, lit(0x6b7280)); isoBox(g, 1612, 732, 16, 16, 380, lit(0x9ca3af), 14);
    isoCylinder(g, 1620, 740, 52, 90, lit(0xfef08a), 394, 78);
  } });
  // giant flat-pack carton with a huge Allen key
  items.push({ k: depth(900, 2420), draw: (g) => {
    const b = P(730, 2310); shadowOval(g, b.x, b.y + 16, 200);
    carton(g, 580, 2230, 300, 160, 130);
    // flat-pack face details: assembly diagram, screw icons, barcode, seams, arrow (1.25px)
    for (let i = 0; i < 4; i++) { g.context.save().setTransform(wallPlane('A', 2390, 640 + i * 60, 66)); g.rect(-12, -10, 24, 20).fill(0xffffff).stroke({ width: INNER, color: INK }); g.circle(0, 0, 4).stroke({ width: INNER, color: INK }); g.moveTo(-8, 7).lineTo(8, 7).stroke({ width: INNER, color: INK, alpha: 0.6 }); g.context.restore(); }
    for (let i = 0; i < 12; i++) { const b0 = P(780 + (i % 4) * 4, 2390, 30 + i * 3); g.moveTo(b0.x, b0.y).lineTo(b0.x + 3 + (i % 3), b0.y).stroke({ width: INNER, color: INK }); }
    for (const d of [1, 2]) { const a = P(580 + d * 100, 2390, 10), b = P(580 + d * 100, 2390, 118); g.moveTo(a.x, a.y).lineTo(b.x, b.y).stroke({ width: INNER, color: INK, alpha: 0.5 }); }
    const ar = P(700, 2230, 125); g.poly([ar.x, ar.y - 16, ar.x + 18, ar.y, ar.x + 7, ar.y, ar.x + 7, ar.y + 16, ar.x - 7, ar.y + 16, ar.x - 7, ar.y, ar.x - 18, ar.y]).fill(YELLOW).stroke({ width: INNER, color: INK, join: 'round' });
    const a = P(850, 2330, 150), c = P(850, 2330, 380), d = P(930, 2330, 380);
    for (const [w, col] of [[16, INK], [10, 0xcbd5e1]] as const) { g.moveTo(a.x, a.y).lineTo(c.x, c.y).lineTo(d.x, d.y).stroke({ width: w, color: col, join: 'round', cap: 'round' }); }
  } });
  // giant blue bag
  items.push({ k: depth(2650, 760), draw: (g) => { const f = P(2525, 640); blueBag(g, f.x, f.y, 4.2); } });
}

/* ---------------- blueprint ---------------- */

const TOPS = ['#0058A3', '#FFDA1A', '#FFFFFF', '#1E3A8A', '#F4C430', '#7FB3D5', '#D9534F', '#2E8B57', '#F5E6C8', '#6B4E9E', '#E67E22', '#2F4B6E'];
const TROUSERS = ['#2F4B6E', '#3B3F4A', '#B9A07A', '#2B2D35', '#5B6B54', '#7A4B3A'];

const ikeaVisuals: LiveVisuals = {
  drawBonus(id, g) {
    if (id === 'dignity') {
      g.poly([-22, -10, 8, -18, 24, -4, 18, 14, -4, 20, -20, 12]).fill(0xfbcfe8).stroke(stroke);
      g.circle(-6, -2, 2.8).fill(INK).circle(8, -2, 2.8).fill(INK);
      g.moveTo(-6, 9).quadraticCurveTo(1, 3, 8, 9).stroke({ width: 2.4, color: INK, join: 'round', cap: 'round' });
      g.circle(14, 6, 2.5).fill(0x38bdf8);
    } else if (id === 'allen-key') {
      for (const [w, col] of [[7, INK], [3.4, 0xd1d5db]] as const) g.moveTo(-22, -22).lineTo(-22, 20).lineTo(24, 20).stroke({ width: w, color: col, join: 'round', cap: 'round' });
    } else { // meatball with a toothpick
      g.circle(0, 0, 22).fill(0x92400e).stroke(stroke);
      g.circle(-6, -6, 4).fill(0xb45309).circle(8, 6, 3).fill(0x78350f);
      g.rect(-2, -34, 4, 16).fill(0xfef3c7).stroke({ width: INNER, color: INK });
    }
  },
  drawDecoy() {},
  extra(id) {
    if (id !== 'couple') return null;
    const wrap = liveChar(charSpec(31, POSE_SETS.gesture[0], 'F', { top: '#D9534F', scale: 1.05 }), -46, 30);
    wrap.addChild(liveChar(charSpec(32, POSE_SETS.gesture[0], 'F', { top: '#0058A3', scale: 1.05, flip: true }), 46, 30));
    return wrap;
  },
  drawOccluder(g, x, y) {
    const floorX = x + 78 + WAREHOUSE_STACK_X, floorY = y - 34 + WAREHOUSE_STACK_Y;
    const { u, v } = unproject(floorX, floorY);
    carton(g, u - 48, v - 39, 96, 78, 34);
    carton(g, u - 46, v - 36, 82, 72, 32, 34, 0xc8975a);
    carton(g, u - 43, v - 31, 62, 62, 31, 66);
  },
};

export function ikeaBlueprint(): SceneBlueprint {
  const target = P(WAREHOUSE_TARGET.u, WAREHOUSE_TARGET.v, WAREHOUSE_TARGET.z);
  const x = target.x + WAREHOUSE_STACK_X, y = target.y + WAREHOUSE_STACK_Y;
  const { u, v } = unproject(x, y);
  return {
    bakedOccluder: {
      footprint: rectangleFootprint({ u0: u - 48, v0: v - 39, u1: u + 48, v1: v + 39 }),
      depth: depth(u + 48, v + 39),
      paintShadow: (g) => shadowOval(g, x, y + 6, 76),
    },
    id: 'ikea', targetTint: 0xeef4ff,
    environmentMode: 'walled',
    densityWall: 40,
    style: { ...DEFAULT_STYLE },
    world: { width: 4096, height: 2732 },
    shadowTint(x, y) {
      const { u, v } = unproject(x, y);
      if (inside(u, v, SHOWROOM)) return 0xe8d6b3;
      if (inside(u, v, RESTAURANT)) return 0xffe27a;
      return 0xb6bcc6;
    },
    floorOrigin: WALL,
    backdrop,
    walkablePolygon: floorBoundary(4096, 2732, 60),
    floorZones: [
      { rect: SHOWROOM, tile: 'plain', colors: [0xe8d6b3, 0xdfcba4] },
      { rect: RESTAURANT, tile: 'checker', colors: [0xfff4c2, 0xffe27a] },
      { tile: 'plain', colors: [0xb6bcc6, 0xaab1bc] },
    ],
    walls: [
      { plane: 'A', at: WALL, from: WALL, to: 3800, height: WALL_H, face: BLUE, base: 0x00417a, wainscot: { color: YELLOW, height: 90 }, trim: YELLOW, cap: true, pillars: [{ pos: 760, w: 50, d: 40 }, { pos: 1420, w: 50, d: 40 }] },
      { plane: 'B', at: WALL, from: WALL, to: 3800, height: WALL_H, face: BLUE, base: 0x00417a, wainscot: { color: YELLOW, height: 90 }, trim: YELLOW, cap: true, pillars: [{ pos: 700, w: 50, d: 40 }, { pos: 2000, w: 50, d: 40 }] },
    ],
    // the Long Winding Path: blue and yellow arrows all the way round
    walkwaySpline: { points: [{ x: 150, y: 2600 }, { x: 1500, y: 2700 }, { x: 1800, y: 900 }, { x: 3900, y: 500 }], walkers: 44, decoration: 'arrows', arrowColors: [BLUE, YELLOW] },
    decor,
    landmarks: LANDMARKS.map((rect, i) => ({ id: ['meatball-plate', 'floor-lamp', 'flat-pack-allen-key', 'blue-bag'][i], rect, footprint: i === 0 ? ellipseFootprint(2625, 1900, 172, 172) : rectangleFootprint(rect), paint: i === 0 ? landmarks : () => {} })),
    props: [showrooms, warehouse, restaurant, setDressing, clutter],
    crowd: {
      archetypeWeights: { average: 6, stocky: 2, tall_lanky: 1.4, elderly: 1.2, child: 1.5 },
      wardrobe: { tops: TOPS, trousers: TROUSERS },
      heldProps: ['carry', 'phone'],
      camouflage: { rate: 0.05, colours: ['white', 'red', 'yellow'] },
      inkScale: 1.7,
    },
    queues: [
      { u: 2400, v: 1400, du: 70, dv: 0, n: 7, poses: ['stand', 'phone'] },
      { u: 660, v: 2700, du: 0, dv: 70, n: 5, poses: ['carry', 'stand'] },
      { u: 910, v: 2700, du: 0, dv: 70, n: 5, poses: ['carry', 'stand'] },
      { u: 1160, v: 2700, du: 0, dv: 70, n: 4, poses: ['carry', 'stand'] },
    ],
    rings: [
      { centre: { u: 2625, v: 1900 }, count: 36, rmin: 220, rmax: 420 },
      { centre: { u: 1620, v: 740 }, count: 22, rmin: 180, rmax: 360 },
    ],
    microStories: [
      { id: 'couple-argument', members: [{ du: 0, dv: 0, pose: 'gesture' }, { du: 90, dv: -10, pose: 'gesture', flip: true }] },
      { id: 'flat-pack-carry', members: [{ du: 0, dv: 0, pose: 'carry' }, { du: 80, dv: -20, pose: 'stand' }] },
      { id: 'lost-kids', members: [{ du: 0, dv: 0, pose: 'walk', archetype: 'child' }, { du: 50, dv: 20, pose: 'walk', archetype: 'child' }, { du: 120, dv: 0, pose: 'phone' }] },
      { id: 'meatball-sample', members: [{ du: 0, dv: 0, pose: 'gesture', archetype: 'elderly' }, { du: 70, dv: 10, pose: 'stand' }] },
      { id: 'lost-husband', members: [{ du: 0, dv: 0, pose: 'lean' }, { du: 80, dv: 0, pose: 'phone' }] },
      { id: 'trolley-push', members: [{ du: 0, dv: 0, pose: 'carry' }, { du: 70, dv: 0, pose: 'walk', archetype: 'child' }] },
    ],
    microStoryCount: 28,
    clusters: { count: 62, per: 8 },
    strays: 80,
    targetPlacement: {
      primary: WAREHOUSE_TARGET,
      bonus: { 'bird-sulker': { u: 3100, v: 2300 }, 'bird-fancier': { u: 1750, v: 520 }, 'bird-geometric': { u: 2840, v: 1800 } },
      decoys: { hotdog: { u: 3000, v: 1500, z: 40 }, couple: { u: 1400, v: 1800, z: 40 }, bed: { u: 450, v: 250, z: 40 }, shelf: { u: 1100, v: 1560, z: 60 }, lamp: { u: 1300, v: 300, z: 160 } },
    },
    visuals: ikeaVisuals,
  };
}

