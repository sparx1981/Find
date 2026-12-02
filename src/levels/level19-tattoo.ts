import { Graphics } from 'pixi.js';
import { P, depth, shade, wallQuad } from '../engine/iso';
import { wallPlane } from '../engine/planes';
import { rectangleFootprint } from '../engine/spatial';
import { box, drum, fine, gold, ivory, line, navy, vehicle, vehicleSize } from './iso-fittings';
import { carton, chair, floorLamp, object, rug, signBoard } from './moving-props';
import { distributeCast, panelWall, setActor, supportedHunt, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import { counterCart, paper, queueBelts } from './tax-office';
import { wallLabel } from './signs';
import type { PaintCtx, SceneBlueprint } from './schema';

const world = { width: 4096, height: 2732 };
const hall = { u0: 405, v0: 510, u1: 2510, v1: 2490 };
const plum = 0x826679, slate = 0x68838b, rust = 0xb77661, wood = 0xb7956e;
const boothNames = ['OLD SCHOOL', 'FINE LINE', 'COVER-UPS', 'WALK-INS', 'BLACKWORK', 'STENCIL CHECK'];
const boothColors = [plum, slate, rust, 0x7e8766, 0xa48564, 0x757387];

function hallFloor(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics());
  g.rect(0, 0, ctx.W, ctx.H).fill(0x9ca2a0);
  for (let v = 600; v <= 2196; v += 133) {
    line(g, P(2618, v), P(2842, v), 0xded4b8, 3);
    line(g, P(2620, v + 42), P(2620, v + 93), 0xa7a87a, 3);
  }
  for (const [v, kind, color] of [
    [627, 'van', ivory], [770, 'hatch', slate], [899, 'estate', rust],
    [1043, 'hatch', 0x788361], [1301, 'van', plum], [1430, 'estate', 0x548c93],
    [1565, 'hatch', gold], [1691, 'van', 0xc2bdb0], [1832, 'hatch', 0x974c49],
    [2095, 'estate', 0x6c728a],
  ] as const) {
    const [w, d] = vehicleSize[kind];
    object(ctx, 2640, v, w, d, car => vehicle(car, 2640, v, kind, color));
  }
  tiledDeck(g, { u0: 338, v0: 443, u1: 2577, v1: 2557 }, -16, 0xb0aca1, 96);
  tiledDeck(g, hall, 0, 0xd6cbb8, 86);
  tiledDeck(g, { u0: 1810, v0: 1700, u1: 2510, v1: 2490 }, 0, 0xc3b4aa, 57);
  for (const v of [510, 2490]) {
    line(g, P(405, v), P(2510, v), navy, 4);
  }
  panelWall(g, 'A', hall.v0, hall.u0, hall.u1, 0, 190, 0xe4d8c6, slate);
  panelWall(g, 'B', hall.u0, hall.v0, hall.v1, 0, 190, 0xe4d8c6, plum);
  for (const axis of ['A', 'B'] as const) {
    const fixed = axis === 'A' ? hall.v0 : hall.u0;
    const onWall = (a: number, z: number) => axis === 'A' ? P(a, fixed + 5, z) : P(fixed + 5, a, z);
    const limit = axis === 'A' ? hall.u1 : hall.v1;
    for (let a = 625, i = 0; a + 165 < limit; a += 192, i++) {
      if (axis === 'B' || a + 135 < 850 || a > 1370) {
        wallQuad(g, axis, fixed + 2, a, a + 135, 50, 149, wood);
        wallQuad(g, axis, fixed + 3, a + 6, a + 129, 56, 143, ivory);
        const decal = ctx.ground.addChild(new Graphics());
        decal.setFromMatrix(wallPlane(axis, fixed + 4, a + 67, 100));
        flashMotif(decal, boothColors[i % boothColors.length], i, 3.3);
      }
      line(g, onWall(a, 169), onWall(a + 192, 169), navy, 3);
      line(g, onWall(a, 186), onWall(a + 192, 186), navy, 3);
      for (let b = a; b < a + 192; b += 48) {
        line(g, onWall(b, 169), onWall(b + 24, 186), slate, 2);
        line(g, onWall(b + 24, 186), onWall(b + 48, 169), slate, 2);
      }
    }
  }
  wallQuad(g, 'A', hall.v0 + 6, 850, 1370, 83, 159, plum);
  wallLabel(ctx.overlay, 'TATTOO CONVENTION', 'A', hall.v0 + 7, 850, 1370, 121, 35, ivory);
}

