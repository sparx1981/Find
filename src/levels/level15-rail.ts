import { Graphics } from 'pixi.js';
import { P, depth, shade, unproject, wallQuad } from '../engine/iso';
import { rectangleFootprint } from '../engine/spatial';
import { box, caseBag, drum, fine, glass, gold, ivory, lamp, line, navy, plane, vehicle, vehicleSize } from './iso-fittings';
import { carton, chair, handcart, object, rug, signBoard } from './moving-props';
import { distributeCast, panelWall, setActor, supportedHunt, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import { wallLabel } from './signs';
import { counterCart, paper, paperPile, queueBelts } from './tax-office';
import { dress } from './venue-dressing';
import type { PaintCtx, SceneBlueprint } from './schema';

const world = { width: 4096, height: 2732 };
const walkable = ([[0, 0], [world.width, 0], [world.width, world.height], [0, world.height]] as const)
  .map(([x, y]) => unproject(x, y));
const teal = 0x4ca7b8, rust = 0xd44926, cream = 0xefdfbe, slate = 0x8cb4c7;
const steel = 0x95afb2, midnight = 0x364653, wood = 0xd39258, plum = 0xb9648f;
type Axis = 'A' | 'B';

function partition(ctx: PaintCtx, axis: Axis, at: number, from: number, to: number, color: number, height = 118) {
  const shape = axis === 'A' ? { u0: from, u1: to, v0: at - 6, v1: at + 6 }
    : { u0: at - 6, u1: at + 6, v0: from, v1: to };
  ctx.structure(shape, axis === 'A' ? 'u' : 'v', (g, segment) =>
    panelWall(g, axis, at, segment.from, segment.to, 0, height, color, shade(color, .77)));
}

function stationFloor(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics());
  g.rect(0, 0, ctx.W, ctx.H).fill(0xdcd5ae);
  tiledDeck(g, { u0: -1120, v0: -1120, u1: 4160, v1: 4160 }, -10, 0xddd2b3, 108);
  tiledDeck(g, { u0: 270, v0: 1020, u1: 2890, v1: 2560 }, -4, 0xcdd4bb, 77);
  tiledDeck(g, { u0: 365, v0: 1050, u1: 2600, v1: 2490 }, 0, 0xe9d4a7, 72);
  tiledDeck(g, { u0: 365, v0: 1220, u1: 1040, v1: 1770 }, .3, 0xb9e0de, 64);
  tiledDeck(g, { u0: 365, v0: 1830, u1: 1025, v1: 2460 }, .3, 0xe0a87f, 55);
  tiledDeck(g, { u0: 1100, v0: 2090, u1: 1810, v1: 2490 }, .3, 0xdac183, 57);
  tiledDeck(g, { u0: 2120, v0: 1470, u1: 2600, v1: 1940 }, .3, 0xbedad2, 54);
  tiledDeck(g, { u0: 2040, v0: 2050, u1: 2600, v1: 2490 }, .3, 0xbed8e0, 53);
  tiledDeck(g, { u0: 210, v0: 2720, u1: 3990, v1: 3090 }, -6, 0x9a9b9d, 117);
  tiledDeck(g, { u0: 3020, v0: -90, u1: 3370, v1: 3650 }, -6, 0x9a9b9d, 117);
  for (let u = 365; u < 2880; u += 155) line(g, P(u, 2920, -5), P(u + 61, 2920, -5), ivory, 3);
  for (let v = 550; v < 2575; v += 155) line(g, P(3200, v, -5), P(3200, v + 61, -5), ivory, 3);
  for (let u = 1890; u <= 2110; u += 29) line(g, P(u, 2739, -4), P(u, 3055, -4), ivory, 8);
  for (const v of [2688, 3115]) line(g, P(390, v, -3), P(2910, v, -3), cream, 3);

  partition(ctx, 'A', 1210, 365, 948, 0x8dcbd3, 145);
  partition(ctx, 'B', 1040, 1255, 1510, 0xc9e4d6);
  partition(ctx, 'A', 1770, 365, 848, 0xe6c997, 130);
  partition(ctx, 'B', 1025, 1908, 2240, 0xe6c997);
  partition(ctx, 'A', 2085, 1180, 1495, 0xe8c886);
  partition(ctx, 'B', 1810, 2165, 2480, 0xe8c886, 78);
  partition(ctx, 'A', 1470, 2260, 2600, slate);
  partition(ctx, 'B', 2120, 1645, 1930, slate);
  partition(ctx, 'A', 2050, 2250, 2600, 0xa9cfd6, 124);
  partition(ctx, 'B', 2040, 2208, 2490, 0xa9cfd6);
  partition(ctx, 'B', 2600, 1450, 1730, cream, 47);
  partition(ctx, 'B', 2600, 2070, 2490, cream, 48);
}

