import { Graphics } from 'pixi.js';
import { P, depth, shade, unproject, wallQuad } from '../engine/iso';
import { box, drum, fine, freight, glass, glassPane, gold, ivory, lamp, line, navy, rails, vehicle, vehicleSize } from './iso-fittings';
import { carton, chair, object, signBoard } from './moving-props';
import { distributeCast, panelWall, setActor, supportedHunt, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import { wallLabel } from './signs';
import { counterCart, paper, paperPile, queueBelts } from './tax-office';
import type { PaintCtx, SceneBlueprint } from './schema';

const world = { width: 4096, height: 2732 };
const hall = { u0: 350, v0: 525, u1: 2550, v1: 2480 };
const walkable = ([[0, 0], [world.width, 0], [world.width, world.height], [0, world.height]] as const)
  .map(([x, y]) => unproject(x, y));
const teal = 0x567d75, rust = 0xab5e4e, cream = 0xe4d9bd, steel = 0x8c9998;
const plum = 0x8f6774, wood = 0xc1a178, olive = 0x879464;
const packaging = [rust, 0xc68f4c, olive, 0x668ca5, plum];

function partition(ctx: PaintCtx, axis: 'A' | 'B', at: number, from: number, to: number, color: number, height = 128) {
  const footprint = axis === 'A' ? { u0: from, v0: at - 5, u1: to, v1: at + 5 }
    : { u0: at - 5, v0: from, u1: at + 5, v1: to };
  ctx.structure(footprint, axis === 'A' ? 'u' : 'v', (g, section) =>
    panelWall(g, axis, at, section.from, section.to, 0, height, color, shade(color, .78)));
}

function floor(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics());
  g.rect(0, 0, ctx.W, ctx.H).fill(0xc0bbab);
  tiledDeck(g, { u0: -1300, v0: -1300, u1: 4160, v1: 4160 }, -8, 0xc3bdad, 102);
  tiledDeck(g, { u0: 280, v0: 490, u1: 2850, v1: 2560 }, -3, 0xbfbcb0, 82);
  tiledDeck(g, hall, 0, 0xded2b4, 64);
  for (const [u0, v0, u1, v1, color] of [
    [350, 1380, 938, 2050, 0xcbb4a2], [350, 2090, 825, 2480, 0xabbdb7],
    [1920, 1970, 2550, 2480, 0xb7c1b6], [2060, 525, 2550, 1430, 0xc9d2c8],
  ]) tiledDeck(g, { u0, v0, u1, v1 }, .2, color, 58);
  tiledDeck(g, { u0: 260, v0: 2710, u1: 3820, v1: 3100 }, -6, 0x868684, 102);
  tiledDeck(g, { u0: 3040, v0: -100, u1: 3370, v1: 3550 }, -6, 0x8b8988, 102);
  tiledDeck(g, { u0: 1075, v0: -380, u1: 2480, v1: 380 }, -5, 0xb4b3a5, 102);
  tiledDeck(g, { u0: -640, v0: 615, u1: 305, v1: 1625 }, -5, 0xa6ac9b, 84);
  tiledDeck(g, { u0: 920, v0: -990, u1: 2210, v1: -422 }, -5, 0xc9aa91, 66);
  tiledDeck(g, { u0: 1000, v0: 3185, u1: 2110, v1: 4100 }, -5, 0xb3bea1, 85);
  tiledDeck(g, { u0: 3440, v0: 1060, u1: 4040, v1: 2110 }, -5, 0xaeb9a3, 85);
  for (let u = 330; u < 2930; u += 150) line(g, P(u, 2910, -4), P(u + 58, 2910, -4), ivory, 3);
  for (let v = 590; v < 2620; v += 152) line(g, P(3200, v, -4), P(3200, v + 60, -4), ivory, 3);
  for (let u = 1900; u < 2080; u += 26) line(g, P(u, 2730, -4), P(u, 3072, -4), ivory, 9);
  for (const u of [1190, 1440, 1690, 1940, 2190]) {
    line(g, P(u, -375, -4), P(u, -103, -4), ivory, 2.5);
  }

  panelWall(g, 'A', 525, 350, 1030, 0, 165, 0xd9c898, teal);
  panelWall(g, 'A', 525, 1185, 2550, 0, 165, 0xd9c898, teal);
  panelWall(g, 'B', 350, 525, 1265, 0, 174, 0xb2c6c6, teal);
  for (const u of [460, 675, 1280, 1500, 1715, 1950, 2170, 2370]) {
    glassPane(g, u, 525.7, 139, 42, 65);
  }
  wallLabel(ctx.overlay, 'MIDNIGHT SUPERMARKET', 'A', 526, 1380, 2040, 121, 33, navy);
  partition(ctx, 'A', 1380, 350, 764, 0xbbc3bc, 142);
  partition(ctx, 'B', 938, 1480, 1710, 0xc4c6b4, 133);
  partition(ctx, 'B', 938, 1898, 2050, 0xc4c6b4, 112);
  partition(ctx, 'A', 2090, 350, 665, 0xb4c8bf);
  partition(ctx, 'B', 825, 2220, 2480, 0xb4c8bf, 95);
  partition(ctx, 'B', 2550, 575, 1420, cream, 46);
  partition(ctx, 'B', 2550, 1590, 1950, cream, 46);
  partition(ctx, 'B', 2550, 2120, 2455, cream, 46);
}

