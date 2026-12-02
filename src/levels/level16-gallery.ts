import { Graphics } from 'pixi.js';
import { P, depth, shade, unproject, wallQuad } from '../engine/iso';
import { wallPlane } from '../engine/planes';
import { box, drum, fine, glass, ivory, lamp, line, navy, rope, vehicle, vehicleSize } from './iso-fittings';
import { carton, chair, floorLamp, handcart, object, rug, trolley, signBoard, sofa, sofaSize } from './moving-props';
import { distributeCast, panelWall, setActor, supportedHunt, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import { paper, paperPile, queueBelts } from './tax-office';
import { wallLabel } from './signs';
import type { PaintCtx, Rect, SceneBlueprint } from './schema';

const world = { width: 4096, height: 2732 };
const hall = { u0: 345, v0: 505, u1: 2570, v1: 2460 };
const walkable = ([ [0, 0], [world.width, 0], [world.width, world.height], [0, world.height] ] as const)
  .map(([x, y]) => unproject(x, y));
const cream = 0xe8ddc8, timber = 0xb78d60, plum = 0x8c5968, teal = 0x66867f;
const gold = 0xc09a5f, rust = 0xa95e4d, slate = 0x7c8d97, marble = 0xe1ded4;
type Axis = 'A' | 'B';
const artColors = [0x789e93, 0xc18b75, 0x8b8aae, 0xa1a578, 0xd2aa70];

function cityGround(g: Graphics) {
  g.rect(0, 0, world.width, world.height).fill(0xc8c1ad);
  tiledDeck(g, { u0: -1120, v0: -1120, u1: 4160, v1: 4160 }, -8, 0xc8c1ad, 96);
  tiledDeck(g, { u0: -650, v0: 475, u1: 280, v1: 2280 }, -5, 0xaeb799, 91);
  tiledDeck(g, { u0: 330, v0: -660, u1: 2400, v1: 420 }, -5, 0xcfc0a5, 86);
  tiledDeck(g, { u0: 2990, v0: -380, u1: 3375, v1: 3650 }, -5, 0x85888a, 106);
  tiledDeck(g, { u0: -360, v0: 2710, u1: 3990, v1: 3100 }, -4, 0x8c8987, 115);
  for (let v = 440; v < 2680; v += 165) {
    line(g, P(3185, v, -3), P(3185, v + 69, -3), 0xe4d7aa, 3);
  }
  for (let u = 310; u < 2940; u += 155) line(g, P(u, 2906, -3), P(u + 61, 2906, -3), 0xe4d7aa, 3);
  for (const v of [2712, 3098]) line(g, P(300, v, -3), P(2990, v, -3), cream, 3);
  for (let u = 2420; u < 2580; u += 27) {
    line(g, P(u, 2721, -2), P(u, 3085, -2), ivory, 10);
  }
  for (const [u, v] of [[-355, 1200], [-390, 1830], [663, 271], [1460, 110], [2110, 306]]) {
    for (const du of [-80, -20, 56]) line(g, P(u + du, v, -3), P(u + du + 28, v + 29, -3), 0xaba58b, 1.8);
  }
}

function plant(g: Graphics, u: number, v: number, color: number, large = false) {
  const radius = large ? 35 : 19;
  const height = large ? 83 : 43;
  drum(g, u, v, radius, 18, rust);
  drum(g, u, v, radius - 3, 2, 0x6e604e, 18);
  const stem = P(u, v, 19);
  line(g, stem, P(u, v, height), timber, large ? 7 : 3);
  for (const [du, dv, z, r] of [[-10, 13, height, 23], [10, -9, height + 13, 26], [9, 3, height + 29, 22], [-16, -9, height + 14, 20]]) {
    const p = P(u + du, v + dv, z);
    g.ellipse(p.x, p.y, r * (large ? 1.25 : .65), r * (large ? .88 : .58))
      .fill(shade(color, .88 + r / 140)).stroke(fine);
  }
}

function courtyardExhibits(ctx: PaintCtx) {
  object(ctx, 1190, -447, 80, 76, g => {
    box(g, 1190, -447, 80, 76, 42, marble);
    bust(g, 1229, -408, 42, 0xbc966d);
    wallQuad(g, 'A', -370.5, 1211, 1253, 17, 29, ivory);
  });
  object(ctx, 1545, -446, 105, 97, g => {
    box(g, 1545, -446, 105, 97, 34, shade(marble, .9));
    const p = P(1597, -394, 34);
    g.moveTo(p.x - 30, p.y).bezierCurveTo(p.x - 50, p.y - 37, p.x + 8, p.y - 97, p.x + 41, p.y - 87)
      .lineTo(p.x + 36, p.y - 71).bezierCurveTo(p.x + 7, p.y - 79, p.x - 26, p.y - 38, p.x - 11, p.y)
      .closePath().fill(teal).stroke(fine);
    line(g, P(1570, -348.5, 17), P(1627, -348.5, 17), cream, 3);
  });
  object(ctx, 1830, -290, 86, 72, g => {
    box(g, 1830, -290, 86, 72, 43, plum);
    box(g, 1848, -274, 47, 40, 43, 0xbb8f6b, 43);
    wallQuad(g, 'A', -218, 1841, 1906, 45, 90, glass, .43);
    wallQuad(g, 'B', 1916, -280, -218, 45, 90, glass, .43);
    line(g, P(1849, -217, 53), P(1864, -217, 80), ivory, 2);
  });
  signBoard(ctx, 1435, -309, 129, 'OPEN AIR EXHIBITS', teal, ivory);
}

function outside(ctx: PaintCtx) {
  courtyardExhibits(ctx);
  for (const [u, v, c] of [[-445, 1115, 0x809360], [-389, 1351, 0x7a976d],
    [-470, 1550, 0x91a26b], [-322, 1778, 0x829e71]]) {
    object(ctx, u - 42, v - 42, 84, 84, g => plant(g, u, v, c, true));
  }
  for (const [u, v, c] of [[-314, 1010, 0x96a46e], [-279, 1246, 0xa0ad7f],
    [-356, 1565, 0x94aa78], [-206, 1685, 0x7d9463], [-295, 1920, 0x9ba66c]]) {
    object(ctx, u - 21, v - 21, 42, 42, g => plant(g, u, v, c));
  }
  for (const [u, v, color] of [
    [16, 842, 0x82966a], [-140, 1300, 0x87976c], [8, 1790, 0x8f9a73],
    [398, 2510, 0x9b9e6e], [780, 2620, 0x839772], [1290, 2555, 0x80906c],
    [2134, 2640, 0x9a9d6c], [2940, 2090, 0x8b9b70], [2850, 1230, 0x899879],
    [1890, 350, 0x87936e], [2260, 85, 0x7a956a],
  ]) {
    object(ctx, u - 42, v - 42, 84, 84, g => plant(g, u, v, color, true));
  }
  for (const [u, v, i] of [[98, 1135, 0], [-170, 1480, 1], [102, 1970, 2], [475, 373, 3], [1535, 280, 4]]) {
    object(ctx, u, v, 73, 78, g => {
      box(g, u, v, 73, 78, 38, shade(marble, .92));
      if (i % 2) {
        const p = P(u + 36, v + 39, 81);
        g.ellipse(p.x, p.y, 23, 41).fill(plum).stroke(fine);
        g.ellipse(p.x + 3, p.y - 4, 12, 28).fill(0xb7b599).stroke(fine);
      } else {
        bust(g, u + 40, v + 38, 38, i === 2 ? 0x929e8b : marble);
      }
      wallQuad(g, 'A', v + 78.5, u + 11, u + 43, 12, 25, ivory);
    });
  }
  signBoard(ctx, 120, 1560, 141, 'SCULPTURE WALK', teal, ivory);
  signBoard(ctx, 1170, 190, 125, 'SIDE ENTRANCE', plum, ivory);
  for (const [u, v] of [
    [60, 2060], [1810, 280], [2810, 1375], [1690, 2580],
    [2805, 1745], [2775, 2150], [3410, 1680], [3442, 1933],
  ]) {
    object(ctx, u, v, 112, 43, g => {
      for (const a of [u + 10, u + 91]) box(g, a, v + 11, 9, 19, 31, navy);
      for (const b of [v + 5, v + 17, v + 29]) box(g, u, b, 112, 9, 6, timber, 31);
    });
  }
  for (const [u, v, kind, color] of [
    [890, 2822, 'hatch', 0xc29b63], [1170, 2770, 'estate', teal],
    [1280, 2960, 'estate', 0x7c8193], [1600, 2943, 'hatch', rust],
    [1830, 2990, 'hatch', 0x8d9871], [2150, 2815, 'bus', 0xa1b7c2],
    [3000, 1320, 'estate', plum], [3085, 1645, 'van', teal], [3045, 2250, 'hatch', gold],
  ] as const) {
    const [w, d] = vehicleSize[kind];
    object(ctx, u, v, w, d, g => vehicle(g, u, v, kind, color));
  }
  object(ctx, 2630, 2530, 71, 63, g => {
    carton(g, 2630, 2530, 66, 57, 44, timber, 0, true);
    box(g, 2638, 2541, 45, 17, 13, marble, 30);
  });
  object(ctx, 2737, 2468, 75, 72, g => trolley(g, 2742, 2471, teal));
  streetKiosk(ctx, 1170, 3260, plum, 'ART BOOKS');
  streetKiosk(ctx, 3440, 1490, teal, 'NEWS & COFFEE');
  object(ctx, 1218, -213, 176, 174, g => {
    drum(g, 1306, -126, 83, 12, slate);
    drum(g, 1306, -126, 74, 5, glass, 12);
    drum(g, 1306, -126, 14, 48, marble, 17);
    drum(g, 1306, -126, 32, 7, marble, 65);
    for (const v of [-165, -126, -86]) {
      line(g, P(1254, v, 17), P(1289, v + 6, 17), ivory, 2);
    }
  });
  for (const [u, v] of [[1065, -15], [1585, -167], [1410, 3400], [3525, 1835], [2015, 3180]]) {
    object(ctx, u - 41, v - 41, 82, 82, g => plant(g, u, v, 0x819b6b, true));
  }
  for (const [u, v] of [[2647, 1940], [2594, 2005], [1151, 2608], [2830, 1735], [-120, 2067]]) {
    floorLamp(ctx, u, v, navy);
  }
  for (const [u, v] of [[540, 2670], [870, 2670], [1104, 3136], [1542, 3136], [1925, 3136]]) {
    object(ctx, u - 14, v - 14, 28, 28, g => lamp(g, u, v, 146));
  }
  distributeCast(ctx, [
    [-145, 755, 285, 1980, 3, 8, 0, ['walk', 'gesture', 'phone']],
    [252, 2520, 2200, 2695, 12, 2, 0, ['carry', 'phone', 'walk']],
    [717, 18, 2390, 460, 8, 3, 0, ['walk', 'gesture', 'phone']],
    [2635, 1780, 2910, 2160, 4, 4, 0, ['gesture', 'carry', 'phone']],
    [830, 3150, 1760, 3420, 7, 2, 0, ['walk', 'carry', 'phone']],
    [3420, 1235, 3540, 1920, 2, 6, 0, ['walk', 'carry']],
    [937, -220, 1880, -36, 7, 2, 0, ['gesture', 'phone', 'walk']],
  ]);
}

function streetKiosk(ctx: PaintCtx, u: number, v: number, color: number, name: string) {
  ctx.structure({ u0: u, u1: u + 216, v0: v, v1: v + 97 }, 'u', (g, { from, to }) => {
    box(g, from, v, to - from, 97, 102, color);
    box(g, from, v - 2, to - from, 103, 8, timber, 102);
    wallQuad(g, 'A', v + 98, from + 6, to - 6, 22, 74, glass);
    for (let a = from + 12; a + 16 < to; a += 22) box(g, a, v + 91, 11, 17, 8, ivory, 29);
    wallQuad(g, 'A', v + 100, from + 3, to - 3, 78, 96, ivory);
  });
  wallLabel(ctx.overlay, name, 'A', v + 101, u, u + 216, 87, 16, navy);
}

function frame(ctx: PaintCtx, axis: Axis, at: number, along: number, z: number, kind: number, scale = 1) {
  const g = ctx.ground.addChild(new Graphics());
  g.setFromMatrix(wallPlane(axis, at, along, z));
  g.scale.x *= scale;
  g.scale.y *= scale;
  g.rect(-55, -39, 110, 78).fill(kind % 2 ? gold : timber).stroke(fine);
  g.rect(-49, -33, 98, 66).fill(cream).stroke(fine);
  const color = artColors[kind % artColors.length];
  g.rect(-45, -29, 90, 58).fill(color);
  if (kind % 3 === 0) {
    g.circle(23, -14, 8).fill(0xeed194);
    g.poly([-45, 14, -16, -15, -8, -6, 8, -20, 45, 18, 45, 29, -45, 29]).fill(0x586f69);
    g.poly([-45, 22, -14, 13, 19, 20, 45, 7, 45, 29, -45, 29]).fill(0x99aaa2);
    g.moveTo(-33, 24).quadraticCurveTo(-5, 7, 33, 21).stroke({ color: ivory, width: 2 });
  } else if (kind % 3 === 1) {
    g.ellipse(0, -7, 14, 18).fill(0xc99c74).stroke(fine);
    g.ellipse(-2, -15, 15, 10).fill(navy);
    g.moveTo(-31, 28).quadraticCurveTo(-27, 12, -7, 10)
      .lineTo(9, 10).quadraticCurveTo(28, 15, 34, 28).fill(0x566b81);
    g.circle(-5, -8, 1.5).fill(navy).circle(5, -7, 1.5).fill(navy);
  } else {
    g.poly([-39, 22, -22, -22, 7, 5]).fill(0xb7615d);
    g.circle(22, 1, 17).fill(0xe1b97a);
    g.poly([-13, 20, 36, -19, 39, -6, 0, 26]).fill(0x4e686d);
  }
  g.rect(58, 15, 16, 9).fill(ivory).stroke(fine);
  for (const y of [18, 21]) g.moveTo(61, y).lineTo(70, y).stroke({ color: slate, width: .8 });
}

function partition(ctx: PaintCtx, axis: Axis, at: number, from: number, to: number, color: number, height = 120) {
  const bounds = axis === 'A' ? { u0: from, u1: to, v0: at - 6, v1: at + 6 }
    : { u0: at - 6, u1: at + 6, v0: from, v1: to };
  ctx.structure(bounds, axis === 'A' ? 'u' : 'v', (g, segment) => {
    panelWall(g, axis, at, segment.from, segment.to, 0, height, color, shade(color, .74));
    if (height < 100) return;
    const center = (segment.from + segment.to) / 2;
    const span = segment.to - segment.from;
    if (span < 75) return;
    wallQuad(g, axis, at + 1, center - 25, center + 25, 42, 97, timber);
    wallQuad(g, axis, at + 2, center - 21, center + 21, 47, 92, plum);
    wallQuad(g, axis, at + 3, center - 14, center + 4, 54, 82, artColors[Math.floor(center / 90) % artColors.length]);
    wallQuad(g, axis, at + 4, center + 7, center + 16, 56, 67, ivory);
  });
}

function galleryFloor(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics());
  cityGround(g);
  tiledDeck(g, { u0: 313, v0: 470, u1: 2785, v1: 2500 }, -3, 0xbfbab0, 83);
  tiledDeck(g, { u0: 2785, v0: 1500, u1: 2900, v1: 2500 }, -3, 0xbfbab0, 83);
  tiledDeck(g, hall, 0, 0xd7c2a2, 74);
  const rooms: [Rect, number][] = [
    [{ u0: 345, v0: 505, u1: 1070, v1: 1460 }, 0xcbb899],
    [{ u0: 1280, v0: 505, u1: 2570, v1: 1055 }, 0xb8c2ba],
    [{ u0: 1090, v0: 1185, u1: 1910, v1: 1770 }, 0xdec8a5],
    [{ u0: 1990, v0: 1225, u1: 2570, v1: 1785 }, 0xa9b9b9],
    [{ u0: 345, v0: 1925, u1: 1090, v1: 2460 }, 0xc4af9c],
    [{ u0: 1190, v0: 2160, u1: 2570, v1: 2460 }, 0xd1c7b7],
  ];
  for (const [r, color] of rooms) tiledDeck(g, r, .2, color, 64);
  for (const [u0, u1] of [[560, 716], [880, 1036], [2160, 2320]]) {
    line(g, P(u0, 2555), P(u1, 2555), cream, 4);
  }
  for (const [a, b] of [[345, 1120], [1255, 2570]]) panelWall(g, 'A', 505, a, b, 0, 204, cream, teal);
  for (const [a, b] of [[505, 1460], [1580, 2460]]) panelWall(g, 'B', 345, a, b, 0, 194, cream, plum);
  for (const [u, v, axis] of [[1120, 506, 'A'], [345, 1460, 'B']] as const) {
    line(g, P(u, v, 2), P(u + (axis === 'A' ? 135 : 0), v + (axis === 'B' ? 120 : 0), 2), timber, 6);
  }
  for (const [i, u] of [515, 680, 850, 1040, 1310, 1515, 1720, 1925].entries()) frame(ctx, 'A', 507, u, 116, i, u === 850 ? 1.2 : 1);
  for (const [i, v] of [595, 795, 995, 1200, 1395, 1670, 2070, 2300].entries()) frame(ctx, 'B', 347, v, 114, i + 3, v === 995 ? 1.26 : 1);

  partition(ctx, 'B', 1070, 550, 965, cream, 150);
  partition(ctx, 'B', 1070, 1145, 1550, cream);
  partition(ctx, 'A', 1460, 345, 755, 0xe1d4b9, 148);
  partition(ctx, 'A', 1100, 1370, 1880, 0xd8dfd4, 138);
  partition(ctx, 'A', 1100, 2150, 2570, 0xd8dfd4, 138);
  partition(ctx, 'B', 1975, 1250, 1485, 0xcbd5ce, 143);
  partition(ctx, 'B', 1975, 1650, 1785, 0xcbd5ce);
  partition(ctx, 'A', 1785, 2120, 2570, 0xcbd5ce, 143);
  partition(ctx, 'A', 1925, 345, 780, 0xe2d0bc, 120);
  partition(ctx, 'B', 1090, 2130, 2460, 0xe2d0bc, 114);
  partition(ctx, 'B', 2570, 520, 1720, cream, 49);
  partition(ctx, 'B', 2570, 2280, 2460, cream, 49);
}

