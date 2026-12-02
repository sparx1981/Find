import { Graphics } from 'pixi.js';
import { P, depth, shade, unproject, wallQuad } from '../engine/iso';
import { rectangleFootprint } from '../engine/spatial';
import { box, caseBag, drum, fine, glassPane, gold, ink, ivory, lamp, line, navy, plane, rope, vehicle, vehicleSize } from './iso-fittings';
import { carton, chair, object, signBoard } from './moving-props';
import { distributeCast, panelWall, setActor, supportedHunt, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import { wallLabel } from './signs';
import type { PaintCtx, Rect, SceneBlueprint } from './schema';

const world = { width: 4096, height: 2732 };
const hall = { u0: 370, v0: 425, u1: 2510, v1: 2445 };
const walkable = ([[0, 0], [world.width, 0], [world.width, world.height], [0, world.height]] as const)
  .map(([x, y]) => unproject(x, y));
const cream = 0xe8d9be;
const plum = 0x805d73;
const red = 0xa35457;
const green = 0x697c55;
const wood = 0xbb9876;
const blue = 0x627c89;
const slate = 0x6f7279;
const drinks = [0x9c6d4d, 0x8a4257, 0x698865, 0xb98749, 0xc5a988];
const floorHeight = 12;
const headTableDeck = 92;
const bandDeck = 56;

function actor(ctx: PaintCtx, sheet: 3 | 4, cell: number, u: number, v: number,
  { z = floorHeight, seat = false, left = false }: { z?: number; seat?: boolean; left?: boolean } = {}) {
  const p = P(u, v, z);
  const spec = ctx.director.next(p.x, p.y, { poses: [seat ? 'sit' : 'gesture'], modes: ['P'], expression: 'stressed', scale: 1, flip: left });
  ctx.supportedChar(p.x, p.y, { ...spec, authoredFilename: `sheet-0${sheet}-${cell}.webp`, supported: seat, noShadow: z > floorHeight || seat },
    depth(u, v) + (seat ? 42 : 0));
}

function railWall(ctx: PaintCtx, axis: 'A' | 'B', at: number, from: number, to: number, h = 51) {
  const rect = axis === 'A' ? { u0: from, v0: at, u1: to, v1: at + 8 } : { u0: at, v0: from, u1: at + 8, v1: to };
  ctx.structure(rect, axis === 'A' ? 'u' : 'v', (g, section) =>
    panelWall(g, axis, at, section.from, section.to, 0, h, cream, wood));
}

function doorway(ctx: PaintCtx, u: number, v: number, width: number) {
  for (const b of [v, v + width]) {
    object(ctx, u, b - 10, 23, 20, g => box(g, u, b - 10, 23, 20, 149, wood));
  }
  ctx.prop(depth(u + 22, v + width) + 1, g => box(g, u, v - 8, 23, width + 17, 21, wood, 143));
}

function layout(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics());
  g.rect(0, 0, ctx.W, ctx.H).fill(0xc3b7a9);
  tiledDeck(g, { u0: -1260, v0: -1260, u1: 4480, v1: 4480 }, -8, 0xbdb7ad, 113);
  tiledDeck(g, { u0: 245, v0: 340, u1: 2577, v1: 2520 }, -1, 0xa99a86, 94);
  tiledDeck(g, hall, floorHeight, 0xd6bda1, 81);
  tiledDeck(g, { u0: 1120, v0: 779, u1: 2085, v1: 1175 }, floorHeight + .5, 0xb69577, 51);
  tiledDeck(g, { u0: 386, v0: 1370, u1: 685, v1: 2340 }, floorHeight + .5, 0xcaac98, 71);
  tiledDeck(g, { u0: 2110, v0: 1045, u1: 2480, v1: 1650 }, floorHeight + .5, 0xb9bba7, 66);
  tiledDeck(g, { u0: 30, v0: 2715, u1: 3750, v1: 3110 }, -5, 0x8b8988, 115);
  tiledDeck(g, { u0: 3260, v0: -260, u1: 3650, v1: 3250 }, -5, 0x878887, 113);
  tiledDeck(g, { u0: 750, v0: -1020, u1: 2450, v1: -337 }, -5, 0x90918d, 110);
  tiledDeck(g, { u0: -540, v0: 641, u1: 303, v1: 1440 }, -4, 0xb0b3a0, 84);
  tiledDeck(g, { u0: 970, v0: 3150, u1: 1890, v1: 4120 }, -4, 0xaeb09a, 86);
  tiledDeck(g, { u0: 1650, v0: 3340, u1: 2250, v1: 3744 }, -4, 0xb5b3a1, 81);
  tiledDeck(g, { u0: 3660, v0: 1070, u1: 4080, v1: 2050 }, -4, 0xb6ac99, 88);
  for (let u = 450; u < 3120; u += 176) line(g, P(u, 2940, -4), P(u + 70, 2940, -4), ivory, 4);
  for (let v = 155; v < 2300; v += 177) line(g, P(3455, v, -4), P(3455, v + 79, -4), ivory, 4);
  for (let v = 1710; v < 1876; v += 24) line(g, P(3280, v, -4), P(3625, v, -4), ivory, 7);
  for (let u = 1090; u < 2180; u += 213) line(g, P(u, -559, -4), P(u, -416, -4), ivory, 2.5);
  // The rear and left walls frame the cutaway. Leave walkable openings at both ends.
  ctx.fixture({ u0: 370, v0: 425, u1: 2510, v1: 432 }, wall => {
    panelWall(wall, 'A', 425, 370, 2510, floorHeight, 193, cream, wood);
    for (const u of [444, 687, 2045, 2290]) glassPane(wall, u, 425.8, 134, 67, 93);
    for (const [a, b] of [[797, 1328], [1360, 2034]]) {
      for (let u = a, i = 0; u < b; u += 18, i++) {
        wallQuad(wall, 'A', 426, u, Math.min(b, u + 18), 51 + i % 3 * 3, 235, i % 2 ? red : shade(red, .8), 1, false);
      }
    }
  });
  panelWall(g, 'B', 370, 425, 1030, floorHeight, 170, 0xe3cfb5, wood);
  panelWall(g, 'B', 370, 1178, 2445, floorHeight, 170, 0xe3cfb5, wood);
  for (const v of [570, 815, 1270, 1490, 1720, 1980, 2200]) {
    wallQuad(g, 'B', 370.8, v, v + 91, 63, 140, 0x9e815c);
    wallQuad(g, 'B', 371.4, v + 5, v + 86, 68, 135, cream, 1, false);
    wallQuad(g, 'B', 372, v + 14, v + 77, 78, 124, [plum, blue, green][v % 3], 1, false);
  }
  doorway(ctx, 375, 1039, 129);
  wallLabel(ctx.overlay, 'EXIT', 'B', 400, 1050, 1157, 160, 29, navy);
  railWall(ctx, 'A', 2445, 370, 1330);
  railWall(ctx, 'A', 2445, 1492, 2510);
  railWall(ctx, 'B', 2510, 425, 1490);
  railWall(ctx, 'B', 2510, 1710, 2445);
  doorway(ctx, 2510, 1508, 179);
  wallLabel(ctx.overlay, 'GUEST LIST', 'B', 2535, 1516, 1678, 155, 26, navy);
}