function railway(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics());
  // Both rails continue to the map edges. The road crosses on flush panels.
  const trackStart = -800, trackEnd = 3625;
  const crossingStart = 3020, crossingEnd = 3370;
  for (const v of [490, 840]) {
    const track = { u0: trackStart, v0: v, u1: trackEnd, v1: v + 164 };
    tiledDeck(g, track, -5, 0xc3c3a3, 76);
    ctx.obstacle(rectangleFootprint(track));
    for (let u = trackStart + 6; u < trackEnd - 9; u += 28) {
      if (u + 8 >= crossingStart && u <= crossingEnd) continue;
      plane(g, [
        { u, v: v + 24, z: -1 }, { u: u + 8, v: v + 24, z: -1 },
        { u: u + 8, v: v + 138, z: -1 }, { u, v: v + 138, z: -1 },
      ], 0xab826c, false);
    }
    tiledDeck(g, { u0: crossingStart, v0: v, u1: crossingEnd, v1: v + 164 }, -.5, 0x999999, 89);
    for (const b of [v + 47, v + 118]) {
      line(g, P(trackStart, b, 1), P(trackEnd, b, 1), midnight, 6);
      line(g, P(trackStart, b + 1, 2), P(trackEnd, b + 1, 2), slate, 1.7);
    }
  }
  for (const [v0, v1] of [[285, 479], [658, 830], [1008, 1134]]) {
    tiledDeck(g, { u0: 245, v0, u1: 2915, v1 }, 0, 0xd7dfc3, 69);
    for (const v of [v0 + 5, v1 - 5]) line(g, P(247, v, 1), P(2910, v, 1), gold, 6);
  }
  for (const [i, u] of [512, 962, 1412, 1862, 2312].entries()) {
    carriage(ctx, u, 860, i === 0 || i === 4, i % 2 ? rust : teal);
  }
  for (const [i, u] of [385, 835, 1285, 1735, 2185].entries()) {
    carriage(ctx, u, 514, i === 0 || i === 4, i % 2 ? plum : rust);
  }

  for (const [u, v, name] of [[620, 345, 'PLATFORM 1'], [1080, 730, 'PLATFORM 2'], [667, 1045, 'PLATFORM 3']] as const) {
    signBoard(ctx, u, v, 105, name, teal, ivory);
  }
  for (const [u, v] of [[595, 720], [1275, 676], [1690, 733], [2100, 1030], [1985, 360]]) {
    platformBench(ctx, u, v);
  }
  for (const [u, v, color] of [[1008, 735, rust], [1310, 1057, plum], [1960, 691, teal], [2190, 1072, wood]]) {
    object(ctx, u, v, 45, 35, g => caseBag(g, u, v, color, true));
  }
}