function character(ctx: PaintCtx, cell: number, u: number, v: number, z = 0, flip = false, order = depth(u, v) + .1) {
  const { x, y } = P(u, v, z);
  if (!z && (!ctx.isWalkable(u, v) || !ctx.clear(x, y - 48, 30))) return;
  const spec = ctx.director.next(x, y, { modes: ['P'], poses: ['gesture'], expression: 'stressed', flip });
  ctx.supportedChar(x, y, { ...spec, noShadow: z > 0, authoredFilename: `sheet-03-${cell}.webp` }, order);
}

function bust(g: Graphics, u: number, v: number, z: number, color: number) {
  const p = P(u, v, z);
  g.moveTo(p.x - 24, p.y).quadraticCurveTo(p.x - 22, p.y - 12, p.x - 8, p.y - 16)
    .lineTo(p.x - 6, p.y - 32).lineTo(p.x + 8, p.y - 32).lineTo(p.x + 9, p.y - 16)
    .quadraticCurveTo(p.x + 23, p.y - 10, p.x + 24, p.y).closePath().fill(color).stroke(fine);
  g.ellipse(p.x + 1, p.y - 38, 13, 17).fill(color).stroke(fine);
  g.moveTo(p.x + 6, p.y - 45).lineTo(p.x + 11, p.y - 36).lineTo(p.x + 5, p.y - 33).stroke(fine);
}