function product(g: Graphics, u: number, v: number, z: number, color: number, can: boolean) {
  if (can) {
    drum(g, u + 7, v + 7, 6, 17, color, z);
    drum(g, u + 7, v + 7, 5, 1, steel, z + 17);
    const a = P(u + 6, v + 13, z + 6);
    g.ellipse(a.x, a.y, 2.3, 3.1).fill(ivory);
  } else {
    box(g, u, v, 14, 14, 20, color, z);
    wallQuad(g, 'A', v + 14.4, u + 3, u + 11, z + 7, z + 14, ivory, 1, false);
  }
}

function gondola(ctx: PaintCtx, start: number, end: number, v: number, stock: 'empty' | 'sparse' | 'full') {
  ctx.structure({ u0: start, v0: v, u1: end, v1: v + 62 }, 'u', (g, segment) => {
    const { from, to } = segment;
    const length = to - from;
    box(g, from, v, length, 62, 11, steel);
    box(g, from, v + 4, length, 7, 106, 0xc3c8bf, 11);
    box(g, from, v + 8, 4, 49, 107, steel, 11);
    for (const [row, z] of [17, 47, 77].entries()) {
      box(g, from, v + 9, length, 53, 5, 0xd9d9cd, z);
      box(g, from, v + 60, length, 2, 6, steel, z);
      for (let u = from + 8, col = 0; u + 14 < to - 4; u += 20, col++) {
        if ((row + col) % 2 === 0) wallQuad(g, 'A', v + 62.5, u, u + 9, z + 1, z + 5, ivory, 1, false);
        if (stock === 'empty' || (stock === 'sparse' && (row + col + Math.floor(from / 90)) % 7 !== 0)) continue;
        const color = packaging[(Math.floor(from / 120) + row + Math.floor(col / 3)) % packaging.length];
        product(g, u, v + 42, z + 5, color, (row + col) % 3 !== 0);
      }
    }
    box(g, from, v + 6, length, 23, 5, ivory, 117);
  });
}

function actor(ctx: PaintCtx, cell: number, u: number, v: number, flip = false) {
  const { x, y } = P(u, v);
  if (!ctx.isWalkable(u, v) || !ctx.clear(x, y - 48, 23)) return;
  const spec = ctx.director.next(x, y, { modes: ['P'], poses: ['gesture', 'carry'], expression: 'stressed', flip });
  ctx.supportedChar(x, y, { ...spec, authoredFilename: `sheet-03-${cell}.webp` }, depth(u, v));
}