function goblet(g: Graphics, u: number, v: number, z: number, color = 0x91495d) {
  drum(g, u, v, 4, 2, slate, z);
  drum(g, u, v, 1.5, 7, 0xb0aca3, z + 2);
  drum(g, u, v, 4, 7, color, z + 9);
}

function bottle(g: Graphics, u: number, v: number, z: number, color: number) {
  drum(g, u, v, 5, 16, color, z);
  drum(g, u, v, 2.5, 7, shade(color, .72), z + 16);
  const p = P(u, v + 4, z + 8);
  g.ellipse(p.x, p.y, 2.7, 3.1).fill(ivory);
}

function placeSetting(g: Graphics, u: number, v: number, z: number, color: number) {
  drum(g, u, v, 11, 2, ivory, z);
  drum(g, u, v, 7, 1, 0xd1c5ae, z + 2);
  line(g, P(u - 15, v - 8, z + 1), P(u - 15, v + 9, z + 1), slate, 1.5);
  box(g, u + 14, v - 5, 9, 14, 2, color, z);
  goblet(g, u + 10, v - 15, z);
}

function flowers(g: Graphics, u: number, v: number, z: number, color: number) {
  drum(g, u, v, 8, 13, green, z);
  for (const [a, b, h] of [[-8, 3, 22], [4, -4, 30], [7, 6, 25], [-2, -6, 32]]) {
    line(g, P(u, v, z + 10), P(u + a, v + b, z + h), green, 2);
    const p = P(u + a, v + b, z + h);
    g.circle(p.x, p.y, 5).fill(color).stroke(fine);
    g.circle(p.x + 1, p.y, 1.6).fill(gold);
  }
}

function skirtedTable(g: Graphics, u: number, v: number, w: number, d: number, z: number, height = 70) {
  box(g, u, v, w, d, height, ivory, z);
  for (let a = u + 8; a < u + w - 4; a += 14) {
    line(g, P(a, v + d + .5, z + 8 + a % 7), P(a - 2, v + d + .5, z + height - 10), 0xa59682);
  }
  for (let b = v + 8; b < v + d - 4; b += 14) {
    line(g, P(u + w + .5, b, z + 7 + b % 7), P(u + w + .5, b - 2, z + height - 10), 0xa59682);
  }
}