function portraitRoom(ctx: PaintCtx) {
  signBoard(ctx, 516, 808, 155, 'PORTRAITS', plum, ivory);
  for (const [i, u, v] of [[0, 585, 1042], [1, 783, 690], [2, 665, 1304]]) {
    object(ctx, u, v, 74, 70, g => {
      box(g, u, v, 74, 70, 51, cream);
      box(g, u + 12, v + 11, 48, 49, 7, marble, 51);
      bust(g, u + 36, v + 37, 58, shade(marble, 1 - .08 * i));
      wallQuad(g, 'B', u + 74.5, v + 18, v + 48, 33, 44, ivory);
    });
  }
  object(ctx, 800, 1212, 113, 55, g => {
    box(g, 800, 1212, 113, 55, 37, timber);
    paper(g, 826, 1227, 37, 32, 21);
  });
  for (const [u, v] of [[1250, 850], [1445, 754]]) {
    object(ctx, u, v, 83, 68, g => {
      box(g, u, v, 83, 68, 56, teal);
      box(g, u + 10, v + 10, 62, 48, 6, cream, 56);
      drum(g, u + 40, v + 36, 10, 24, gold, 62);
      wallQuad(g, 'A', v + 60, u + 10, u + 72, 62, 98, glass, .54);
      wallQuad(g, 'B', u + 72, v + 10, v + 60, 62, 98, glass, .54);
      line(g, P(u + 15, v + 61, 71), P(u + 29, v + 61, 92), ivory, 1.6);
    });
  }
  setActor(ctx, 905, 763, 0, { poses: ['gesture', 'phone'], expression: 'annoyed' });
  setActor(ctx, 896, 1035, 0, { poses: ['lean'], expression: 'focused' });
}