function trolley(ctx: PaintCtx, u: number, v: number, loaded: boolean) {
  object(ctx, u, v, 68, 49, g => {
    for (const a of [u + 10, u + 55]) for (const b of [v + 6, v + 39]) drum(g, a, b, 5, 6, navy);
    box(g, u + 5, v + 5, 55, 37, 4, steel, 10);
    for (const a of [u + 7, u + 54]) {
      line(g, P(a, v + 8, 12), P(a, v + 8, 49), navy, 2);
      line(g, P(a, v + 41, 12), P(a, v + 41, 49), navy, 2);
    }
    for (const b of [v + 8, v + 41]) {
      for (const z of [22, 30, 38, 47]) line(g, P(u + 8, b, z), P(u + 56, b, z), steel, 1.5);
      for (const a of [u + 15, u + 26, u + 38, u + 48]) line(g, P(a, b, 21), P(a, b, 47), steel, 1.4);
    }
    line(g, P(u + 58, v + 8, 47), P(u + 58, v + 41, 47), steel, 2);
    line(g, P(u + 6, v + 8, 54), P(u + 6, v + 42, 54), rust, 5);
    if (loaded) {
      box(g, u + 19, v + 13, 20, 21, 16, wood, 34);
      product(g, u + 40, v + 21, 35, rust, true);
    }
  });
}

function aisles(ctx: PaintCtx) {
  signBoard(ctx, 445, 681, 154, 'FRESH PRODUCE', teal, ivory);
  signBoard(ctx, 825, 788, 199, 'SOLD OUT. AGAIN.', rust, ivory);
  gondola(ctx, 880, 1890, 692, 'empty');
  gondola(ctx, 1080, 2000, 941, 'sparse');
  gondola(ctx, 1040, 1970, 1196, 'full');
  gondola(ctx, 1390, 2150, 1480, 'full');
  for (const [i, u, v] of [[0, 519, 906], [1, 716, 1090], [2, 497, 1140]]) {
    object(ctx, u, v, 113, 79, g => {
      box(g, u, v, 113, 79, 42, wood);
      box(g, u + 4, v + 4, 105, 71, 6, cream, 42);
      for (let a = 0; a < 7; a++) for (let b = 0; b < 3; b++) {
        if (i === 1 && (a + b) % 3 !== 0) continue;
        drum(g, u + 12 + a * 14, v + 14 + b * 23, 5, 5, i === 2 ? gold : olive, 48);
      }
    });
  }
  for (const [i, v] of [692, 862, 1032, 1200].entries()) {
    object(ctx, 2205, v, 100, 103, g => {
      box(g, 2205, v, 100, 103, 53, steel);
      box(g, 2210, v + 8, 90, 91, 5, cream, 53);
      for (const a of [2220, 2250, 2278]) product(g, a, v + 25, 58, packaging[i], false);
      wallQuad(g, 'B', 2305.6, v + 9, v + 94, 25, 50, glass);
      line(g, P(2306, v + 21, 30), P(2306, v + 42, 46), ivory, 1.4);
    });
  }
  signBoard(ctx, 2385, 790, 152, 'FREEZERS', teal, ivory);
  for (const [u, v, load] of [[820, 1060, false], [1300, 1090, true], [1960, 1130, false], [2043, 1580, true]] as const) {
    trolley(ctx, u, v, load);
  }
  actor(ctx, 2, 1570, 842, true);
  actor(ctx, 4, 1746, 1638);
}