function carriage(ctx: PaintCtx, u: number, v: number, cab: boolean, color: number) {
  const length = 424, width = 120;
  object(ctx, u, v, length, width, g => {
    const edge = v + width;
    for (const axle of [u + 53, u + length - 55]) {
      const p = P(axle, edge + .4, 16);
      g.ellipse(p.x, p.y, 13, 15).fill(midnight).stroke(fine);
      g.ellipse(p.x + 2, p.y, 5, 7).fill(steel);
    }
    box(g, u + 6, v + 8, length - 12, 104, 18, midnight, 14);
    box(g, u, v, length, width, 99, 0xc8d2d1, 25);
    box(g, u + 12, v + 8, length - 24, width - 16, 15, 0xdce0db, 124);
    for (const b of [v + 19, v + 34, v + 82, v + 96]) {
      line(g, P(u + 16, b, 140), P(u + length - 18, b, 140), 0x9cb9c2, 1.7);
    }
    wallQuad(g, 'A', edge + .5, u + 2, u + length - 2, 36, 54, color, 1, false);
    for (const a of [u + 76, u + 344]) {
      wallQuad(g, 'A', edge + 1, a, a + 34, 28, 113, slate);
      wallQuad(g, 'A', edge + 1.5, a + 5, a + 29, 73, 104, glass);
      line(g, P(a + 18, edge + 2, 32), P(a + 18, edge + 2, 109), steel);
    }
    for (const a of [u + 14, u + 122, u + 179, u + 236, u + 293, u + 386]) {
      const w = a > u + 380 ? 24 : 42;
      wallQuad(g, 'A', edge + 1, a, a + w, 72, 105, midnight);
      wallQuad(g, 'A', edge + 1.5, a + 4, a + w - 4, 77, 101, glass);
      line(g, P(a + 6, edge + 2, 78), P(a + 18, edge + 2, 99), ivory, 1.2);
    }
    wallQuad(g, 'A', edge + 2.5, u + 171, u + 258, 81, 102, midnight);
    for (const b of [v + 14, v + 92]) {
      const a = u + length + 1;
      wallQuad(g, 'B', a, b, b + 15, 52, 64, cab ? gold : rust);
    }
    if (cab) {
      wallQuad(g, 'B', u + length + 1, v + 17, v + 103, 72, 115, midnight);
      wallQuad(g, 'B', u + length + 2, v + 24, v + 96, 79, 107, glass);
    }
  });
  wallLabel(ctx.overlay, 'DELAYED', 'A', v + width + 3, u + 171, u + 258, 91, 12, gold);
}

function stairFlight(ctx: PaintCtx, axis: 'u' | 'v', from: number, to: number, cross: number,
  width: number, deck: number, risesForward: boolean, order: number) {
  const footprint = axis === 'u'
    ? { u0: from, u1: to, v0: cross, v1: cross + width }
    : { u0: cross, u1: cross + width, v0: from, v1: to };
  ctx.obstacle(rectangleFootprint(footprint));
  const steps = 20;
  const run = (to - from) / steps;
  const point = (a: number, b: number, z: number) => axis === 'u' ? P(a, b, z) : P(b, a, z);
  const bottom = risesForward ? from : to;
  const top = risesForward ? to : from;
  for (let i = 0; i < steps; i++) {
    const along = from + i * run;
    const rise = deck * (risesForward ? i + 1 : steps - i) / steps;
    ctx.prop(order + i * .02, g => {
      if (axis === 'u') box(g, along, cross, run, width, rise, slate);
      else box(g, cross, along, width, run, rise, slate);
      line(g, point(along + run - 1, cross + 3, rise + 1),
        point(along + run - 1, cross + width - 3, rise + 1), cream, 1.25);
    });
  }
  ctx.prop(order + .5, g => {
    for (const edge of [cross + 3, cross + width - 3]) {
      line(g, point(bottom, edge, 37), point(top, edge, deck + 37), midnight, 3.5);
      for (let i = 0; i <= 4; i++) {
        const t = i / 4;
        const at = bottom + (top - bottom) * t;
        line(g, point(at, edge, deck * t + 3), point(at, edge, deck * t + 37), steel, 3);
      }
    }
  });
}