function spilledWine(g: Graphics, u: number, v: number, z: number, length: number) {
  const p = P(u, v, z);
  g.moveTo(p.x - length / 2, p.y - 2).quadraticCurveTo(p.x - length / 2, p.y - 13, p.x - 6, p.y - 8)
    .quadraticCurveTo(p.x + length / 2, p.y - 14, p.x + length / 2, p.y + 4)
    .quadraticCurveTo(p.x + 19, p.y + 17, p.x - 13, p.y + 6)
    .quadraticCurveTo(p.x - length / 2, p.y + 9, p.x - length / 2, p.y - 2).fill(0x914e63);
  for (const [x, y, r] of [[-length / 2 - 8, -6, 3], [length / 2 + 10, 8, 4], [-11, 12, 3], [16, -10, 2.5]]) {
    g.ellipse(p.x + x, p.y + y, r, r * .65).fill(red);
  }
}

function diningTable(ctx: PaintCtx, u: number, v: number, w: number, color: number, accident = false) {
  const d = 106;
  const top = floorHeight + 70;
  ctx.fixture({ u0: u, v0: v, u1: u + w, v1: v + d }, g => {
    skirtedTable(g, u, v, w, d, floorHeight);
    for (let a = u + 34; a + 24 < u + w; a += 77) {
      placeSetting(g, a, v + 29, top, color);
      placeSetting(g, a, v + 81, top, color);
      if (!accident || a > u + 125) {
        flowers(g, a, v + 55, top, color);
      }
    }
    if (accident) {
      spilledWine(g, u + 55, v + 46, top + 1, 95);
      for (const [a, b] of [[u + 20, v + 34], [u + 54, v + 75], [u + 91, v + 64]]) {
        line(g, P(a - 5, b - 2, top + 3), P(a + 4, b + 6, top + 3), slate, 2);
        const p = P(a, b, top + 2);
        g.ellipse(p.x + 8, p.y + 3, 7, 3.5).fill(0x996a75).stroke(fine);
      }
    }
  });
  for (let a = u + 29, i = 0; a + 42 < u + w; a += 77, i++) {
    const b = v + (i % 2 ? d + 19 : -52);
    object(ctx, a, b, 45, 45, g => chair(g, a, b, cream, floorHeight));
    if ((i + (accident ? 1 : 0)) % 3 !== 2) {
      seatGuest(ctx, a + 24, b + 23, floorHeight + 39, i % 2 ? 'left' : 'right', depth(a + 42, b + 43) + .2);
    }
  }
}

function banquet(ctx: PaintCtx) {
  diningTable(ctx, 907, 1270, 317, plum, true);
  diningTable(ctx, 515, 1005, 227, red);
  diningTable(ctx, 1895, 1760, 271, plum);
  diningTable(ctx, 1640, 2075, 303, red);
  diningTable(ctx, 1150, 2200, 281, green);
  diningTable(ctx, 2150, 2220, 245, plum);
  const g = ctx.ground.addChild(new Graphics());
  spilledWine(g, 980, 1410, floorHeight + 1, 56);
  spilledWine(g, 1740, 2240, floorHeight + 1, 30);
  actor(ctx, 3, 3, 823, 1358);
  signBoard(ctx, 1540, 2174, 113, 'TABLE NINE', plum, ivory);
}

function cake(ctx: PaintCtx) {
  signBoard(ctx, 1319, 1390, 166, 'DOMINO EFFECT', red, ivory);
  object(ctx, 1420, 1530, 139, 139, g => {
    drum(g, 1489, 1599, 66, 65, ivory, floorHeight);
    for (let a = -33; a <= 122; a += 13) {
      const angle = a * Math.PI / 180;
      const u = 1489 + 65 * Math.cos(angle), v = 1599 + 65 * Math.sin(angle);
      line(g, P(u, v, floorHeight + 6), P(u, v, floorHeight + 57), 0xaf9e8c);
    }
    drum(g, 1489, 1599, 61, 4, 0xc1a77a, floorHeight + 65);
    const radii = [51, 44, 35, 30, 22, 15];
    const tier = [29, 25, 25, 22, 19, 17];
    let z = floorHeight + 69;
    for (let i = 0; i < radii.length; i++) {
      const u = 1489 + i * 13, v = 1599 - i * 5;
      const r = radii[i];
      drum(g, u, v, r, 5, i % 2 ? 0xad798a : 0xc98385, z);
      drum(g, u, v, r, tier[i] - 5, i % 2 ? 0xf4dfce : ivory, z + 5);
      const p = P(u, v, z + tier[i] - 6);
      for (let f = -r; f < r - 4; f += 11) {
        const y = Math.sqrt(Math.max(0, r ** 2 - f ** 2)) * .46;
        g.moveTo(p.x + f, p.y + y).quadraticCurveTo(p.x + f + 4, p.y + y + 5, p.x + f + 9, p.y + y)
          .stroke({ ...fine, color: red, width: 1.8 });
      }
      z += tier[i];
    }
    flowers(g, 1558, 1571, z, red);
  });
  actor(ctx, 3, 1, 1598, 1509, { left: true });
  actor(ctx, 3, 2, 1726, 1587, { left: true });
  setActor(ctx, 1312, 1610, 0, { poses: ['gesture'], expression: 'surprised' }, 25);
  for (const [u, v] of [[1461, 1492], [1540, 1704], [1495, 1742]]) {
    object(ctx, u, v, 19, 16, g => {
      box(g, u, v, 19, 16, 14, 0xe3be92, floorHeight);
      box(g, u, v, 19, 16, 3, 0xd18c91, floorHeight + 14);
    });
  }
}

