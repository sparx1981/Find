import { Graphics } from 'pixi.js';
import { P, depth, shade, wallQuad } from '../engine/iso';
import { rectangleFootprint } from '../engine/spatial';
import { box, caseBag, drum, fine, glass, ivory, line, navy } from './iso-fittings';
import { chair, object, rug, signBoard, sofa, sofaSize } from './moving-props';
import { distributeCast, panelWall, setActor, supportedHunt, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import { wallLabel } from './signs';
import { paper, queueBelts } from './tax-office';
import type { PaintCtx, SceneBlueprint } from './schema';

const world = { width: 4096, height: 2732 };
const hall = { u0: 400, v0: 490, u1: 2500, v1: 2460 };
const teal = 0x648f89, ochre = 0xc7a05c, terracotta = 0xb86d57;
const steel = 0x788487, rubber = 0x3e4548, cream = 0xe1d5b8, slateFloor = 0x71898a;

function gymFloor(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics());
  g.rect(0, 0, ctx.W, ctx.H).fill(0x8c9799);
  tiledDeck(g, { u0: 355, v0: 445, u1: 2545, v1: 2505 }, -13, 0xaeb1a8, 68);
  tiledDeck(g, hall, 0, 0xd7c8af, 82);
  for (const [u0, u1, v0, v1, color] of [
    [400, 1050, 490, 1050, 0xdccc9f],
    [400, 1050, 1050, 1640, 0xa8bbc1],
    [400, 1050, 1640, 2460, 0xb6b99b],
    [1220, 2500, 490, 1080, 0x969e9d],
    [1220, 2500, 1200, 1810, 0xa4b5ad],
    [1220, 2500, 1940, 2460, 0xb2a6aa],
  ]) tiledDeck(g, { u0, u1, v0, v1 }, .2, color, 63);

  // Cutaway rear walls with a mirror run over the free-weight benches.
  panelWall(g, 'A', hall.v0, hall.u0, hall.u1, 0, 195, 0xe0c477, terracotta);
  panelWall(g, 'B', hall.u0, hall.v0, hall.v1, 0, 195, cream, teal);
  for (let u = 1230; u < 2400; u += 180) {
    wallQuad(g, 'A', 491, u, u + 164, 55, 169, glass);
    for (const offset of [18, 42, 107]) {
      line(g, P(u + offset, 492, 65), P(u + offset + 35, 492, 153), 0xdae9e5, 2);
    }
  }
  wallLabel(ctx.overlay, 'JANUARY AT THE GYM', 'A', 491, 514, 1080, 136, 34, navy);

  for (const [v, color] of [[1050, 0x87a5af], [1640, 0xa0a784]]) {
    ctx.structure({ u0: 400, u1: 885, v0: v, v1: v + 12 }, 'u', (g, { from, to }) =>
      panelWall(g, 'A', v + 9, from, to, 0, 116, color, shade(color, .75)));
  }
  ctx.structure({ u0: 2490, u1: 2500, v0: 635, v1: 2380 }, 'v', (g, { from, to }) =>
    panelWall(g, 'B', 2500, from, to, 0, 40, cream, slateFloor));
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
  signBoard(ctx, 755, 1000, 175, 'CANCELLATIONS', terracotta, ivory);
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
}

function dumbbell(g: Graphics, u: number, v: number, z: number, radius: number) {
  line(g, P(u, v, z), P(u + 25, v, z), steel, 4);
  for (const x of [u, u + 25]) {
    const p = P(x, v, z);
    g.ellipse(p.x, p.y, radius * .72, radius).fill(rubber).stroke(fine);
    g.circle(p.x, p.y, 2).fill(steel);
  }
}

function featuredActor(ctx: PaintCtx, cell: number, u: number, v: number, z = 0, order = depth(u, v) + .2) {
  const { x, y } = P(u, v, z);
  if (!z && !ctx.isWalkable(u, v)) return;
  const supported = cell >= 4;
  const spec = ctx.director.next(x, y, {
    poses: [supported ? 'sit' : cell === 2 ? 'walk' : 'carry'], modes: ['P'],
    archetype: 'average', scale: 1, flip: false,
  });
  ctx.supportedChar(x, y, {
    ...spec, supported, noShadow: z !== 0, authoredFilename: `sheet-03-${cell}.webp`,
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
  signBoard(ctx, 2310, 830, 148, 'RE-RACK IT', ochre, navy);
}

function treadmill(ctx: PaintCtx, u: number, v: number, running: boolean) {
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
  if (running) featuredActor(ctx, 2, u + 78, v + 34, 13);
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
  if (rider) featuredActor(ctx, rider, u + 42, v + 26, 61, depth(u + 115, v + 52) + .2);
}

function cardio(ctx: PaintCtx) {
  signBoard(ctx, 1250, 1355, 195, 'CARDIO', teal, ivory);
  for (const [i, v] of [1308, 1418, 1528, 1638].entries()) {
    treadmill(ctx, 1405, v, i === 1);
    cycle(ctx, 1840, v, i < 3 ? i + 4 : undefined);
    cycle(ctx, 2138, v);
  }
  object(ctx, 2320, 1435, 62, 64, g => {
    box(g, 2320, 1435, 62, 64, 70, slateFloor);
    drum(g, 2351, 1467, 16, 19, glass, 70);
    drum(g, 2351, 1467, 10, 6, ivory, 89);
  });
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

function visitors(ctx: PaintCtx) {
  distributeCast(ctx, [
    [740, 606, 1010, 1000, 3, 4, 0, ['gesture', 'phone', 'carry']],
    [760, 1100, 1030, 1580, 3, 5, 0, ['carry', 'walk', 'stand']],
    [600, 1700, 1000, 2370, 4, 5, 0, ['lean', 'stand', 'carry']],
    [1305, 847, 2315, 1050, 8, 2, 0, ['carry', 'lean', 'gesture']],
    [1600, 1260, 1780, 1730, 2, 6, 0, ['walk', 'phone', 'carry']],
    [1350, 1960, 2360, 2310, 7, 3, 0, ['lean', 'gesture', 'carry']],
  ]);
}

export function gymBlueprint(): SceneBlueprint {
  return {
    id: 'gym', biome: 'gym', environmentMode: 'open', world,
    walkablePolygon: rectangleFootprint(hall), style: {}, floorZones: [],
    decor: gymFloor, props: [reception, lockers, recovery, freeWeights, cardio, machines, visitors], landmarks: [],
    shadowTint: () => 0x9c9e94, targetTint: 0xdaddcf, crowdIntensity: 0, camouflageCount: 0,
    crowdConfig: { minPerSector: 0, maxCharacters: 95, archetypeWeights: { average: 7, stocky: 3, elderly: 1 }, heldProps: ['carry', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('gym', { u: 1005, v: 1812, z: 31 }, [
      { u: 1500, v: 781, z: 57 }, { u: 2219, v: 1555, z: 60 }, { u: 525, v: 2300, z: 78 },
    ], [
      { u: 657, v: 819, z: 85 }, { u: 689, v: 1535, z: 53 }, { u: 2162, v: 2180, z: 78 },
    ], 0x869891),
  };
}
