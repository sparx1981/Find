import { Graphics } from 'pixi.js';
import { P, depth, shade, unproject, wallQuad } from '../engine/iso';
import { box, caseBag, drum, fine, glass, ivory, line, navy, plane } from './iso-fittings';
import { chair, floorLamp, object, rug, signBoard, sofa, sofaSize } from './moving-props';
import { distributeCast, panelWall, setActor, supportedHunt, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import { wallLabel } from './signs';
import { counterCart, paper, queueBelts } from './tax-office';
import type { FloorPt, PaintCtx, SceneBlueprint } from './schema';

const world = { width: 4096, height: 2732 };
const hall = { u0: 400, v0: 490, u1: 2500, v1: 2460 };
const teal = 0x648f89, ochre = 0xc7a05c, terracotta = 0xb86d57;
const steel = 0x788487, rubber = 0x3e4548, cream = 0xe1d5b8, slateFloor = 0x71898a;

const lanes = 3;
const laneWidth = 49;
const innerMargin = 75;
const innerRadius = 152;
const trackWidth = lanes * laneWidth;
const turf = 0xa4b58b;
const trackColor = 0xb6715b;

// Offset the same four corner centers for each lane so spacing stays uniform around the bends.
function laneLoop(offset: number): FloorPt[] {
  const r = innerRadius + offset;
  const corners = [
    [hall.u1 + innerMargin - innerRadius, hall.v0 - innerMargin + innerRadius, -Math.PI / 2],
    [hall.u1 + innerMargin - innerRadius, hall.v1 + innerMargin - innerRadius, 0],
    [hall.u0 - innerMargin + innerRadius, hall.v1 + innerMargin - innerRadius, Math.PI / 2],
    [hall.u0 - innerMargin + innerRadius, hall.v0 - innerMargin + innerRadius, Math.PI],
  ];
  return corners.flatMap(([u, v, start]) => Array.from({ length: 17 }, (_, i) => {
    const angle = start + i * Math.PI / 32;
    return { u: u + r * Math.cos(angle), v: v + r * Math.sin(angle) };
  }));
}

const outerTrack = laneLoop(trackWidth);

function trackFloor(g: Graphics) {
  g.rect(0, 0, world.width, world.height).fill(turf);
  for (let v = 85; v < 3090; v += 79) {
    for (let u = 25; u < 3160; u += 103) {
      const x = u + (v * 13 + u * 7) % 65;
      const y = v + (u * 11) % 47;
      line(g, P(x, y), P(x + 11, y + 4), 0x8ea078, 1.5);
    }
  }

  plane(g, laneLoop(trackWidth + 6), 0x8d9877, false);
  plane(g, outerTrack, trackColor, false);
  plane(g, laneLoop(0), 0xbdc3a2, false);
  for (let lane = 0; lane <= lanes; lane++) {
    const points = laneLoop(lane * laneWidth);
    g.poly(points.flatMap(({ u, v }) => { const p = P(u, v); return [p.x, p.y]; }))
      .stroke({ color: ivory, width: lane === 0 || lane === lanes ? 3 : 2.2 });
  }

  const front = hall.v1 + innerMargin;
  const finish = 1590;
  line(g, P(finish, front), P(finish, front + trackWidth), ivory, 4);
  for (let lane = 0; lane < lanes; lane++) {
    const v = front + lane * laneWidth;
    line(g, P(finish - 112 - lane * 24, v + 1), P(finish - 112 - lane * 24, v + laneWidth - 1), ivory, 2);
    if (lane % 2 === 0) {
      for (let across = 0; across < 6; across++) {
        const stripe = front + lane * laneWidth + across * laneWidth / 6;
        if (across % 2 === 0) plane(g, [
          { u: finish, v: stripe }, { u: finish + 9, v: stripe },
          { u: finish + 9, v: stripe + laneWidth / 6 }, { u: finish, v: stripe + laneWidth / 6 },
        ], ivory, false);
      }
    }
  }
  for (const u of [715, 1110, 1860, 2235]) {
    const v = hall.v0 - innerMargin - 15;
    line(g, P(u, v - 6), P(u + 18, v - 6), ivory, 2.2);
    line(g, P(u + 18, v - 6), P(u + 11, v - 12), ivory, 2.2);
    line(g, P(u + 18, v - 6), P(u + 11, v), ivory, 2.2);
  }
}

function gymFloor(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics());
  trackFloor(g);
  tiledDeck(g, { u0: 381, v0: 471, u1: 2519, v1: 2479 }, -2, 0xaeb1a8, 68);
  tiledDeck(g, hall, 0, 0xd7c8af, 82);
  // The locker room projects into the corridor. Spin and stretching take
  // the two corners left by the stepped free-weight and machine areas.
  for (const [u0, u1, v0, v1, color] of [
    [400, 990, 490, 1000, 0xdccc9f],
    [990, 1145, 630, 915, 0xdccc9f],
    [400, 1075, 1050, 1615, 0xa9c1cc],
    [1075, 1255, 1100, 1300, 0xa9c1cc],
    [400, 910, 1640, 2460, 0xb6b99b],
    [910, 1090, 1985, 2460, 0xb6b99b],
    [1295, 2500, 490, 1095, 0x969e9d],
    [1645, 2500, 1095, 1185, 0x969e9d],
    [1365, 2060, 1210, 1415, 0x9ab5a9],
    [1195, 2100, 1415, 1780, 0x9ab5a9],
    [2100, 2500, 1310, 1810, 0x8eae9f],
    [1070, 1430, 1885, 2110, 0xc9b38f],
    [1535, 2500, 1900, 2460, 0xb6a9b4],
    [1240, 1535, 2160, 2460, 0xb6a9b4],
  ]) tiledDeck(g, { u0, u1, v0, v1 }, .2, color, 63);

  partition(ctx, 'A', 1050, 400, 905, 120, 0x87a5af);
  partition(ctx, 'A', 1050, 995, 1255, 100, 0x87a5af);
  partition(ctx, 'B', 1255, 1050, 1245, 106, 0x87a5af);
  partition(ctx, 'A', 1640, 400, 655, 114, 0xa0a784);
  partition(ctx, 'B', 910, 1640, 1860, 97, 0xa0a784);
  partition(ctx, 'A', 1185, 1820, 2500, 124, terracotta, true);
  partition(ctx, 'A', 1900, 1535, 1900, 108, 0x9e8394);
  partition(ctx, 'A', 1900, 2140, 2410, 120, 0x9e8394);
  partition(ctx, 'B', 1535, 1900, 2060, 96, 0x9e8394);
  ctx.structure({ u0: 2490, u1: 2500, v0: 635, v1: 2380 }, 'v', (g, { from, to }) =>
    panelWall(g, 'B', 2500, from, to, 0, 40, cream, slateFloor));
}