type IsoPoint = readonly [u: number, v: number];

function velvetPath(ctx: PaintCtx, points: readonly IsoPoint[]) {
  for (const [i, [u, v]] of points.entries()) {
    if (i === 0) {
      object(ctx, u - 9, v - 9, 18, 18, g => stanchion(g, u, v));
      continue;
    }
    const [a, b] = points[i - 1];
    const rect = { u0: Math.min(a, u) - 4, v0: Math.min(b, v) - 4, u1: Math.max(a, u) + 4, v1: Math.max(b, v) + 4 };
    const alongU = a !== u;
    ctx.structure(rect, alongU ? 'u' : 'v', (g, { from, to, index, count }) => {
      const first = from + (index === 0 ? 4 : 0);
      const last = to - (index === count - 1 ? 4 : 0);
      rope(g, alongU ? P(first, v, 63) : P(u, first, 63), alongU ? P(last, v, 63) : P(u, last, 63), 10, red);
    });
    object(ctx, u - 9, v - 9, 18, 18, g => stanchion(g, u, v));
  }
}

function stanchion(g: Graphics, u: number, v: number) {
  drum(g, u, v, 9, 6, navy);
  drum(g, u, v, 2.8, 57, 0xa48751, 6);
  drum(g, u, v, 4.5, 5, gold, 63);
}

function bar(ctx: PaintCtx) {
  signBoard(ctx, 448, 1550, 170, 'REFRESHMENT BAR', plum, ivory);
  ctx.structure({ u0: 427, v0: 1550, u1: 468, v1: 1970 }, 'v', (g, { from, to }) => {
    box(g, 427, from, 9, to - from, 143, wood, floorHeight);
    for (const h of [30, 69, 108]) {
      box(g, 432, from, 36, to - from, 4, shade(wood, .81), h + floorHeight);
      for (let v = from + 10; v < to - 8; v += 14) bottle(g, 453, v, h + floorHeight + 4, drinks[Math.floor(v / 14 + h) % drinks.length]);
    }
  });
  ctx.structure({ u0: 528, v0: 1560, u1: 599, v1: 1920 }, 'v', (g, { from, to }) => {
    box(g, 528, from, 71, to - from, 80, wood, floorHeight);
    box(g, 523, from, 80, to - from, 5, plum, floorHeight + 80);
    for (let v = from + 19; v < to - 9; v += 30) {
      goblet(g, 577, v, 97);
      if (v % 2) bottle(g, 548, v + 5, 97, drinks[Math.floor(v / 30) % drinks.length]);
    }
  });
  for (const v of [1583, 1750, 1875]) {
    setActor(ctx, 497, v, floorHeight, { poses: ['carry'], expression: 'stressed' }, 22);
  }
  velvetPath(ctx, [[681, 1586], [681, 1724], [681, 1862], [681, 2000], [797, 2000], [912, 2000],
    [912, 1862], [912, 1747], [1032, 1747], [1150, 1747], [1150, 1880], [1150, 2015]]);
  signBoard(ctx, 760, 1490, 106, 'CASH ONLY', plum, ivory);
}

function chafingDish(g: Graphics, u: number, v: number, fire: boolean) {
  box(g, u + 6, v + 4, 46, 30, 8, navy, 82);
  box(g, u, v, 57, 38, 13, slate, 90);
  box(g, u + 4, v + 3, 49, 32, 5, fire ? red : 0xa3a7a5, 103);
  box(g, u + 20, v + 16, 17, 5, 4, navy, 108);
  if (!fire) return;
  const p = P(u + 34, v + 19, 105);
  g.ellipse(p.x, p.y - 10, 24, 22).fill({ color: 0xf3a060, alpha: .28 });
  g.moveTo(p.x - 12, p.y).quadraticCurveTo(p.x - 20, p.y - 13, p.x - 10, p.y - 30)
    .quadraticCurveTo(p.x - 8, p.y - 15, p.x - 3, p.y - 18)
    .quadraticCurveTo(p.x + 9, p.y - 27, p.x + 2, p.y - 48)
    .quadraticCurveTo(p.x + 21, p.y - 31, p.x + 14, p.y - 18)
    .quadraticCurveTo(p.x + 21, p.y - 24, p.x + 23, p.y - 30)
    .quadraticCurveTo(p.x + 25, p.y - 5, p.x + 12, p.y + 4)
    .quadraticCurveTo(p.x, p.y + 10, p.x - 12, p.y).fill(0xd45a37).stroke(fine);
  g.moveTo(p.x - 5, p.y + 2).quadraticCurveTo(p.x - 9, p.y - 9, p.x + 5, p.y - 27)
    .quadraticCurveTo(p.x + 3, p.y - 11, p.x + 16, p.y - 13)
    .quadraticCurveTo(p.x + 9, p.y + 7, p.x - 5, p.y + 2).fill(0xf6b14c);
  for (const [x, y] of [[-21, -25], [17, -44], [-2, -56]]) g.circle(p.x + x, p.y + y, 2.5).fill(gold);
}