function footbridge(ctx: PaintCtx) {
  const u = 2515, width = 112, start = 356, end = 1115, deck = 214;
  const front = u + width;
  const top = deck + 37;
  // The supports stand on the three platforms. Paint the crossing above the
  // carriage roofs, while keeping its panels and rails in local segments.
  for (const v of [398, 744, 1058]) {
    object(ctx, u + 11, v, 27, 29, g => {
      box(g, u + 11, v, 27, 29, 10, steel);
      box(g, u + 16, v + 5, 17, 18, deck - 20, slate, 10);
    });
    object(ctx, front - 34, v, 27, 29, g => {
      box(g, front - 34, v, 27, 29, 10, steel);
      box(g, front - 29, v + 5, 17, 18, deck - 20, slate, 10);
    });
  }
  ctx.obstacle(rectangleFootprint({ u0: u, v0: start, u1: front, v1: end }));
  const crossingOrder = depth(front, end) + 65;
  const panels = 10;
  const span = (end - start) / panels;
  for (let i = 0; i < panels; i++) {
    const a = start + span * i, b = start + span * (i + 1);
    ctx.prop(crossingOrder + i * .04, g => {
      plane(g, [{ u, v: a, z: deck }, { u: front, v: a, z: deck },
        { u: front, v: b, z: deck }, { u, v: b, z: deck }], 0xc9d3d3, false);
      wallQuad(g, 'B', front, a, b, deck - 15, deck, steel, 1, false);
      line(g, P(front, a, deck - 15), P(front, b, deck - 15), midnight, 2.2);
      if (i >= 2) {
        line(g, P(u + 3, a, top), P(u + 3, b, top), midnight, 3);
        line(g, P(u + 3, a, deck), P(u + 3, a, top), steel, 3);
      }
    });
    ctx.prop(crossingOrder + 1 + i * .04, g => {
      wallQuad(g, 'B', front, a, b, deck + 4, top, glass, .43, false);
      line(g, P(front, a, top), P(front, b, top), midnight, 3.3);
      line(g, P(front, a, deck), P(front, a, top), steel, 3);
      if (i === panels - 1) line(g, P(front, b, deck), P(front, b, top), steel, 3);
    });
  }
  // Side openings lead directly into both flights, at one shared deck elevation.
  stairFlight(ctx, 'v', end, end + 281, u, width, deck, false, crossingOrder + 2);
  stairFlight(ctx, 'u', u - 282, u, start, width, deck, true, crossingOrder - 1);
  ctx.prop(crossingOrder + .5, g => {
    line(g, P(u + 3, start, top), P(front, start, top), midnight, 3.3);
  });
  for (const [i, v] of [448, 592, 759, 942].entries()) {
    const { x, y } = P(u + 58, v, deck);
    const spec = ctx.director.next(x, y, { poses: ['walk', 'carry', 'phone'], expression: i % 2 ? 'annoyed' : 'stressed' });
    ctx.supportedChar(x, y, { ...spec, noShadow: true }, crossingOrder + .45 + i * .08);
  }
}

function platformBench(ctx: PaintCtx, u: number, v: number) {
  object(ctx, u, v, 116, 45, g => {
    for (const a of [u + 11, u + 94]) box(g, a, v + 7, 9, 29, 30, navy);
    for (const d of [v + 7, v + 18, v + 29]) box(g, u, d, 116, 8, 6, wood, 30);
    box(g, u + 5, v + 4, 106, 6, 32, slate, 33);
  });
}

function actor(ctx: PaintCtx, cell: number, u: number, v: number, flip = false) {
  const { x, y } = P(u, v);
  if (!ctx.isWalkable(u, v) || !ctx.clear(x, y - 50, 22)) return;
  const spec = ctx.director.next(x, y, { poses: ['carry', 'gesture'], expression: 'stressed', flip });
  ctx.supportedChar(x, y, { ...spec, authoredFilename: `sheet-03-${cell}.webp` }, depth(u, v));
}