function partition(ctx: PaintCtx, axis: 'A' | 'B', at: number, start: number, end: number,
  height: number, color: number, glazed = false) {
  const footprint = axis === 'A'
    ? { u0: start, v0: at - 5, u1: end, v1: at + 5 }
    : { u0: at - 5, v0: start, u1: at + 5, v1: end };
  ctx.structure(footprint, axis === 'A' ? 'u' : 'v', (g, { from, to }) => {
    panelWall(g, axis, at, from, to, 0, height, color, shade(color, .75));
    if (glazed) {
      wallQuad(g, axis, at + .5, from + 5, to - 5, 54, height - 14, glass);
      line(g, P(from + 19, at + 1, 59), P(from + 42, at + 1, height - 22), 0xe4ede8, 2);
    }
  });
}

function reception(ctx: PaintCtx) {
  signBoard(ctx, 490, 580, 190, 'RECEPTION', ochre, navy);
  ctx.structure({ u0: 594, u1: 704, v0: 610, v1: 918 }, 'v', (g, { from, to }) => {
    box(g, 594, from, 110, to - from, 63, ochre);
    box(g, 594, from, 110, to - from, 7, cream, 63);
    const v = (from + to) / 2;
    box(g, 623, v - 17, 9, 35, 25, navy, 70);
    paper(g, 664, v - 17, 70, 25, 26);
    drum(g, 678, v + 19, 5, 12, teal, 70);
  });
  queueBelts(ctx, 830, 638, 920);
  setActor(ctx, 543, 793, 0, { poses: ['stand'], expression: 'detached' });
  setActor(ctx, 767, 710, 0, { poses: ['gesture'], expression: 'annoyed', flip: true });
  signBoard(ctx, 1020, 642, 156, 'CANCELLATIONS', terracotta, ivory);
  object(ctx, 1018, 814, 91, 65, g => {
    box(g, 1018, 814, 91, 65, 62, terracotta);
    for (let z = 62; z < 82; z += 4) paper(g, 1032, 829, z, 38, 27);
    drum(g, 1085, 848, 5, 10, teal, 62);
  });
  setActor(ctx, 970, 815, 0, { poses: ['gesture', 'phone'], expression: 'annoyed' });
  setActor(ctx, 1020, 950, 0, { poses: ['carry'], expression: 'stressed' });
  object(ctx, 463, 917, 43, 23, g => caseBag(g, 463, 917, terracotta, true));
}