function fallenStock(ctx: PaintCtx) {
  signBoard(ctx, 1670, 1268, 138, 'DOMINO EFFECT', plum, ivory);
  const g = ctx.ground.addChild(new Graphics());
  const spill = P(1820, 1390);
  g.moveTo(spill.x - 26, spill.y).quadraticCurveTo(spill.x - 31, spill.y - 12, spill.x - 5, spill.y - 9)
    .quadraticCurveTo(spill.x + 29, spill.y - 16, spill.x + 26, spill.y - 1)
    .quadraticCurveTo(spill.x + 8, spill.y + 16, spill.x - 26, spill.y).fill(0x9e5245);
  g.ellipse(spill.x + 31, spill.y + 8, 6, 3).fill(rust);
  for (const [i, u, v, z] of [
    [0, 1758, 1269, 114], [1, 1785, 1299, 86], [2, 1812, 1330, 53], [3, 1833, 1358, 24],
    [4, 1859, 1392, 0], [5, 1771, 1417, 0], [6, 1843, 1422, 0],
  ]) {
    object(ctx, u, v, 19, 18, g => {
      if (i < 4) {
        const a = P(u + 8, v + 8, z);
        g.poly([a.x - 2, a.y - 14, a.x + 4, a.y - 17, a.x + 15, a.y - 11, a.x + 10, a.y - 8])
          .fill(shade(packaging[i], 1.13)).stroke(fine);
        g.poly([a.x + 10, a.y - 8, a.x + 15, a.y - 11, a.x + 9, a.y + 6, a.x + 4, a.y + 9])
          .fill(shade(packaging[i], .77)).stroke(fine);
        g.poly([a.x - 9, a.y + 3, a.x - 2, a.y - 14, a.x + 10, a.y - 8, a.x + 4, a.y + 9])
          .fill(packaging[i]).stroke(fine);
        line(g, { x: a.x - 4, y: a.y - 7 }, { x: a.x + 6, y: a.y - 2 }, ivory, 2.2);
      } else {
        product(g, u, v, z, packaging[i % packaging.length], i % 2 === 1);
      }
    });
  }
  actor(ctx, 1, 1738, 1369);
  setActor(ctx, 1940, 1374, 0, { poses: ['gesture'], expression: 'surprised' }, 18);
  for (const [u, v] of [[2100, 1330], [2095, 1380]]) {
    object(ctx, u, v, 37, 39, g => carton(g, u, v, 36, 38, 19, wood, 0, true));
  }
}

function cafeAndSecurity(ctx: PaintCtx) {
  signBoard(ctx, 454, 1430, 150, 'SUPERMARKET CAFÉ', rust, ivory);
  ctx.fixture({ u0: 448, v0: 1618, u1: 558, v1: 1738 }, g => counterCart(g, 456, 1626, teal));
  for (const [i, u, v] of [[0, 672, 1510], [1, 670, 1790], [2, 762, 1974], [3, 490, 1875]]) {
    object(ctx, u - 31, v - 31, 62, 62, g => {
      drum(g, u, v, 7, 38, navy);
      drum(g, u, v, 30, 6, wood, 38);
      drum(g, u - 12, v + 4, 8, 9, ivory, 44);
      drum(g, u + 12, v - 7, 8, 3, cream, 44);
      paper(g, u + 4, v + 6, 44, 16, 14);
    });
    object(ctx, u - 100, v - 16, 42, 43, g => chair(g, u - 100, v - 16, plum));
    if (i !== 0) object(ctx, u + 51, v - 34, 45, 45, g => chair(g, u + 51, v - 34, teal));
    if (i === 1) seatGuest(ctx, u - 78, v + 7, 36, 'right', depth(u - 58, v + 27) + .1);
  }
  const stain = ctx.ground.addChild(new Graphics());
  const p = P(644, 1669);
  stain.ellipse(p.x, p.y, 21, 9).fill(0x987759);
  stain.ellipse(p.x + 24, p.y + 5, 4, 2).fill(0x987759);
  actor(ctx, 6, 631, 1640);

  signBoard(ctx, 429, 2140, 121, 'SECURITY', teal, ivory);
  object(ctx, 470, 2280, 112, 79, g => {
    box(g, 470, 2280, 112, 79, 58, teal);
    box(g, 470, 2280, 112, 79, 8, steel, 58);
    for (const v of [2294, 2318]) {
      box(g, 490, v, 12, 22, 19, navy, 66);
      wallQuad(g, 'B', 503, v + 3, v + 19, 69, 82, glass, 1, false);
    }
    paperPile(g, 540, 2320, 66, 3);
  });
  actor(ctx, 3, 640, 2301);
  queueBelts(ctx, 874, 2200, 2420);
}