function ticketOffice(ctx: PaintCtx) {
  signBoard(ctx, 470, 1240, 135, 'TICKETS & REFUNDS', teal, ivory);
  ctx.structure({ u0: 560, u1: 676, v0: 1240, v1: 1540 }, 'v', (g, { from, to }) => {
    box(g, 560, from, 116, to - from, 63, slate);
    box(g, 560, from, 116, to - from, 7, cream, 63);
    const v = (from + to) / 2;
    wallQuad(g, 'B', 596, from + 6, to - 6, 70, 117, glass, .56);
    box(g, 631, v - 17, 13, 29, 26, midnight, 70);
    paperPile(g, 654, v, 70, 3);
  });
  for (const u of [738, 850, 972]) queueBelts(ctx, u, 1275, 1580);
  for (const [i, u] of [792, 892, 992].entries()) {
    object(ctx, u, 1675, 56, 47, g => {
      box(g, u, 1675, 56, 47, 100, i === 1 ? rust : slate);
      wallQuad(g, 'A', 1723, u + 8, u + 48, 60, 89, midnight);
      wallQuad(g, 'A', 1724, u + 13, u + 43, 65, 83, glass, 1, false);
      line(g, P(u + 18, 1724, 41), P(u + 38, 1724, 41), midnight, 3);
    });
  }
  signBoard(ctx, 900, 1755, 128, 'OUT OF ORDER', rust, ivory);
  actor(ctx, 1, 800, 1584, true);
  setActor(ctx, 491, 1360, 0, { poses: ['phone'], expression: 'stressed' });
}

function departureBoard(ctx: PaintCtx) {
  const u = 1300, v = 1270, w = 540;
  for (const a of [u + 7, u + w - 17]) object(ctx, a, v, 16, 17, g => {
    box(g, a - 3, v - 2, 20, 20, 5, steel);
    box(g, a, v + 2, 13, 13, 263, midnight);
  });
  ctx.structure({ u0: u, u1: u + w, v0: v - 7, v1: v + 10 }, 'u', (g, { from, to }) => {
    box(g, from, v - 7, to - from, 17, 129, midnight, 135);
    wallQuad(g, 'A', v + 11, from, to, 143, 252, 0x30383c);
    for (const z of [224, 202, 174]) line(g, P(from, v + 12, z), P(to, v + 12, z), 0x505453);
  });
  for (const [text, z, size, color] of [
    ['LIVE DEPARTURES', 239, 20, ivory], ['ALL TRAINS DELAYED', 212, 27, gold],
    ['14:21  ·  CANCELLED', 186, 19, 0xe88f37], ['14:37  ·  PLATFORM TBC', 159, 18, gold],
  ] as const) wallLabel(ctx.overlay, text, 'A', v + 13, u + 16, u + w - 16, z, size, color);
  actor(ctx, 4, 1580, 1400);
  actor(ctx, 2, 1450, 1619);
  for (const [u, v, color] of [[1375, 1470, slate], [1670, 1555, plum], [1745, 1625, rust]]) {
    object(ctx, u, v, 46, 36, g => caseBag(g, u, v, color, true));
  }
}

function cafeRestaurant(ctx: PaintCtx) {
  signBoard(ctx, 451, 1855, 142, 'TAKEAWAY CAFÉ', rust, ivory);
  ctx.fixture({ u0: 462, u1: 572, v0: 2055, v1: 2180 }, g => counterCart(g, 471, 2064, teal));
  signBoard(ctx, 1136, 2122, 155, 'STATION RESTAURANT', plum, ivory);
  rug(ctx.ground.addChild(new Graphics()), 1175, 2210, 568, 212, 0xd3b580);
  for (const [i, u, v] of [[0, 719, 1945], [1, 662, 2320], [2, 940, 2250], [3, 1285, 2294], [4, 1555, 2280]]) {
    object(ctx, u - 33, v - 34, 66, 68, g => {
      drum(g, u, v, 9, 40, navy);
      drum(g, u, v, 32, 7, wood, 40);
      drum(g, u - 12, v + 8, 9, 2, ivory, 47);
      drum(g, u - 12, v + 8, 5, 5, rust, 49);
      drum(g, u + 11, v - 5, 5, 10, ivory, 47);
      paper(g, u + 9, v + 9, 47, 15, 12, cream);
    });
    object(ctx, u - 104, v - 15, 43, 45, g => chair(g, u - 104, v - 15, i % 2 ? plum : teal));
    if (i === 1 || i === 4) seatGuest(ctx, u - 82, v + 9, 36, 'right', depth(u - 61, v + 30) + .2);
  }
  actor(ctx, 6, 620, 2121);
}