function lockers(ctx: PaintCtx) {
  signBoard(ctx, 505, 1140, 172, 'LOCKERS', teal, ivory);
  ctx.structure({ u0: 440, u1: 496, v0: 1135, v1: 1567 }, 'v', (g, { from, to }) => {
    box(g, 440, from, 56, to - from, 138, steel);
    for (let v = 1138; v + 25 < to; v += 36) {
      if (v < from) continue;
      wallQuad(g, 'B', 496.5, v, v + 32, 9, 130, shade(steel, 1.08));
      for (const h of [108, 114, 120]) line(g, P(497, v + 7, h), P(497, v + 22, h), navy);
      line(g, P(497, v + 23, 65), P(497, v + 23, 81), navy, 2);
    }
  });
  for (const v of [1190, 1440]) {
    object(ctx, 671, v, 49, 129, g => {
      for (const end of [v + 7, v + 111]) box(g, 678, end, 33, 9, 32, navy);
      box(g, 671, v, 49, 129, 6, 0xb28d6b, 31);
      caseBag(g, 677, v + 82, terracotta, false, 37);
    });
  }
  object(ctx, 454, 1070, 93, 45, g => {
    box(g, 454, 1070, 93, 45, 56, steel);
    box(g, 454, 1070, 93, 45, 7, ivory, 56);
    drum(g, 482, 1089, 12, 3, glass, 63);
    drum(g, 521, 1089, 12, 3, glass, 63);
    for (const u of [482, 521]) line(g, P(u, 1075, 70), P(u, 1084, 70), steel, 3);
  });
  setActor(ctx, 555, 1328, 0, { poses: ['carry'], expression: 'focused', flip: true });
  object(ctx, 1138, 1121, 85, 49, g => {
    box(g, 1138, 1121, 85, 49, 42, teal);
    for (const u of [1150, 1183]) box(g, u, 1132, 25, 25, 8, ivory, 42);
    wallQuad(g, 'A', 1171, 1153, 1209, 14, 30, cream);
  });
  object(ctx, 881, 1471, 46, 26, g => caseBag(g, 883, 1474, terracotta, true));
  object(ctx, 764, 1127, 43, 48, g => {
    drum(g, 783, 1148, 18, 29, steel);
    drum(g, 783, 1148, 19, 5, navy, 29);
  });
  setActor(ctx, 1035, 1320, 0, { poses: ['carry'], expression: 'focused' });
  setActor(ctx, 585, 1515, 0, { poses: ['phone'], expression: 'detached' });
  seatGuest(ctx, 696, 1227, 37, 'right', depth(720, 1260) + .1);
}

function recovery(ctx: PaintCtx) {
  signBoard(ctx, 485, 1700, 203, 'RECOVERY LOUNGE', teal, ivory);
  for (const [u, v, color] of [[505, 1970, teal], [729, 2240, terracotta]]) {
    object(ctx, u, v, sofaSize.w, sofaSize.d, g => sofa(g, u, v, color));
  }
  object(ctx, 691, 2015, 65, 68, g => {
    drum(g, 723, 2049, 8, 39, navy);
    drum(g, 723, 2049, 32, 6, 0xb99973, 39);
    for (const u of [713, 731]) drum(g, u, 2053, 5, 13, ivory, 45);
  });
  const mats = ctx.ground.addChild(new Graphics());
  for (const [i, v] of [1730, 1811, 1892].entries()) {
    rug(mats, 770, v, 130, 52, [terracotta, teal, ochre][i]);
    object(ctx, 866, v + 9, 21, 18, g => box(g, 866, v + 9, 21, 18, 8, ivory));
  }
  object(ctx, 483, 2250, 74, 104, g => {
    box(g, 483, 2250, 74, 104, 63, slateFloor);
    for (const v of [2262, 2287, 2312]) box(g, 499, v, 35, 18, 7, ivory, 63);
    drum(g, 535, 2338, 6, 14, teal, 63);
  });
  setActor(ctx, 820, 2090, 0, { poses: ['lean', 'gesture'], expression: 'detached' });
  setActor(ctx, 780, 1736, 0, { poses: ['gesture'], expression: 'stressed' });
  signBoard(ctx, 423, 2350, 94, 'TOWELS', teal, ivory);
  ctx.fixture({ u0: 433, v0: 1725, u1: 542, v1: 1845 }, g =>
    counterCart(g, 441, 1733, teal));
  wallLabel(ctx.overlay, 'SMOOTHIES', 'B', 541, 1736, 1830, 37, 14, ivory);
  object(ctx, 905, 2250, 73, 52, g => {
    box(g, 906, 2252, 70, 48, 43, terracotta);
    for (const [u, color] of [[923, ivory], [951, teal]]) {
      drum(g, u, 2275, 8, 12, color, 43);
      line(g, P(u, 2275, 55), P(u + 4, 2276, 64), navy);
    }
  });
  floorLamp(ctx, 561, 2110, ochre);
  setActor(ctx, 617, 1788, 0, { poses: ['gesture'], expression: 'annoyed' });
  setActor(ctx, 618, 1895, 0, { poses: ['carry'], expression: 'detached' });
}