function fallenSculpture(ctx: PaintCtx) {
  signBoard(ctx, 1180, 1270, 162, 'DO NOT TOUCH', rust, ivory);
  object(ctx, 1430, 1400, 140, 122, g => {
    box(g, 1430, 1400, 140, 122, 24, 0xbfbbb1);
    box(g, 1443, 1408, 112, 104, 11, marble, 24);
    const p = P(1500, 1465, 35);
    g.moveTo(p.x - 48, p.y - 9).bezierCurveTo(p.x - 74, p.y - 39, p.x - 34, p.y - 61, p.x - 21, p.y - 38)
      .bezierCurveTo(p.x - 10, p.y - 22, p.x - 25, p.y - 84, p.x + 1, p.y - 112)
      .lineTo(p.x + 14, p.y - 105).lineTo(p.x + 8, p.y - 91).lineTo(p.x + 21, p.y - 78)
      .bezierCurveTo(p.x + 5, p.y - 49, p.x + 21, p.y - 38, p.x + 45, p.y - 50)
      .bezierCurveTo(p.x + 85, p.y - 25, p.x + 40, p.y + 11, p.x - 48, p.y - 9)
      .closePath().fill(0xccc7be).stroke(fine);
    g.moveTo(p.x - 47, p.y - 15).quadraticCurveTo(p.x + 29, p.y + 5, p.x + 48, p.y - 41)
      .quadraticCurveTo(p.x + 10, p.y - 18, p.x - 11, p.y - 46).stroke({ color: ivory, width: 3 });
    g.moveTo(p.x - 29, p.y - 24).lineTo(p.x - 13, p.y - 31).lineTo(p.x - 2, p.y - 17)
      .lineTo(p.x + 29, p.y - 20).stroke(fine);
  });
  for (const [i, u, v] of [[0, 1568, 1532], [1, 1430, 1582], [2, 1505, 1570], [3, 1592, 1470], [4, 1462, 1348]]) {
    object(ctx, u, v, 32, 28, g => {
      const p = P(u + 15, v + 13);
      const h = 10 + i * 2;
      g.poly([p.x - 12, p.y + 1, p.x - 7, p.y - h, p.x + 6, p.y - h - 2,
        p.x + 14, p.y - 3, p.x + 9, p.y + 4]).fill(marble).stroke(fine);
      g.moveTo(p.x - 7, p.y - h).lineTo(p.x + 2, p.y - 7).lineTo(p.x + 9, p.y + 4).stroke(fine);
    });
  }
  const tape = ctx.ground.addChild(new Graphics());
  for (const u of [1375, 1405, 1510, 1535]) line(tape, P(u, 1635), P(u + 13, 1643), 0xce9e50, 4);
  character(ctx, 1, 1322, 1455);
  character(ctx, 2, 1656, 1485, 0, true);
  character(ctx, 5, 1545, 1690);
}