function serviceRooms(ctx: PaintCtx) {
  object(ctx, 1894, 1844, 96, 103, g => {
    box(g, 1894, 1844, 96, 103, 69, teal);
    box(g, 1899, 1849, 87, 93, 8, cream, 69);
    box(g, 1935, 1862, 17, 49, 23, midnight, 77);
    paper(g, 1958, 1901, 77, 22, 26);
  });
  wallLabel(ctx.overlay, 'INFORMATION', 'B', 1990.5, 1850, 1942, 48, 12, ivory);
  setActor(ctx, 1830, 1915, 0, { poses: ['gesture'], expression: 'focused' });
  setActor(ctx, 2035, 1880, 0, { poses: ['carry'], expression: 'stressed' });
  signBoard(ctx, 2185, 1493, 109, 'SECURITY', teal, ivory);
  signBoard(ctx, 2090, 2073, 142, 'LOST PROPERTY', plum, ivory);
  for (const [i, u, v] of [[0, 2350, 1536], [1, 2275, 2200], [2, 2448, 2295]]) {
    object(ctx, u, v, 102, 80, g => {
      box(g, u, v, 102, 80, 54, i ? slate : midnight);
      box(g, u, v, 102, 80, 6, cream, 54);
      box(g, u + 22, v + 18, 11, 34, 32, midnight, 60);
      paperPile(g, u + 64, v + 47, 60, 2 + i);
      if (i) caseBag(g, u + 40, v + 12, rust, false, 60);
    });
  }
  object(ctx, 2240, 1788, 88, 93, g => handcart(g, 2251, 1796, slate));
  object(ctx, 2445, 1815, 73, 83, g => carton(g, 2445, 1815, 73, 83, 46, wood));
  actor(ctx, 3, 2220, 1635, true);
  actor(ctx, 5, 2372, 2160);
  setActor(ctx, 2460, 2195, 0, { poses: ['gesture'], expression: 'annoyed' });
  const marks = ctx.ground.addChild(new Graphics());
  for (const [i, u, v] of [[0, 2330, 2130], [1, 2321, 2080], [2, 2410, 2105], [3, 2282, 2120]]) {
    paper(marks, u, v, .4, 14 + i, 10, i % 2 ? ivory : plum);
  }
}

function transitShelter(ctx: PaintCtx, u: number, v: number, title: string) {
  object(ctx, u, v, 137, 72, g => {
    for (const a of [u + 5, u + 124]) for (const b of [v + 5, v + 62]) {
      box(g, a, b, 7, 7, 121, steel);
    }
    wallQuad(g, 'A', v + 6, u + 8, u + 128, 15, 112, glass, .48);
    box(g, u, v, 137, 72, 8, teal, 120);
    for (const a of [u + 14, u + 96]) box(g, a, v + 24, 6, 14, 30, steel);
    box(g, u + 8, v + 21, 106, 24, 6, wood, 30);
    wallQuad(g, 'A', v + 72.5, u + 8, u + 129, 107, 121, midnight);
  });
  wallLabel(ctx.overlay, title, 'A', v + 73, u + 5, u + 132, 114, 13, ivory);
}