function dumbbell(g: Graphics, u: number, v: number, z: number, radius: number) {
  line(g, P(u, v, z), P(u + 25, v, z), steel, 4);
  for (const x of [u, u + 25]) {
    const p = P(x, v, z);
    g.ellipse(p.x, p.y, radius * .72, radius).fill(rubber).stroke(fine);
    g.circle(p.x, p.y, 2).fill(steel);
  }
}

function featuredActor(ctx: PaintCtx, cell: number, u: number, v: number,
  { z = 0, order = depth(u, v) + .2, sheet = '03', flip = false, scale = 1 }: { z?: number; order?: number; sheet?: '03' | '04' | '05'; flip?: boolean; scale?: number } = {}) {
  const { x, y } = P(u, v, z);
  if (!z && !ctx.isWalkable(u, v)) return;
  const supported = sheet === '03' && cell >= 4;
  const spec = ctx.director.next(x, y, {
    poses: [supported ? 'sit' : cell === 2 ? 'walk' : 'carry'], modes: ['P'],
    archetype: 'average', scale, flip,
  });
  ctx.supportedChar(x, y, {
    ...spec, supported, noShadow: z !== 0, authoredFilename: `sheet-${sheet}-${cell}.webp`,
  }, order);
}

function freeWeights(ctx: PaintCtx) {
  signBoard(ctx, 1270, 550, 198, 'FREE WEIGHTS', terracotta, ivory);
  ctx.structure({ u0: 1540, u1: 2310, v0: 565, v1: 631 }, 'u', (g, { from, to }) => {
    for (const z of [24, 48]) {
      box(g, from, 566, to - from, 62, 6, steel, z);
      for (let u = from + 10; u + 30 < to; u += 34) dumbbell(g, u, 600, z + 15, 7 + (u % 3));
    }
    box(g, from, 573, 6, 54, 47, navy);
  });
  for (const u of [1390, 1650, 1910, 2170]) {
    object(ctx, u, 753, 128, 54, g => {
      for (const x of [u + 7, u + 108]) box(g, x, 769, 10, 19, 36, steel);
      box(g, u, 753, 128, 54, 7, rubber, 32);
      dumbbell(g, u + 78, 781, 47, 8);
      box(g, u + 8, 762, 28, 35, 4, ivory, 39);
    });
    object(ctx, u + 34, 886, 34, 32, g => {
      drum(g, u + 48, 900, 11, 14, teal);
      line(g, P(u + 43, 900, 20), P(u + 53, 900, 20), navy, 4);
    });
  }
  featuredActor(ctx, 1, 1444, 975);
  featuredActor(ctx, 3, 1942, 981);
  setActor(ctx, 1745, 976, 0, { poses: ['phone'], expression: 'detached' });
  object(ctx, 2300, 990, 97, 57, g => {
    plateTree(g, 2316, 1015);
    dumbbell(g, 2358, 1030, 11, 10);
  });
  for (const [u, v] of [[1590, 900], [2030, 875], [2210, 1008]]) {
    object(ctx, u, v, 42, 31, g => dumbbell(g, u + 7, v + 15, 10, 9));
  }
  signBoard(ctx, 2330, 790, 148, 'RE-RACK IT', ochre, navy);
  featuredActor(ctx, 5, 2070, 972, { sheet: '04' });
  setActor(ctx, 1850, 661, 0, { poses: ['carry'], expression: 'annoyed' });
  setActor(ctx, 2284, 710, 0, { poses: ['lean'], expression: 'neutral' });
}