function checkout(ctx: PaintCtx) {
  signBoard(ctx, 1065, 1821, 151, 'CHECKOUT', teal, ivory);
  for (const [i, u] of [1120, 1375, 1630].entries()) {
    const v = 1975 + (i % 2) * 35;
    ctx.structure({ u0: u, v0: v, u1: u + 71, v1: v + 154 }, 'v', (g, { from, to }) => {
      box(g, u, from, 71, to - from, 63, steel);
      box(g, u + 8, from, 54, to - from, 5, 0x384649, 63);
      if (from === v) {
        box(g, u + 41, v + 17, 23, 20, 22, navy, 68);
        wallQuad(g, 'A', v + 38, u + 44, u + 61, 73, 87, glass);
        product(g, u + 17, v + 58, 68, olive, false);
      }
    });
    trolley(ctx, u + 122, v - 185, i !== 1);
    queueBelts(ctx, u + 127, v - 125, v + 72);
  }
  actor(ctx, 5, 1490, 2130, true);
  for (const [i, u] of [1120, 1375, 1630].entries()) {
    const v = 1975 + i % 2 * 35;
    for (const offset of [-89, 3, 95]) {
      setActor(ctx, u + 177, v + offset, 0,
        { poses: ['carry', 'phone'], expression: 'annoyed', flip: true }, 21);
    }
  }
  signBoard(ctx, 1920, 2160, 217, 'SELF CHECKOUT', rust, ivory);
  for (const [i, u] of [1900, 2024, 2148, 2272, 2396].entries()) {
    const v = i % 2 ? 2280 : 2255;
    object(ctx, u, v, 66, 55, g => {
      box(g, u, v, 66, 55, 61, slateBody);
      box(g, u + 6, v + 9, 22, 37, 36, steel, 61);
      wallQuad(g, 'B', u + 29, v + 14, v + 40, 71, 94, 0xbf4c43);
      line(g, P(u + 29.5, v + 18, 84), P(u + 29.5, v + 36, 84), cream, 2);
      box(g, u + 35, v + 8, 23, 40, 6, navy, 61);
    });
  }
  signBoard(ctx, 2446, 1954, 126, 'STAFF CALLED', plum, ivory);
  for (const [u, v] of [[1880, 2360], [2150, 2037], [2350, 2394]]) trolley(ctx, u, v, true);
}

const slateBody = 0x929c9d;

function street(ctx: PaintCtx) {
  signBoard(ctx, 2615, 2090, 133, 'ENTRANCE', teal, ivory);
  signBoard(ctx, 2560, 1582, 129, 'TROLLEYS', teal, ivory);
  for (const [u, v, kind, color] of [
    [626, 2820, 'hatch', rust], [948, 2970, 'estate', teal], [1310, 2790, 'van', cream],
    [1444, 2970, 'hatch', plum], [2240, 2775, 'van', slateBody], [2550, 2940, 'hatch', olive],
    [3060, 1395, 'estate', teal], [3077, 1690, 'van', rust], [3045, 2110, 'hatch', 0x7b91a5],
    [1175, -225, 'van', cream], [1483, -215, 'hatch', teal], [1830, -185, 'estate', plum],
  ] as const) {
    const [w, d] = vehicleSize[kind];
    object(ctx, u, v, w, d, g => vehicle(g, u, v, kind, color));
  }
  for (const [u, v] of [[1020, 3175], [1630, 3230], [2530, 2580], [2910, 1595], [1270, -81], [-170, 1590]]) {
    object(ctx, u - 12, v - 12, 24, 24, g => lamp(g, u, v, 137));
  }
  for (const [u, v] of [[2670, 1650], [2763, 1655], [2830, 1840], [1040, 2600], [200, 1710]]) trolley(ctx, u, v, false);
  for (const [u, v] of [[1120, 3230], [1730, 3390], [2660, 2410], [2980, 1920], [-200, 1320], [1950, 260], [1260, 80]]) {
    object(ctx, u - 25, v - 25, 50, 50, g => {
      drum(g, u, v, 22, 20, rust);
      const p = P(u, v, 42);
      for (const [x, y, r] of [[-9, 0, 17], [9, -4, 18], [0, -14, 17]]) {
        g.ellipse(p.x + x, p.y + y, r, r * .7).fill(olive).stroke(fine);
      }
    });
  }
}