function restoration(ctx: PaintCtx) {
  signBoard(ctx, 2070, 1200, 173, 'RESTORATION', teal, ivory);
  for (const [u, v] of [[2145, 1320], [2258, 1508]]) {
    object(ctx, u, v, 131, 68, g => {
      box(g, u, v, 131, 68, 55, timber);
      box(g, u, v, 131, 68, 6, cream, 55);
      paper(g, u + 13, v + 14, 61, 39, 30, 0xd2bfa1);
      for (const a of [u + 66, u + 77, u + 93]) {
        drum(g, a, v + 23, 5, 12, teal, 61);
        line(g, P(a, v + 23, 70), P(a + 5, v + 24, 86), navy, 2);
      }
      paperPile(g, u + 103, v + 38, 61, 3);
    });
  }
  for (const [u, v, c] of [[2360, 1650, plum], [2475, 1695, teal]]) {
    object(ctx, u, v, 61, 65, g => {
      for (const b of [v + 8, v + 53]) line(g, P(u + 8, b, 1), P(u + 30, b, 87), timber, 5);
      line(g, P(u + 51, v + 30, 0), P(u + 30, v + 30, 80), timber, 4);
      wallQuad(g, 'B', u + 26, v + 7, v + 58, 21, 83, timber);
      wallQuad(g, 'B', u + 27, v + 11, v + 54, 25, 79, cream);
      wallQuad(g, 'B', u + 28, v + 15, v + 49, 38, 73, c);
      wallQuad(g, 'B', u + 29, v + 20, v + 33, 50, 65, ivory, 1, false);
    });
  }
  object(ctx, 2460, 1390, 73, 88, g => carton(g, 2460, 1390, 73, 88, 64, timber, 0, true));
  object(ctx, 2065, 1640, 86, 85, g => handcart(g, 2077, 1645, slate));
  floorLamp(ctx, 2404, 1310, cream);
  character(ctx, 3, 2238, 1418, 0, true);
  setActor(ctx, 2464, 1590, 0, { poses: ['carry'], expression: 'focused' });
}