function treadmill(ctx: PaintCtx, u: number, v: number, runner?: '03' | '04') {
  object(ctx, u, v, 155, 68, g => {
    box(g, u, v, 155, 68, 9, steel);
    box(g, u + 8, v + 10, 132, 48, 4, rubber, 9);
    for (let x = u + 19; x < u + 126; x += 21) line(g, P(x, v + 13, 13), P(x, v + 55, 13), steel);
    for (const b of [v + 5, v + 61]) {
      box(g, u + 139, b, 7, 7, 85, navy);
      line(g, P(u + 142, b, 65), P(u + 83, b, 58), navy, 5);
    }
    box(g, u + 134, v + 5, 18, 62, 9, steel, 82);
    box(g, u + 137, v + 22, 10, 29, 2, glass, 91);
  });
  if (runner) featuredActor(ctx, runner === '03' ? 2 : 4, u + 81, v + 34, { z: 13, sheet: runner });
}

function cycle(ctx: PaintCtx, u: number, v: number, rider?: number) {
  object(ctx, u, v, 115, 52, g => {
    for (const x of [u + 8, u + 96]) box(g, x, v, 10, 52, 7, navy);
    const pivot = P(u + 62, v + 26, 20);
    box(g, u + 18, v + 22, 81, 8, 6, steel, 6);
    g.ellipse(pivot.x, pivot.y, 15, 19).fill(rubber).stroke(fine);
    g.ellipse(pivot.x, pivot.y, 10, 13).fill(steel).stroke(fine);
    line(g, pivot, { x: pivot.x + 8, y: pivot.y + 7 }, navy, 3);
    line(g, P(u + 20, v + 26, 7), pivot, steel, 7);
    line(g, pivot, P(u + 97, v + 26, 109), steel, 6);
    line(g, pivot, P(u + 36, v + 26, 55), steel, 7);
    box(g, u + 27, v + 18, 31, 17, 6, rubber, 55);
    line(g, P(u + 97, v + 13, 109), P(u + 97, v + 39, 109), navy, 6);
  });
  if (rider) featuredActor(ctx, rider, u + 42, v + 26, { z: 61, order: depth(u + 115, v + 52) + .2 });
}

function cardio(ctx: PaintCtx) {
  signBoard(ctx, 1250, 1355, 165, 'CARDIO', teal, ivory);
  treadmill(ctx, 1440, 1265, '04');
  treadmill(ctx, 1405, 1418, '03');
  treadmill(ctx, 1390, 1538);
  treadmill(ctx, 1240, 1660);
  for (const [i, v] of [1310, 1445, 1580].entries()) {
    cycle(ctx, 1840 + (i === 2 ? 36 : 0), v, i + 4);
  }
  for (const [u, v] of [[2080, 1375], [2138, 1528], [2270, 1580], [2165, 1694]]) cycle(ctx, u, v);
  signBoard(ctx, 2380, 1545, 138, 'SPIN CLUB', teal, ivory);
  featuredActor(ctx, 3, 1790, 1490, { sheet: '04' });
  featuredActor(ctx, 2, 2390, 1365, { sheet: '04' });
  object(ctx, 2320, 1435, 62, 64, g => {
    box(g, 2320, 1435, 62, 64, 70, slateFloor);
    drum(g, 2351, 1467, 16, 19, glass, 70);
    drum(g, 2351, 1467, 10, 6, ivory, 89);
  });
}

function plateTree(g: Graphics, u: number, v: number) {
  box(g, u, v - 10, 27, 23, 6, navy);
  box(g, u + 9, v + 1, 6, 6, 62, steel);
  for (const [z, r] of [[25, 16], [43, 11]]) {
    line(g, P(u + 6, v, z), P(u + 26, v, z), steel, 3);
    const p = P(u + 24, v, z);
    g.ellipse(p.x, p.y, r * .65, r).fill(rubber).stroke(fine);
    g.circle(p.x, p.y, 2.5).fill(steel);
  }
}