function flashMotif(g: Graphics, color: number, index: number, scale: number) {
  const p = (n: number) => n * scale;
  switch (index % 3) {
    case 0:
      g.moveTo(0, p(9)).bezierCurveTo(p(-19), p(-3), p(-7), p(-15), 0, p(-7))
        .bezierCurveTo(p(7), p(-15), p(19), p(-3), 0, p(9)).fill(color).stroke(fine);
      break;
    case 1:
      g.ellipse(0, p(-2), p(10), p(8)).fill(color).stroke(fine);
      g.rect(p(-5), p(2), p(10), p(7)).fill(color).stroke(fine);
      for (const x of [-4, 4]) g.circle(p(x), p(-2), p(2)).fill(navy);
      break;
    default:
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * .4;
        g.circle(p(6 * Math.cos(a)), p(6 * Math.sin(a)), p(4)).fill(color).stroke(fine);
      }
      g.circle(0, 0, p(2.7)).fill(gold).stroke(fine);
  }
}

function flashPrint(g: Graphics, u: number, v: number, z: number, color: number, index: number) {
  paper(g, u, v, z, 32, 23, ivory);
  const p = P(u + 16, v + 11, z + 1);
  if (index % 2) {
    g.ellipse(p.x, p.y, 7, 4).fill(color).stroke(fine);
    g.circle(p.x - 3, p.y - 1, 1.5).fill(navy).circle(p.x + 3, p.y - 1, 1.5).fill(navy);
  } else {
    g.poly([p.x, p.y - 6, p.x + 8, p.y, p.x, p.y + 6, p.x - 8, p.y]).fill(color).stroke(fine);
  }
}

function boothCast(ctx: PaintCtx, index: number, u: number, v: number, z: number, seated: boolean) {
  const { x, y } = P(u, v, z);
  if (!seated && !ctx.isWalkable(u, v)) return;
  const sheet = index < 3 ? '03' : '04';
  const cell = index % 3 + (seated ? 4 : 1);
  const spec = ctx.director.next(x, y, {
    poses: [seated ? 'sit' : 'lean'], modes: ['P'], archetype: 'average',
    scale: seated ? .95 : 1, flip: !seated,
  });
  ctx.supportedChar(x, y, {
    ...spec, supported: seated, noShadow: seated, authoredFilename: `sheet-${sheet}-${cell}.webp`,
  }, depth(u, v) + .2);
}