function delayedTalk(ctx: PaintCtx) {
  ctx.structure({ u0: 2100, u1: 2520, v0: 556, v1: 786 }, 'u', (g, { from, to }) => {
    box(g, from, 556, to - from, 230, 38, timber);
    box(g, from, 557, to - from, 23, 183, plum, 38);
    for (let u = from + 9; u < to - 6; u += 13) wallQuad(g, 'A', 580.2, u, u + 3, 41, 219, shade(plum, .74), 1, false);
  });
  ctx.prop(depth(2521, 790), g => wallQuad(g, 'A', 581, 2185, 2445, 127, 198, cream));
  wallLabel(ctx.overlay, 'TALK DELAYED', 'A', 582, 2185, 2445, 165, 23, navy);
  ctx.prop(depth(2400, 786), g => {
    box(g, 2312, 692, 51, 55, 66, timber, 38);
    paper(g, 2320, 702, 104, 27, 28);
    line(g, P(2352, 727, 104), P(2350, 724, 116), navy, 3);
  });
  character(ctx, 6, 2266, 660, 38, false, depth(2398, 786));
  for (const [i, u] of [2175, 2290, 2410].entries()) {
    for (const v of [865, 970]) object(ctx, u, v, 42, 45, g => chair(g, u, v, i % 2 ? teal : plum));
  }
  seatGuest(ctx, 2195, 883, 36, 'left', depth(2217, 910) + .2);
  seatGuest(ctx, 2431, 990, 36, 'left', depth(2452, 1015) + .2);
}