function buffet(ctx: PaintCtx) {
  signBoard(ctx, 2160, 1036, 140, 'HOT BUFFET', red, ivory);
  signBoard(ctx, 2378, 1700, 136, 'OUT OF ORDER', red, ivory);
  for (const u of [2190, 2400]) {
    ctx.structure({ u0: u, v0: 1110, u1: u + 68, v1: 1596 }, 'v', (g, { from, to, index }) => {
      skirtedTable(g, u, from, 68, to - from, floorHeight);
      chafingDish(g, u + 6, (from + to) / 2 - 19, (index + (u === 2190 ? 1 : 0)) % 3 === 1);
    });
  }
  velvetPath(ctx, [[2118, 1150], [2118, 1270], [2118, 1390], [2118, 1510]]);
  for (const [u, v] of [[2330, 1193], [2310, 1447], [2250, 1646]]) {
    setActor(ctx, u, v, floorHeight, { poses: ['gesture'], expression: 'surprised' }, 21);
  }
  object(ctx, 2340, 1644, 28, 27, g => {
    drum(g, 2354, 1656, 9, 37, 0xad5546, floorHeight);
    drum(g, 2354, 1656, 4, 7, navy, floorHeight + 37);
    line(g, P(2354, 1656, 54), P(2364, 1657, 53), navy, 2.7);
  });
}

function receptionDetails(ctx: PaintCtx) {
  diningTable(ctx, 435, 2200, 157, plum);
  diningTable(ctx, 2275, 717, 154, red);
  signBoard(ctx, 2160, 603, 139, 'GIFTS & CARDS', plum, ivory);
  object(ctx, 2325, 540, 95, 70, g => {
    skirtedTable(g, 2325, 540, 95, 70, floorHeight);
    for (const [u, v, color] of [[2333, 553, plum], [2356, 576, red], [2388, 554, green]]) {
      box(g, u, v, 24, 25, 21, color, 82);
      line(g, P(u + 1, v + 12, 103.5), P(u + 23, v + 12, 103.5), ivory, 3);
      line(g, P(u + 12, v + 1, 103.5), P(u + 12, v + 24, 103.5), ivory, 3);
    }
  });
  object(ctx, 469, 2072, 37, 39, g => {
    drum(g, 485, 2090, 18, 23, slate, floorHeight);
    for (const [i, color] of drinks.entries()) bottle(g, 476 + i * 4, 2088 + i % 2 * 7, 29, color);
  });
}

function riser(ctx: PaintCtx, r: Rect, z: number, color: number) {
  ctx.obstacle(rectangleFootprint(r));
  // Put the deck behind its performers but in front of the back wall.
  ctx.structure({ ...r, v1: r.v0 + 42 }, 'u', (g, { from, to }) => {
    plane(g, [{ u: from, v: r.v0, z }, { u: to, v: r.v0, z }, { u: to, v: r.v1, z }, { u: from, v: r.v1, z }], color, false);
    for (let v = r.v0 + 15; v < r.v1 - 8; v += 24) line(g, P(from, v, z), P(to, v, z), shade(color, .78));
  });
  ctx.structure({ ...r, v0: r.v1 - 4 }, 'u', (part, { from, to }) => {
    wallQuad(part, 'A', r.v1 + .2, from, to, floorHeight, z, shade(color, .79), 1, false);
    line(part, P(from, r.v1, z), P(to, r.v1, z));
    line(part, P(from, r.v1, floorHeight), P(to, r.v1, floorHeight));
  });
  ctx.structure({ ...r, u0: r.u1 - 4 }, 'v', (part, { from, to }) => {
    wallQuad(part, 'B', r.u1 + .2, from, to, floorHeight, z, shade(color, .84), 1, false);
    line(part, P(r.u1, from, z), P(r.u1, to, z));
    line(part, P(r.u1, from, floorHeight), P(r.u1, to, floorHeight));
  });
}

function speaker(ctx: PaintCtx, u: number, v: number, z: number) {
  object(ctx, u, v, 47, 48, g => {
    box(g, u, v, 47, 48, 100, slate, z);
    wallQuad(g, 'B', u + 47.5, v + 4, v + 44, z + 5, z + 95, 0x39393f);
    for (const h of [24, 58, 82]) {
      const p = P(u + 48, v + 24, z + h);
      g.ellipse(p.x, p.y, 11, h === 82 ? 8 : 13).fill(0x222833).stroke(fine);
      g.ellipse(p.x, p.y, 5, 5).fill(slate).stroke(fine);
    }
  });
}