function tattooBooth(ctx: PaintCtx, u: number, v: number, index: number) {
  const color = boothColors[index];
  const consultation = index === 2 || index === 5;
  const compactChair = index === 1 || index === 4;
  rug(ctx.ground.addChild(new Graphics()), u + 9, v + 12, 224, 167, shade(color, .8));
  ctx.structure({ u0: u, u1: u + 235, v0: v, v1: v + 8 }, 'u', (g, { from, to }) => {
    panelWall(g, 'A', v, from, to, 0, 135, color, shade(color, .72));
    for (let a = from + 12; a + 25 < to; a += 34) {
      wallQuad(g, 'A', v + 1, a, a + 25, 66, 103, ivory);
      wallQuad(g, 'A', v + 2, a + 7, a + 19, 77, 93, rust, 1, false);
    }
  });
  ctx.structure({ u0: u, u1: u + 8, v0: v + 8, v1: v + 132 }, 'v', (g, { from, to }) =>
    panelWall(g, 'B', u + 7, from, to, 0, 99, shade(color, .9), shade(color, .7)));
  wallLabel(ctx.overlay, boothNames[index], 'A', v + 2, u + 32, u + 211, 119, 15, navy);
  if (consultation) {
    object(ctx, u + 42, v + 44, 103, 56, g => {
      box(g, u + 47, v + 49, 93, 46, 50, wood);
      box(g, u + 42, v + 44, 103, 56, 6, ivory, 50);
      flashPrint(g, u + 58, v + 54, 56, color, index);
      flashPrint(g, u + 99, v + 60, 56, rust, index + 1);
    });
    object(ctx, u + 58, v + 117, 43, 45, g => chair(g, u + 58, v + 117, color));
    boothCast(ctx, index, u + 81, v + 143, 36, true);
  } else if (compactChair) {
    object(ctx, u + 51, v + 49, 72, 60, g => {
      chair(g, u + 60, v + 51, color);
      box(g, u + 100, v + 96, 20, 12, 47, slate);
      box(g, u + 86, v + 90, 41, 21, 7, navy, 47);
    });
    boothCast(ctx, index, u + 83, v + 77, 36, true);
  } else {
    object(ctx, u + 42, v + 44, 103, 56, g => {
      box(g, u + 50, v + 53, 87, 40, 34, navy);
      box(g, u + 42, v + 44, 103, 56, 9, slate, 34);
      box(g, u + 43, v + 46, 27, 52, 9, 0x93a3a1, 43);
    });
    boothCast(ctx, index, u + 90, v + 77, 44, true);
  }
  object(ctx, u + 163, v + 55, 43, 40, g => {
    box(g, u + 163, v + 55, 43, 40, 54, 0xa4a8a0);
    for (let i = 0; i < 3; i++) drum(g, u + 174 + i * 9, v + 72, 3, 7, boothColors[i], 54);
  });
  floorLamp(ctx, u + 34, v + 112, 0xd7b878);
  boothCast(ctx, index, u + 151, v + 156, 0, false);
}

function cutawayEdges(ctx: PaintCtx) {
  for (const [from, to] of [[510, 1200], [1530, 2490]]) {
    ctx.structure({ u0: 2498, u1: 2510, v0: from, v1: to }, 'v', (g, segment) =>
      panelWall(g, 'B', 2510, segment.from, segment.to, 0, 55, 0xd9cdbc, slate));
  }
  const g = ctx.ground.addChild(new Graphics());
  for (const u of [2530, 2546, 2562]) {
    line(g, P(u, 1220, -8), P(u, 1500, -8), 0xe7dac2, 4);
  }
}

function vendorPopUps(ctx: PaintCtx) {
  for (const [u, v, title, color] of [
    [1835, 875, 'TACO CART', rust],
    [2310, 1575, 'INK & ALE', slate],
  ] as const) {
    ctx.fixture({ u0: u - 8, u1: u + 100, v0: v - 8, v1: v + 112 }, g => {
      counterCart(g, u, v, color);
      wallQuad(g, 'B', u + 94, v + 5, v + 99, 25, 46, color);
      for (let i = 0; i < 3; i++) {
        if (title === 'INK & ALE') {
          drum(g, u + 48 + i * 11, v + 69, 5, 13, 0x9e612d, 55);
          drum(g, u + 48 + i * 11, v + 69, 5, 2, ivory, 67);
        } else {
          drum(g, u + 48 + i * 11, v + 69, 8, 2, ivory, 55);
          box(g, u + 44 + i * 11, v + 66, 8, 6, 5, gold, 57);
        }
      }
    });
    wallLabel(ctx.overlay, title, 'B', u + 94.5, v + 5, v + 99, 35, 13, ivory);
    setActor(ctx, u - 52, v + 45, 0, { poses: ['gesture'], expression: 'focused' });
    setActor(ctx, u + 139, v + 34, 0, { poses: ['stand', 'phone'], expression: 'detached' });
  }

  object(ctx, 634, 1735, 67, 112, g => {
    box(g, 634, 1735, 67, 112, 43, plum);
    box(g, 638, 1740, 59, 102, 4, ivory, 43);
    for (let v = 1752, i = 0; v < 1826; v += 24, i++) {
      box(g, 644, v, 19, 17, 6, boothColors[i], 47);
      paper(g, 670, v, 47, 18, 15, gold);
    }
  });
  signBoard(ctx, 631, 1728, 115, 'FLASH RAFFLE', plum, ivory);
  setActor(ctx, 743, 1762, 0, { poses: ['carry'], expression: 'focused' });
}