function cafe(ctx: PaintCtx) {
  signBoard(ctx, 495, 2010, 160, 'GALLERY CAFÉ', plum, ivory);
  rug(ctx.ground.addChild(new Graphics()), 610, 2202, 412, 185, 0xb5a38d);
  for (const [u, v, color] of [[600, 2230, teal], [875, 2214, plum]]) {
    object(ctx, u, v, sofaSize.w, sofaSize.d, g => sofa(g, u, v, color));
  }
  for (const [u, v] of [[740, 2208], [778, 2350]]) {
    object(ctx, u - 30, v - 30, 60, 60, g => {
      drum(g, u, v, 8, 39, navy);
      drum(g, u, v, 29, 6, timber, 39);
      drum(g, u - 10, v + 9, 8, 9, ivory, 45);
      paper(g, u + 1, v - 15, 45, 20, 16, cream);
    });
  }
  object(ctx, 452, 2245, 82, 130, g => {
    box(g, 452, 2245, 82, 130, 62, teal);
    box(g, 464, 2252, 52, 49, 21, slate, 62);
    for (const v of [2313, 2333, 2353]) drum(g, 506, v, 7, 11, ivory, 62);
  });
  const g = ctx.ground.addChild(new Graphics());
  const p = P(791, 2170);
  g.ellipse(p.x, p.y, 28, 12).fill(0x8f534a);
  g.ellipse(p.x - 29, p.y + 12, 6, 3).fill(rust);
  g.ellipse(p.x + 17, p.y - 15, 4, 4).fill(rust);
  character(ctx, 4, 836, 2090, 0, true);
  seatGuest(ctx, 641, 2269, 38, 'right', depth(668, 2295) + .2);
}