function street(ctx: PaintCtx) {
  transitShelter(ctx, 2730, 2180, 'BUS REPLACEMENT');
  transitShelter(ctx, 1350, -470, 'NIGHT BUS');
  transitShelter(ctx, -415, 1505, 'TAXIS');
  signBoard(ctx, 2701, 1985, 119, 'BUS REPLACEMENT', rust, ivory);
  signBoard(ctx, 1761, 2615, 116, 'TAXI QUEUE', teal, ivory);
  for (const [u, v, kind, color] of [
    [503, 2826, 'hatch', plum], [825, 2830, 'hatch', slate], [1160, 2970, 'estate', rust],
    [1050, 2792, 'hatch', 0xdfa02f], [1275, 2785, 'estate', teal], [1500, 2790, 'van', ivory],
    [1450, 2988, 'hatch', 0xc1cb86], [1686, 2958, 'estate', plum], [2548, 2968, 'hatch', cream],
    [2195, 2910, 'bus', 0xd8ab44], [2350, 2770, 'hatch', 0xdfa02f], [2680, 2580, 'hatch', plum],
    [3180, 1150, 'hatch', cream], [3050, 1325, 'estate', teal], [3076, 1580, 'bus', slate], [3028, 1910, 'hatch', gold], [3105, 2100, 'van', rust], [990, -360, 'estate', plum], [1635, -303, 'hatch', 0xdfa02f],
  ] as const) {
    const [w, d] = vehicleSize[kind];
    object(ctx, u, v, w, d, g => vehicle(g, u, v, kind, color));
  }
  for (const [u, v] of [[660, 2655], [1250, 2670], [1640, 3140], [2310, 2655], [2980, 1810], [3410, 1555], [1150, -382], [1675, -85], [-344, 1757]]) {
    object(ctx, u - 13, v - 13, 26, 26, g => lamp(g, u, v, 139));
  }
  for (const [u, v] of [[302, 1590], [177, 2007], [1190, 2660], [2720, 1777], [3445, 1788], [1460, 3245], [1016, 3195], [1188, 3310], [1690, 3205]]) {
    platformBench(ctx, u, v);
  }
  object(ctx, 1403, 3200, 202, 83, g => {
    box(g, 1403, 3200, 202, 83, 95, plum);
    box(g, 1403, 3200, 202, 86, 9, wood, 95);
    wallQuad(g, 'A', 3284, 1420, 1590, 22, 77, glass);
  });
  wallLabel(ctx.overlay, 'NEWS & COFFEE', 'A', 3287, 1420, 1590, 87, 16, ivory);
  for (const [u, v] of [[-50, 1340], [-65, 1720], [113, 2250], [1635, 3260], [2940, 1450], [3455, 1915], [944, -72], [1550, 73], [1420, -113], [-310, 1310], [-295, 1890],
    [918, 3115], [1148, 3251], [1340, 3136], [1590, 3371], [1846, 3270]]) {
    object(ctx, u - 24, v - 24, 48, 48, g => {
      drum(g, u, v, 22, 18, rust);
      const p = P(u, v, 37);
      for (const [x, y, r] of [[-9, 0, 17], [9, -4, 18], [0, -14, 17]]) {
        g.ellipse(p.x + x, p.y + y, r, r * .76).fill(0x9ac271).stroke(fine);
      }
    });
  }
}