function mobility(ctx: PaintCtx) {
  signBoard(ctx, 1110, 1888, 158, 'STRETCH & RESET', ochre, navy);
  const mats = ctx.ground.addChild(new Graphics());
  for (const [u, v, color] of [[1215, 1940, teal], [1120, 2035, terracotta], [1310, 2030, ochre]]) {
    rug(mats, u, v, 119, 47, color);
    object(ctx, u + 88, v + 6, 25, 28, g => {
      box(g, u + 88, v + 8, 24, 17, 5, ivory);
      drum(g, u + 103, v + 29, 5, 11, teal);
    });
  }
  object(ctx, 1090, 2162, 76, 54, g => {
    box(g, 1090, 2162, 76, 54, 33, slateFloor);
    for (const [u, v, h, c] of [[1105, 2178, 29, terracotta], [1126, 2188, 35, teal], [1144, 2198, 26, ochre]]) {
      drum(g, u, v, 9, h, c, 33);
      drum(g, u, v, 4, 1, shade(c, .72), 33 + h);
    }
  });
  featuredActor(ctx, 1, 1235, 1956, { sheet: '04' });
  setActor(ctx, 1174, 2036, 0, { poses: ['lean', 'gesture'], expression: 'focused' });
  setActor(ctx, 1330, 2039, 0, { poses: ['stand'], expression: 'stressed' });
}

function machines(ctx: PaintCtx) {
  signBoard(ctx, 1280, 2090, 240, 'MACHINE WEIGHTS', terracotta, ivory);
  for (const [i, u] of [1530, 1820, 2130].entries()) {
    const v = 2150 + (i % 2) * 110;
    object(ctx, u, v, 135, 112, g => {
      for (const x of [u + 5, u + 122]) {
        box(g, x, v + 8, 8, 9, 141, steel);
        box(g, x, v + 2, 13, 110, 7, navy);
      }
      box(g, u + 5, v + 8, 125, 9, 8, steel, 133);
      box(g, u + 17, v + 13, 30, 25, 65, navy);
      for (let z = 13; z < 64; z += 8) line(g, P(u + 47, v + 16, z), P(u + 47, v + 35, z), steel);
      line(g, P(u + 35, v + 14, 67), P(u + 35, v + 14, 134), navy, 2);
      line(g, P(u + 35, v + 14, 134), P(u + 90, v + 14, 134), navy, 2);
      line(g, P(u + 90, v + 14, 134), P(u + 90, v + 50, 105), navy, 2);
      line(g, P(u + 72, v + 50, 105), P(u + 108, v + 50, 105), rubber, 4);
      chair(g, u + 60, v + 56, teal);
    });
    if (i === 0) seatGuest(ctx, u + 82, v + 82, 36, 'right', depth(u + 135, v + 112) + .2);
    setActor(ctx, u + 158, v + 110, 0, { poses: ['carry', 'gesture'], expression: 'annoyed' });
  }
  object(ctx, 1362, 2273, 91, 72, g => {
    box(g, 1369, 2289, 73, 32, 48, steel);
    box(g, 1362, 2273, 91, 72, 8, rubber, 48);
    dumbbell(g, 1390, 2316, 68, 12);
  });
  object(ctx, 1960, 2320, 52, 55, g => plateTree(g, 1972, 2345));
  object(ctx, 1955, 2161, 18, 18, g => {
    box(g, 1955, 2161, 18, 18, 7, navy);
    box(g, 1961, 2168, 6, 7, 72, steel, 7);
    drum(g, 1964, 2171, 6, 4, terracotta, 79);
  });
  featuredActor(ctx, 6, 2010, 2170, { sheet: '04' });
  object(ctx, 2260, 2310, 119, 94, g => {
    for (const u of [2267, 2367]) {
      box(g, u, 2316, 7, 8, 126, navy);
      box(g, u - 2, 2312, 11, 83, 7, steel);
    }
    line(g, P(2267, 2325, 94), P(2374, 2325, 94), steel, 4);
    for (const u of [2283, 2355]) {
      const p = P(u, 2325, 94);
      g.ellipse(p.x, p.y, 9, 16).fill(rubber).stroke(fine);
      g.ellipse(p.x + 2, p.y, 4, 7).fill(slateFloor).stroke(fine);
    }
    box(g, 2295, 2348, 50, 36, 7, rubber);
  });
}