function reception(ctx: PaintCtx) {
  signBoard(ctx, 2230, 2100, 175, 'TICKETS', teal, ivory);
  ctx.structure({ u0: 1820, u1: 1925, v0: 2200, v1: 2440 }, 'v', (g, { from, to }) => {
    box(g, 1820, from, 105, to - from, 62, teal);
    box(g, 1820, from, 105, to - from, 6, timber, 62);
    const v = (from + to) / 2;
    paperPile(g, 1850, v + 5, 68, 3);
    box(g, 1837, v - 19, 12, 32, 24, slate, 68);
  });
  for (const u of [2080, 2222, 2390]) queueBelts(ctx, u, 2195, 2418);
  for (const [from, to] of [[505, 970], [1110, 1710]]) {
    ctx.structure({ u0: from, v0: 1824, u1: to, v1: 1834 }, 'u', (g, segment) => {
      const { from: a, to: b } = segment;
      rope(g, P(a, 1829, 47), P(b, 1829, 47), 7, plum);
      drum(g, a + 3, 1829, 8, 5, navy);
      drum(g, a + 3, 1829, 3, 42, gold, 5);
      drum(g, a + 3, 1829, 5, 4, gold, 47);
    });
  }
  signBoard(ctx, 2490, 1975, 145, 'PRIVATE VIEW', plum, ivory);
  object(ctx, 2680, 2260, vehicleSize.van[0], vehicleSize.van[1], g => vehicle(g, 2680, 2260, 'van', slate));
  object(ctx, 2620, 1630, vehicleSize.hatch[0], vehicleSize.hatch[1], g => vehicle(g, 2620, 1630, 'hatch', rust));
  const g = ctx.ground.addChild(new Graphics());
  for (const [u, v] of [[2520, 1830], [2485, 1825], [2460, 1820]]) {
    line(g, P(u, v), P(u + 95, v + 10), ivory, 4);
  }
  setActor(ctx, 1746, 2340, 0, { poses: ['gesture'], expression: 'stressed' });
}

function crowd(ctx: PaintCtx) {
  distributeCast(ctx, [
    [490, 599, 1010, 1380, 5, 7, 0, ['lean', 'gesture', 'phone']],
    [1130, 588, 1950, 1050, 8, 3, 0, ['walk', 'phone', 'gesture']],
    [1895, 840, 2460, 1065, 6, 3, 0, ['gesture', 'phone', 'stand']],
    [1080, 1160, 1930, 1710, 7, 4, 0, ['gesture', 'lean', 'phone']],
    [2015, 1240, 2520, 1740, 6, 4, 0, ['carry', 'lean', 'gesture']],
    [405, 1510, 1960, 1880, 13, 2, 0, ['walk', 'phone', 'carry']],
    [433, 1995, 1060, 2430, 6, 4, 0, ['gesture', 'lean', 'carry']],
    [1960, 2165, 2525, 2430, 6, 4, 0, ['phone', 'gesture', 'stand']],
    [2570, 1880, 2740, 2140, 3, 4, 0, ['phone', 'gesture', 'carry']],
  ]);
}

export function galleryBlueprint(): SceneBlueprint {
  return {
    id: 'gallery', biome: 'gallery', environmentMode: 'open', world,
    walkablePolygon: walkable, style: {}, floorZones: [],
    decor: galleryFloor, props: [portraitRoom, fallenSculpture, restoration, delayedTalk, cafe, reception, crowd, outside], landmarks: [],
    shadowTint: () => 0xb4a38d, targetTint: 0xe1d6c5, crowdIntensity: 0, camouflageCount: 0,
    crowdConfig: { minPerSector: 0, maxCharacters: 238, archetypeWeights: { average: 7, elderly: 2, stocky: 2 }, heldProps: ['carry', 'coffee', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('gallery', { u: 1780, v: 1600, z: 31 }, [
      { u: 853, v: 1240, z: 54 }, { u: 2189, v: 1355, z: 76 }, { u: 745, v: 2198, z: 60 },
    ], [
      { u: 1847, v: 2298, z: 84 }, { u: 2410, v: 725, z: 52 }, { u: 123, v: 2082, z: 54 },
    ], 0xa49177),
  };
}