function cast(ctx: PaintCtx) {
  distributeCast(ctx, [
    [480, 330, 2385, 455, 13, 2, 0, ['carry', 'phone', 'walk']],
    [525, 679, 2425, 803, 16, 2, 0, ['lean', 'phone', 'carry']],
    [580, 1035, 2360, 1125, 15, 2, 0, ['walk', 'carry', 'phone']],
    [685, 1258, 1010, 1640, 4, 6, 0, ['gesture', 'stand', 'phone']],
    [1048, 1370, 2040, 1740, 11, 4, 0, ['phone', 'gesture', 'lean']],
    [1230, 1780, 2030, 2025, 8, 3, 0, ['walk', 'carry', 'phone']],
    [430, 1890, 1000, 2450, 5, 4, 0, ['carry', 'lean', 'gesture']],
    [1160, 2170, 1755, 2460, 5, 3, 0, ['gesture', 'phone', 'carry']],
    [2155, 1480, 2555, 1880, 4, 4, 0, ['gesture', 'phone', 'carry']],
    [2080, 2120, 2565, 2450, 5, 4, 0, ['carry', 'gesture', 'phone']],
    [2600, 1790, 2970, 2430, 4, 6, 0, ['phone', 'carry', 'walk']],
    [370, 2520, 2415, 2703, 15, 2, 0, ['walk', 'carry', 'phone']],
    [1050, 3125, 2130, 3370, 7, 2, 0, ['walk', 'carry']],
    [1060, -130, 2160, 220, 7, 2, 0, ['walk', 'carry', 'phone']],
    [-120, 1190, 320, 2180, 3, 6, 0, ['walk', 'phone', 'carry']],
    [1140, -430, 1595, -180, 5, 2, 0, ['carry', 'phone', 'stand']],
    [-335, 1470, -155, 1760, 2, 4, 0, ['phone', 'carry']],
    [3410, 1330, 3540, 1950, 2, 5, 0, ['carry', 'walk']],
  ]);
}

function dressing(ctx: PaintCtx) {
  dress(ctx, { colors: [0xe2583e, 0x2f7fa8, 0xf2b632, 0x6a9a4a, 0x8a5cc7], tables: [[2, 20, 20, 42], [82, 2, 99, 34], [22, 66, 42, 74], [14, 42, 32, 56]], umbrellas: true, picnics: [[66, 2, 82, 14], [2, 84, 22, 99]], chats: [[20, 14, 42, 28], [40, 38, 62, 60], [70, 80, 99, 99], [4, 60, 24, 70]], plants: [[34, 56, 62, 72]],
    gags: [[50, 52, 'DELAYED: LEAVES. IN MAY.'], [12, 30, 'RAIL REPLACEMENT DONKEY'], [88, 16, 'QUIET CARRIAGE? HA.'], [40, 48, 'FIRST CLASS: SAME, BUT SMUG'], [58, 90, 'LOST PROPERTY: ONE HUSBAND'], [10, 90, 'TAXI: £90 OR WALK'], [92, 90, 'MIND THE GAPING']], stunts: [[26, 22, 'loo'], [76, 6, 'bin'], [46, 60, 'case'], [94, 28, 'tub']], stalls: [[10, 24, 'PASTY OF UNKNOWN AGE', 'pies'], [92, 8, 'TINNIES FOR THE 17:04', 'drinks'], [16, 94, 'WARM SANDWICH £11', 'boxes']] });
}

export function railBlueprint(): SceneBlueprint {
  return {
    id: 'rail', biome: 'rail', environmentMode: 'open', world,
    walkablePolygon: walkable, style: {}, floorZones: [], decor: stationFloor, landmarks: [],
    props: [railway, footbridge, ticketOffice, departureBoard, cafeRestaurant, serviceRooms, street,dressing,cast],
    shadowTint: () => 0xc7ceb2, targetTint: 0xefe2c5, crowdIntensity: 0, camouflageCount: 0,
    crowdConfig: { minPerSector: 0, maxCharacters:560, archetypeWeights: { average: 7, elderly: 2, stocky: 2 }, heldProps: ['carry', 'coffee', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('rail', { u: 1881, v: 1518, z: 31 }, [
      { u: 650, v: 1400, z: 85 }, { u: 1322, v: 701, z: 52 }, { u: 2338, v: 2242, z: 77 },
    ], [
      { u: 724, v: 1944, z: 63 }, { u: 1937, v: 934, z: 155 }, { u: 985, v: 745, z: 31 },
    ], 0xa0c0b0),
  };
}