function stage(ctx: PaintCtx) {
  riser(ctx, { u0: 810, v0: 447, u1: 1310, v1: 721 }, headTableDeck, 0xab9d9e);
  riser(ctx, { u0: 1375, v0: 447, u1: 2020, v1: 739 }, bandDeck, 0xa18779);
  for (const [u, v, h] of [[1195, 721, headTableDeck], [1860, 739, bandDeck]]) {
    object(ctx, u, v, 107, 73, g => {
      for (let i = 2; i >= 0; i--) {
        box(g, u, v + (2 - i) * 22, 106, 25, (h - floorHeight) / 3 * (i + 1) - 4, slate, floorHeight);
      }
    });
  }
  signBoard(ctx, 1385, 786, 158, 'DANCE FLOOR', plum, ivory);
  signBoard(ctx, 830, 760, 141, 'SPEECH 7 OF 3', red, ivory);
  for (const u of [969, 1101]) object(ctx, u - 22, 512, 45, 45, h => chair(h, u - 22, 512, plum, headTableDeck));
  actor(ctx, 4, 4, 969, 535, { z: headTableDeck + 39, seat: true });
  actor(ctx, 4, 5, 1101, 535, { z: headTableDeck + 39, seat: true });
  ctx.fixture({ u0: 884, v0: 584, u1: 1210, v1: 665 }, h => {
    skirtedTable(h, 884, 584, 326, 81, headTableDeck, 60);
    for (const u of [938, 1044, 1151]) {
      placeSetting(h, u, 619, headTableDeck + 60, plum);
      flowers(h, u, 651, headTableDeck + 60, red);
    }
  });
  speaker(ctx, 1367, 633, bandDeck);
  speaker(ctx, 1967, 658, bandDeck);
  actor(ctx, 4, 1, 1577, 668, { z: bandDeck });
  actor(ctx, 4, 2, 1742, 576, { z: bandDeck, left: true });
  actor(ctx, 4, 3, 1884, 623, { z: bandDeck });
  for (const [u, v] of [[1506, 557], [1836, 529]]) {
    object(ctx, u, v, 57, 38, h => {
      box(h, u, v, 57, 38, 36, 0x47494c, bandDeck);
      box(h, u + 7, v + 8, 43, 22, 2, slate, bandDeck + 36);
      for (const a of [u + 13, u + 21, u + 29, u + 39]) drum(h, a, v + 17, 2.1, 3, gold, bandDeck + 38);
    });
  }
  actor(ctx, 3, 4, 1623, 1004);
  actor(ctx, 3, 5, 1722, 985, { left: true });
  for (const [u, v, left] of [[1512, 971, false], [1816, 1059, true], [1667, 1117, true]] as const) {
    setActor(ctx, u, v, floorHeight, { poses: ['gesture'], expression: 'surprised', flip: left }, 21);
  }
}

function dog(ctx: PaintCtx, u: number, v: number, left: boolean, color: number) {
  object(ctx, u - 26, v - 17, 53, 35, g => {
    const p = P(u, v);
    const f = left ? -1 : 1;
    g.ellipse(p.x, p.y + 1, 24, 7).fill({ color: 0x594a40, alpha: .17 });
    const limb = (a: number, b: number, far: boolean) => {
      const path = g.moveTo(p.x + f * a, p.y - 17 - (far ? 5 : 0))
        .quadraticCurveTo(p.x + f * (a + 3), p.y - 7, p.x + f * b, p.y - (far ? 5 : 0));
      path.stroke({ ...ink, width: 5 });
      g.moveTo(p.x + f * a, p.y - 17 - (far ? 5 : 0)).quadraticCurveTo(p.x + f * (a + 3), p.y - 7, p.x + f * b, p.y - (far ? 5 : 0))
        .stroke({ ...fine, width: 2.8, color: far ? shade(color, .77) : color });
    };
    limb(-11, -17, true);
    limb(12, 15, true);
    g.moveTo(p.x - f * 15, p.y - 23).quadraticCurveTo(p.x - f * 26, p.y - 23, p.x - f * 32, p.y - 36).stroke({ ...ink, width: 4 });
    g.ellipse(p.x, p.y - 20, 20, 10).fill(color).stroke(ink);
    limb(-12, -8, false);
    limb(11, 20, false);
    g.ellipse(p.x + f * 18, p.y - 24, 10, 9).fill(color).stroke(ink);
    g.ellipse(p.x + f * 24, p.y - 21, 8, 5).fill(cream).stroke(fine);
    g.ellipse(p.x + f * 15, p.y - 28, 4.5, 8).fill(shade(color, .65)).stroke(fine);
    g.circle(p.x + f * 22, p.y - 26, 1.5).fill(navy);
    g.circle(p.x + f * 30, p.y - 22, 2).fill(navy);
    line(g, { x: p.x + f * 11, y: p.y - 16 }, { x: p.x + f * 16, y: p.y - 20 }, red, 2.7);
  });
}