function expo(ctx: PaintCtx) {
  vendorPopUps(ctx);
  signBoard(ctx, 610, 675, 365, 'FLASH MARKET', plum, ivory);
  signBoard(ctx, 1870, 655, 180, 'MERCH', slate, ivory);
  signBoard(ctx, 2290, 1170, 160, 'CHECK-IN', plum, ivory);

  ctx.structure({ u0: 2030, u1: 2310, v0: 584, v1: 654 }, 'u', (g, { from, to }) => {
    box(g, from, 584, to - from, 70, 42, slate);
    for (let u = from + 14, i = 0; u + 48 < to; u += 47, i++) {
      for (let z = 42; z <= 57; z += 5) box(g, u, 598, 34, 29, 4, boothColors[(i + z) % boothColors.length], z);
    }
  });
  object(ctx, 1960, 610, 45, 138, g => {
    for (const v of [617, 735]) {
      box(g, 1975, v, 8, 9, 102, navy);
      box(g, 1964, v, 33, 8, 7, navy);
    }
    box(g, 1976, 617, 6, 127, 6, navy, 97);
    for (let i = 0; i < 5; i++) {
      const v = 624 + i * 22;
      const color = boothColors[i];
      wallQuad(g, 'B', 1978, v, v + 18, 60, 90, color);
      wallQuad(g, 'B', 1979, v + 3, v + 15, 57, 86, color);
      wallQuad(g, 'B', 1980, v + 7, v + 11, 76, 82, ivory, 1, false);
    }
  });
  object(ctx, 2350, 1330, 88, 115, g => {
    box(g, 2350, 1330, 88, 115, 58, plum);
    paper(g, 2371, 1350, 58, 45, 35, ivory);
    drum(g, 2400, 1410, 10, 5, gold, 58);
  });
  queueBelts(ctx, 2265, 1255, 1515);
  setActor(ctx, 2300, 1400, 0, { poses: ['carry'], expression: 'annoyed' });
  ctx.structure({ u0: 893, u1: 1278, v0: 2420, v1: 2432 }, 'u', (g, { from, to }) => {
    box(g, from, 2420, to - from, 12, 47, plum, 201);
  });
  for (const u of [898, 1260]) {
    object(ctx, u, 2420, 12, 12, g => box(g, u, 2420, 12, 12, 150, plum, 51));
  }
  wallLabel(ctx.overlay, 'BEST IN SHOW', 'A', 2432.5, 893, 1278, 224, 25, ivory);
  signBoard(ctx, 1880, 1760, 265, 'AFTERCARE CAFÉ', rust, ivory);

  for (const [i, v] of [875, 1225, 1575, 1925].entries()) {
    object(ctx, 495, v, 94, 168, g => {
      box(g, 495, v, 94, 168, 55, boothColors[i]);
      for (let j = 0; j < 5; j++) {
        flashPrint(g, 506, v + 12 + 29 * j, 55, boothColors[j], j);
        flashPrint(g, 548, v + 12 + 29 * j, 55, rust, j + 1);
      }
    });
  }

  for (const [i, v] of [855, 1255, 1655].entries()) {
    tattooBooth(ctx, 955, v, i);
    tattooBooth(ctx, 1450, v, i + 3);
  }

  ctx.structure({ u0: 810, u1: 1345, v0: 2270, v1: 2430 }, 'u', (g, { from, to }) => {
    box(g, from, 2270, to - from, 160, 44, wood);
    box(g, from, 2290, to - from, 132, 7, plum, 44);
  });
  object(ctx, 1045, 2340, 44, 45, g => {
    box(g, 1045, 2340, 44, 45, 39, plum, 51);
    drum(g, 1067, 2363, 13, 4, gold, 90);
    drum(g, 1067, 2363, 5, 13, gold, 94);
    drum(g, 1067, 2363, 12, 15, gold, 107);
  });
  object(ctx, 1130, 2320, 54, 48, g => {
    box(g, 1130, 2320, 54, 48, 82, navy, 51);
    paper(g, 1140, 2326, 134);
  });
  setActor(ctx, 1195, 2321, 51, { poses: ['gesture'], expression: 'focused' });
  for (const u of [888, 992, 1096, 1200, 1304]) for (const v of [2040, 2150]) {
    object(ctx, u, v, 43, 48, g => chair(g, u, v, slate));
    if ((u === 888 || u === 1200) && v === 2040) seatGuest(ctx, u + 22, v + 26, 36, 'right');
  }

  ctx.structure({ u0: 2280, u1: 2440, v0: 1780, v1: 2220 }, 'v', (g, { from, to }) => {
    box(g, 2280, from, 160, to - from, 57, rust);
    box(g, 2280, from, 160, to - from, 6, wood, 57);
    const v = (from + to) / 2;
    for (const u of [2320, 2340, 2360]) drum(g, u, v, 7, 11, ivory, 63);
    box(g, 2400, v - 14, 23, 28, 24, slate, 63);
  });
  object(ctx, 1940, 1805, 72, 81, g => {
    carton(g, 1940, 1805, 68, 66, 34, wood, 0, true);
    for (const [i, color] of boothColors.entries()) box(g, 1950, 1814 + i * 8, 42, 7, 8, color, 33);
  });

  for (const [i, v] of [1935, 2200, 2380].entries()) {
    object(ctx, 2120, v, 90, 74, g => {
      for (const u of [2125, 2196]) for (const y of [v + 5, v + 61]) box(g, u, y, 8, 8, 54, wood);
      box(g, 2120, v, 90, 74, 6, wood, 54);
      drum(g, 2144, v + 26, 7, 10, ivory, 60);
      paper(g, 2160, v + 29, 60, 34, 24, boothColors[i]);
    });
    object(ctx, 2240, v, 44, 45, g => chair(g, 2240, v, plum));
    if (i === 1) seatGuest(ctx, 2262, v + 23, 36, 'left');
  }
  // Stage small groups around their own props, leaving the crossing aisle clear.
  for (const [u, v, name, pose] of [
    [1265, 1055, 'SPELLCHECK SOLD SEPARATELY', 'gesture'],
    [1250, 1460, 'MUM HAS SEEN IT', 'phone'],
    [1240, 1850, 'COVER-UP CONSULTS', 'carry'],
  ] as const) {
    signBoard(ctx, u + 45, v + 48, 128, name, ivory, navy);
    setActor(ctx, u, v, 0, { poses: [pose], expression: 'stressed' });
    setActor(ctx, u + 102, v - 28, 0, { poses: ['stand', 'lean'], expression: 'detached' });
  }
  distributeCast(ctx, [
    [670, 730, 846, 1920, 2, 9, 0, ['carry', 'walk', 'lean']],
    [1250, 645, 2300, 755, 10, 2, 0, ['walk', 'phone']],
    [1790, 830, 2230, 1730, 4, 6, 0, ['walk', 'carry', 'gesture']],
    [1710, 1960, 2030, 2390, 3, 4, 0, ['carry', 'phone', 'lean']],
  ]);
}

export function tattooBlueprint(): SceneBlueprint {
  return {
    id: 'tattoo', biome: 'tattoo', world, environmentMode: 'open',
    walkablePolygon: rectangleFootprint(hall), style: {}, floorZones: [],
    decor: hallFloor, props: [cutawayEdges, expo], landmarks: [],
    shadowTint: () => 0xb3a694, targetTint: 0xe3c9ba,
    camouflageCount: 0, crowdIntensity: 0,
    crowdConfig: { minPerSector: 0, maxCharacters: 115, archetypeWeights: { average: 7, stocky: 2, elderly: 1 }, heldProps: ['carry', 'coffee', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('tattoo', { u: 1815, v: 1910, z: 31 }, [
      { u: 550, v: 1287, z: 73 }, { u: 1085, v: 2360, z: 103 }, { u: 2161, v: 1962, z: 78 },
    ], [
      { u: 1647, v: 1338, z: 73 }, { u: 542, v: 2000, z: 71 }, { u: 2156, v: 2409, z: 77 },
    ], 0x81766d),
  };
}