function hurdle(ctx: PaintCtx, u: number, laneCenter: number) {
  object(ctx, u - 9, laneCenter - 19, 38, 38, g => {
    for (const v of [laneCenter - 16, laneCenter + 13]) {
      box(g, u - 8, v, 35, 4, 4, steel);
      box(g, u, v, 4, 4, 45, navy);
    }
    box(g, u - 2, laneCenter - 19, 8, 38, 8, ivory, 43);
    for (const v of [laneCenter - 15, laneCenter - 4, laneCenter + 7]) {
      box(g, u - 2, v, 8, 4, 1, terracotta, 51);
    }
  });
}

function trackCast(ctx: PaintCtx) {
  const back = hall.v0 - innerMargin;
  const front = hall.v1 + innerMargin;
  const farSide = hall.u1 + innerMargin;
  const nearSide = hall.u0 - innerMargin;

  // Hurdle positions line up with their own lanes on the two straights.
  for (const u of [1180, 1535, 1890]) hurdle(ctx, u, back - laneWidth * 1.5);
  for (const u of [935, 1325, 2090]) hurdle(ctx, u, front + laneWidth * .5);
  signBoard(ctx, 1594, 2485, 47, 'LAP', teal, ivory);

  featuredActor(ctx, 1, 855, back - laneWidth * .5, { sheet: '05' });
  featuredActor(ctx, 2, nearSide - laneWidth * .5, 1310, { sheet: '05' });
  featuredActor(ctx, 3, farSide + laneWidth * 1.5, 1235, { sheet: '05', flip: true });
  featuredActor(ctx, 4, 1532, back - laneWidth * 1.5, {
    sheet: '05', z: 51, scale: .74, order: depth(1535 + 29, back - laneWidth * 1.5 + 19) + .2,
  });
  featuredActor(ctx, 5, 2092, front + laneWidth * .5, {
    sheet: '05', z: 50, scale: .76, flip: true, order: depth(2090 + 29, front + laneWidth * .5 + 19) + .2,
  });
  featuredActor(ctx, 6, 1738, front + laneWidth * 2.5, { sheet: '05', flip: true });
}

function visitors(ctx: PaintCtx) {
  distributeCast(ctx, [
    [756, 602, 987, 975, 3, 5, 0, ['gesture', 'phone', 'carry']],
    [530, 1160, 1028, 1570, 5, 5, 0, ['carry', 'walk', 'stand']],
    [635, 1690, 900, 2400, 3, 8, 0, ['lean', 'stand', 'carry']],
    [1295, 653, 2385, 747, 10, 2, 0, ['carry', 'gesture']],
    [1305, 848, 2430, 1090, 10, 3, 0, ['carry', 'lean', 'gesture']],
    [1590, 1240, 1790, 1780, 3, 7, 0, ['walk', 'phone', 'carry']],
    [1975, 1295, 2390, 1775, 5, 5, 0, ['carry', 'gesture', 'lean']],
    [1620, 1950, 2350, 2390, 8, 4, 0, ['lean', 'gesture', 'carry']],
    [1270, 2200, 1510, 2390, 3, 3, 0, ['lean', 'walk']],
    [1080, 900, 1320, 1030, 3, 2, 0, ['walk', 'carry']],
  ]);
}

export function gymBlueprint(): SceneBlueprint {
  return {
    id: 'gym', biome: 'gym', environmentMode: 'open', world,
    walkablePolygon: outerTrack, style: {}, floorZones: [],
    decor: gymFloor, props: [reception, lockers, recovery, freeWeights, cardio, mobility, machines, trackCast, visitors], landmarks: [],
    shadowTint: (x, y) => {
      const { u, v } = unproject(x, y);
      return u >= hall.u0 && u <= hall.u1 && v >= hall.v0 && v <= hall.v1 ? 0x9c9e94 : 0x9a644e;
    }, targetTint: 0xdaddcf, crowdIntensity: 0, camouflageCount: 0,
    crowdConfig: { minPerSector: 0, maxCharacters: 148, archetypeWeights: { average: 7, stocky: 3, elderly: 1 }, heldProps: ['carry', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('gym', { u: 1005, v: 1812, z: 31 }, [
      { u: 1500, v: 781, z: 57 }, { u: 2219, v: 1555, z: 60 }, { u: 525, v: 2300, z: 78 },
    ], [
      { u: 657, v: 819, z: 85 }, { u: 689, v: 1535, z: 53 }, { u: 2162, v: 2180, z: 78 },
    ], 0x869891),
  };
}