function street(ctx: PaintCtx) {
  for (const [u, v, kind, color] of [
    [-291, 977, 'van', cream], [-100, 1320, 'hatch', red], [1126, -745, 'van', 0xd6cab5],
    [1420, -540, 'estate', blue], [1901, -683, 'hatch', plum], [574, 2770, 'estate', red],
    [959, 2879, 'van', cream], [1370, 2725, 'hatch', blue], [1941, 2890, 'estate', 0xbb9858],
    [3290, 950, 'van', cream], [3394, 1252, 'hatch', red], [3268, 1580, 'van', cream], [3465, 2010, 'estate', slate],
  ] as const) {
    const [w, d] = vehicleSize[kind];
    object(ctx, u, v, w, d, g => vehicle(g, u, v, kind, color));
  }
  signBoard(ctx, 1214, 2670, 132, 'TOW AWAY', red, ivory);
  signBoard(ctx, 3115, 1130, 144, 'NO PARKING', plum, ivory);
  ctx.structure({ u0: 1060, v0: -112, u1: 1690, v1: 114 }, 'u', (g, { from, to }) => {
    box(g, from, -112, to - from, 226, 124, 0xb8a38f);
    box(g, from, -112, to - from, 226, 8, blue, 124);
    if (to - from > 35) {
      glassPane(g, from + 9, 114.7, to - from - 18, 42, 65);
      box(g, from + 8, 114, to - from - 16, 6, 4, wood, 40);
    }
  });
  signBoard(ctx, 1570, 169, 136, 'FLOWER PICKUP', plum, ivory);
  object(ctx, 1501, 216, 114, 51, g => {
    box(g, 1501, 216, 114, 51, 40, wood);
    for (const [i, u] of [1517, 1540, 1565, 1594].entries()) flowers(g, u, 245, 40, i % 2 ? red : ivory);
  });
  for (const [u, v] of [[133, 1406], [1010, 2620], [1700, 2670], [1170, 3325], [2670, 2220], [3199, 1370], [3680, 1675], [1390, -384]]) {
    object(ctx, u - 13, v - 13, 26, 26, g => lamp(g, u, v, 143));
  }
  for (const [u, v] of [[-228, 1160], [79, 1550], [1090, 3500], [1310, 3665], [2260, 2638], [3560, 2085], [3855, 1310]]) {
    object(ctx, u, v, 103, 48, g => {
      box(g, u, v, 103, 48, 25, wood);
      box(g, u + 4, v + 4, 95, 40, 2, 0x746453, 25);
      for (let a = u + 15; a < u + 96; a += 18) {
        const p = P(a, v + 25, 46 + a % 10);
        g.ellipse(p.x - 3, p.y + 4, 12, 8).fill(green).stroke(fine);
        g.ellipse(p.x + 4, p.y, 10, 7).fill(0x84916a).stroke(fine);
      }
    });
  }
  for (const [u, v] of [[304, 1172], [2658, 1741], [2977, 1798], [1175, 2550], [2940, 1220]]) {
    object(ctx, u, v, 35, 36, g => caseBag(g, u, v, 0x7a6872, true));
  }
  for (const [u, v] of [[2820, 1488], [2344, 2540], [1090, -350]]) {
    object(ctx, u, v, 45, 48, g => carton(g, u, v, 42, 43, 34, wood, 0, true));
  }
  dog(ctx, 2786, 2080, true, 0xbe8e60);
  dog(ctx, 281, 1325, false, 0xb3957a);
  dog(ctx, 2920, 1155, true, 0x9e754f);
  dog(ctx, 2130, 2385, false, 0x9d7451);
  for (const [u, v] of [[1690, 3480], [1860, 3520], [1800, 3660]]) {
    object(ctx, u, v, 102, 36, g => {
      for (const a of [u + 9, u + 83]) box(g, a, v + 3, 8, 29, 25, navy);
      box(g, u, v, 102, 36, 6, wood, 25);
      box(g, u, v, 102, 6, 28, wood, 31);
      line(g, P(u + 5, v + 18, 31.5), P(u + 97, v + 18, 31.5), shade(wood, .76));
    });
  }
  for (const [u, v] of [[3330, 1694], [3420, 1686], [3515, 1676]]) {
    object(ctx, u - 7, v - 7, 14, 14, g => {
      box(g, u - 7, v - 7, 14, 14, 3, slate);
      drum(g, u, v, 6, 8, red, 3);
      drum(g, u, v, 4, 3, ivory, 11);
      drum(g, u, v, 3, 6, red, 14);
    });
  }
}