function bench(ctx: PaintCtx, u: number, v: number) {
  object(ctx, u, v, 104, 36, g => {
    for (const a of [u + 9, u + 86]) box(g, a, v + 3, 8, 30, 24, navy);
    box(g, u, v, 104, 36, 7, wood, 24);
    box(g, u, v, 104, 6, 30, wood, 30);
    line(g, P(u + 4, v + 11, 31.5), P(u + 100, v + 11, 31.5), 0x846952);
    line(g, P(u + 4, v + 22, 31.5), P(u + 100, v + 22, 31.5), 0x846952);
  });
}

function outdoorBed(ctx: PaintCtx, u: number, v: number, w: number, d: number, flowering: boolean) {
  object(ctx, u, v, w, d, g => {
    box(g, u, v, w, d, 18, wood);
    box(g, u + 4, v + 4, w - 8, d - 8, 2, 0x6b614b, 18);
    for (let a = 18; a < w - 12; a += 26) for (let b = 16; b < d - 11; b += 27) {
      const p = P(u + a, v + b, 36 + (a + b) % 14);
      g.ellipse(p.x - 3, p.y + 3, 14, 8).fill(0x687e59).stroke(fine);
      g.ellipse(p.x + 7, p.y - 2, 11, 7).fill(olive).stroke(fine);
      if (flowering) g.circle(p.x, p.y - 5, 4).fill((a + b) % 3 ? gold : rust).stroke(fine);
    }
  });
}

function forecourt(ctx: PaintCtx) {
  // Loading yard and the delivery stranded outside the stockroom.
  ctx.structure({ u0: 580, v0: 84, u1: 1010, v1: 294 }, 'u', (g, { from, to }) => {
    box(g, from, 84, to - from, 210, 93, 0xbba992);
    box(g, from, 84, to - from, 210, 8, 0x7d9292, 93);
    wallQuad(g, 'A', 294.6, from + 11, to - 11, 3, 71, steel);
    for (let z = 13; z < 69; z += 9) line(g, P(from + 12, 295, z), P(to - 12, 295, z), 0x6e7977);
  });
  signBoard(ctx, 755, 346, 143, 'DELIVERIES CLOSED', rust, ivory);
  partition(ctx, 'B', -515, 865, 1240, 0xb8b5a4, 148);
  for (const [i, v] of [899, 1150, 1375].entries()) {
    object(ctx, -420, v, 167, 99, g => freight(g, -420, v, 167, [teal, rust, steel][i]));
  }
  signBoard(ctx, -440, 1450, 143, 'LOADING ONLY', teal, ivory);
  object(ctx, -240, 1410, 193, 84, g => vehicle(g, -240, 1410, 'van', 0xc6a36a));
  for (const [u, v] of [[-124, 1240], [-150, 1298], [-217, 1515], [44, 1460]]) {
    object(ctx, u, v, 57, 53, g => {
      carton(g, u, v, 53, 48, 38, wood);
      carton(g, u + 5, v + 5, 37, 34, 21, cream, 38, true);
    });
  }

  // Garden-sale tables run behind the parking bays.
  partition(ctx, 'A', -838, 1080, 2180, 0xc9b18d, 105);
  signBoard(ctx, 1320, -533, 170, 'LAST-CHANCE PLANTS', teal, ivory);
  for (const [i, u] of [1210, 1475, 1710, 1925].entries()) {
    outdoorBed(ctx, u, -775 + i % 2 * 85, 147, 72, i % 2 === 0);
  }
  outdoorBed(ctx, 1995, -498, 146, 67, true);
  bench(ctx, 1625, -477);

  // Bus shelter and planters across the street from the front doors.
  object(ctx, 1390, 3325, 116, 45, g => {
    glassPane(g, 1391, 3326, 114, 8, 92);
    for (const u of [1394, 1502]) box(g, u, 3364, 4, 5, 100, navy);
    box(g, 1390, 3325, 116, 45, 7, teal, 100);
  });
  bench(ctx, 1396, 3398);
  signBoard(ctx, 1240, 3370, 103, 'BUS STOP', teal, ivory);
  outdoorBed(ctx, 1480, 3600, 184, 111, false);
  outdoorBed(ctx, 1675, 3650, 139, 116, true);
  object(ctx, 965, 2800, 291, 93, g => vehicle(g, 965, 2800, 'bus', teal));

  // The cart return, recycling point, and pocket garden at the other road edge.
  signBoard(ctx, 3510, 1440, 132, 'CART RETURN', teal, ivory);
  ctx.structure({ u0: 3510, v0: 1500, u1: 3660, v1: 1508 }, 'u', (g, section) =>
    rails(g, section.from, 1504, section.to, 1504, 0, 49, teal));
  for (const [u, v] of [[3510, 1518], [3578, 1540], [3672, 1555]]) trolley(ctx, u, v, false);
  for (const [u, v] of [[3540, 1810], [3740, 1695], [3500, 2010]]) outdoorBed(ctx, u, v, 127, 77, true);
  for (const [u, v] of [[3625, 1745], [3575, 1950]]) bench(ctx, u, v);
  for (const [u, v] of [[2725, 715], [2730, 963], [2740, 1227]]) outdoorBed(ctx, u, v, 62, 127, false);
  for (const [i, v] of [1300, 1344, 1386].entries()) {
    object(ctx, 3535, v, 32, 32, g => {
      box(g, 3535, v, 32, 32, 49, [teal, olive, plum][i]);
      box(g, 3534, v - 1, 34, 34, 7, steel, 49);
    });
  }
}