function entrance(ctx: PaintCtx) {
  velvetPath(ctx, [[2564, 1476], [2678, 1476], [2792, 1476], [2906, 1476], [3020, 1476],
    [3020, 1599], [3020, 1722], [2906, 1722], [2792, 1722], [2678, 1722], [2564, 1722]]);
  actor(ctx, 3, 6, 2590, 1517, { z: 0 });
  actor(ctx, 4, 6, 2672, 1679, { z: 0, left: true });
  setActor(ctx, 2472, 1412, 0, { poses: ['phone'], expression: 'focused' }, 20);
  actor(ctx, 3, 6, 433, 1099, { left: true });
  signBoard(ctx, 2820, 1810, 126, 'INVITES ONLY', red, ivory);
}

function confetti(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics());
  const clusters = [[860, 1364], [1083, 1457], [1545, 1745], [1660, 1085], [1868, 1195], [2287, 1440],
    [2280, 2220], [1280, 2343], [763, 2130], [1880, 2527], [2700, 1592], [2890, 1635], [1170, 3260], [-105, 1490], [2280, -442]];
  for (const [u, v] of clusters) for (let i = 0; i < 18; i++) {
    const a = u + ctx.r() * 189 - 83, b = v + ctx.r() * 169 - 74;
    const z = a > hall.u0 && a < hall.u1 && b > hall.v0 && b < hall.v1 ? floorHeight + 1 : 0;
    const color = [plum, red, ivory, green, 0xb29063][i % 5];
    if (i % 6 === 0) {
      plane(g, [{ u: a, v: b, z }, { u: a + 12, v: b + 2, z }, { u: a + 10, v: b + 9, z }, { u: a + 2, v: b + 7, z }], color);
    } else {
      const p = P(a, b, z);
      g.ellipse(p.x, p.y, 2 + i % 3, 1.3).fill(color);
    }
  }
}

function crowd(ctx: PaintCtx) {
  distributeCast(ctx, [
    [612, 1540, 652, 2056, 1, 9, 0, ['carry', 'phone']],
    [745, 1578, 877, 1960, 2, 7, 0, ['gesture', 'phone']],
    [944, 1788, 1112, 2072, 2, 5, 0, ['carry', 'gesture']],
    [1940, 1215, 2087, 1695, 2, 7, 0, ['carry', 'gesture']],
    [2305, 1080, 2362, 1680, 1, 10, 0, ['carry', 'gesture']],
    [1490, 808, 1980, 919, 7, 2, 0, ['gesture', 'walk']],
    [468, 739, 812, 1460, 4, 7, 0, ['carry', 'gesture']],
    [444, 2020, 650, 2369, 2, 5, 0, ['carry', 'phone']],
    [935, 875, 1353, 1268, 5, 4, 0, ['gesture', 'walk']],
    [2150, 465, 2470, 959, 3, 6, 0, ['carry', 'walk']],
    [1110, 1480, 1425, 2067, 4, 6, 0, ['carry', 'gesture']],
    [1460, 1760, 1910, 2415, 4, 8, 0, ['carry', 'gesture', 'phone']],
    [1950, 1790, 2460, 2415, 5, 7, 0, ['phone', 'carry', 'walk']],
    [2650, 1526, 3225, 1690, 10, 3, 0, ['gesture', 'phone', 'carry']],
    [2840, 1680, 3230, 2000, 5, 5, 0, ['gesture', 'carry']],
    [2670, 650, 3170, 1450, 6, 8, 0, ['walk', 'phone', 'gesture']],
    [350, 2500, 2420, 2675, 17, 2, 0, ['walk', 'carry']],
    [-305, 830, 220, 1670, 6, 8, 0, ['walk', 'carry', 'phone']],
    [920, -535, 2240, -250, 12, 3, 0, ['walk', 'phone', 'carry']],
    [1260, 154, 1825, 309, 6, 2, 0, ['walk', 'carry']],
    [1000, 3180, 1800, 3630, 7, 3, 0, ['carry', 'walk']],
    [3650, 1190, 3820, 1975, 3, 6, 0, ['walk', 'gesture']],
  ]);
}

export function weddingBlueprint(): SceneBlueprint {
  return {
    id: 'wedding', biome: 'wedding', environmentMode: 'open', world, walkablePolygon: walkable,
    style: {}, floorZones: [], decor: layout, landmarks: [],
    props: [stage, bar, banquet, cake, buffet, receptionDetails, street, entrance, confetti, crowd],
    shadowTint: () => 0xb2a18b, targetTint: 0xe5d0b7, crowdIntensity: 0, camouflageCount: 38,
    crowdConfig: { minPerSector: 0, maxCharacters: 275, archetypeWeights: { average: 7, elderly: 3, stocky: 3 }, heldProps: ['carry', 'coffee', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('wedding', { u: 1395, v: 1696, z: 42 }, [
      { u: 564, v: 1642, z: 112 }, { u: 1928, v: 2001, z: 25 }, { u: 1191, v: 651, z: 164 },
    ], [
      { u: 2262, v: 2296, z: 95 }, { u: 2128, v: 1346, z: 68 }, { u: 2823, v: 1520, z: 39 },
    ], 0xa58c71),
  };
}