function crowd(ctx: PaintCtx) {
  distributeCast(ctx, [
    [455, 625, 840, 1325, 4, 7, 0, ['walk', 'phone', 'carry']],
    [873, 807, 2049, 885, 11, 2, 0, ['phone', 'carry', 'gesture']],
    [935, 1055, 2070, 1156, 10, 2, 0, ['walk', 'gesture', 'lean']],
    [1020, 1285, 2160, 1449, 10, 3, 0, ['gesture', 'carry', 'walk']],
    [2080, 681, 2445, 1400, 3, 7, 0, ['phone', 'carry', 'walk']],
    [445, 1440, 899, 2011, 4, 5, 0, ['gesture', 'lean', 'carry']],
    [1000, 1705, 1735, 2185, 7, 6, 0, ['phone', 'gesture', 'carry']],
    [1820, 1735, 2475, 2190, 6, 5, 0, ['gesture', 'phone', 'carry']],
    [1710, 2230, 2459, 2415, 7, 3, 0, ['walk', 'carry', 'gesture']],
    [865, 2200, 1370, 2465, 4, 4, 0, ['phone', 'carry', 'walk']],
    [2580, 1850, 2950, 2490, 4, 5, 0, ['carry', 'walk', 'gesture']],
    [279, 2508, 2470, 2670, 15, 2, 0, ['walk', 'carry', 'phone']],
    [935, 3150, 1830, 3630, 8, 3, 0, ['carry', 'walk']],
    [1010, -64, 2305, 460, 9, 3, 0, ['walk', 'carry', 'gesture']],
    [-195, 855, 304, 2150, 4, 9, 0, ['walk', 'phone', 'carry']],
    [1100, -660, 2120, -441, 7, 2, 0, ['carry', 'lean', 'gesture']],
    [3450, 1490, 3765, 2010, 3, 5, 0, ['phone', 'carry', 'walk']],
  ]);
}

export function supermarketBlueprint(): SceneBlueprint {
  return {
    id: 'supermarket', biome: 'supermarket', environmentMode: 'open', world,
    walkablePolygon: walkable, style: {}, floorZones: [], decor: floor, landmarks: [],
    props: [aisles, fallenStock, cafeAndSecurity, checkout, street, forecourt, crowd],
    shadowTint: () => 0xb4a58d, targetTint: 0xe4d7bb, crowdIntensity: 0, camouflageCount: 36,
    crowdConfig: { minPerSector: 0, maxCharacters: 260, archetypeWeights: { average: 7, elderly: 2, stocky: 3 }, heldProps: ['carry', 'coffee', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('supermarket', { u: 1636, v: 1595, z: 31 }, [
      { u: 1410, v: 740, z: 91 }, { u: 2243, v: 914, z: 74 }, { u: 1410, v: 2087, z: 82 },
    ], [
      { u: 673, v: 1790, z: 61 }, { u: 1881, v: 1399, z: 31 }, { u: 2297, v: 2311, z: 78 },
    ], 0xa29379),
  };
}
