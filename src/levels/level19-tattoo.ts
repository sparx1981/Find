import { Graphics } from 'pixi.js';
import { P, shade, wallQuad } from '../engine/iso';
import { rectangleFootprint } from '../engine/spatial';
import { box, drum, fine, ivory, line, navy } from './iso-fittings';
import { carton, chair, floorLamp, object, rug, signBoard } from './moving-props';
import { distributeCast, panelWall, setActor, supportedHunt, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import { paper } from './tax-office';
import type { PaintCtx, SceneBlueprint } from './schema';

const world = { width: 4096, height: 2732 };
const hall = { u0: 405, v0: 510, u1: 2510, v1: 2490 };
const plum = 0x826679, slate = 0x68838b, rust = 0xb77661, wood = 0xb7956e;
const boothColors = [plum, slate, rust, 0x7e8766, 0xa48564, 0x757387];

function hallFloor(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics());
  g.rect(0, 0, ctx.W, ctx.H).fill(0x8c9697);
  tiledDeck(g, { u0: 338, v0: 443, u1: 2577, v1: 2557 }, -16, 0xb0aca1, 96);
  tiledDeck(g, hall, 0, 0xd6cbb8, 86);
  tiledDeck(g, { u0: 1810, v0: 1700, u1: 2510, v1: 2490 }, 0, 0xc3b4aa, 57);
  for (const v of [510, 2490]) {
    line(g, P(405, v), P(2510, v), navy, 4);
  }
  panelWall(g, 'A', hall.v0, hall.u0, hall.u1, 0, 190, 0xe4d8c6, slate);
  panelWall(g, 'B', hall.u0, hall.v0, hall.v1, 0, 190, 0xe4d8c6, plum);
  for (let v = 620; v < 2370; v += 165) {
    wallQuad(g, 'B', hall.u0 + 2, v, v + 115, 60, 151, wood);
    wallQuad(g, 'B', hall.u0 + 3, v + 5, v + 110, 65, 146, ivory);
    for (let offset = 20; offset < 100; offset += 28) {
      wallQuad(g, 'B', hall.u0 + 4, v + offset, v + offset + 13, 90, 121, boothColors[(offset + v) % boothColors.length], 1, false);
    }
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

function tattooBooth(ctx: PaintCtx, u: number, v: number, color: number) {
  rug(ctx.ground.addChild(new Graphics()), u + 9, v + 12, 224, 167, shade(color, .8));
  ctx.structure({ u0: u, u1: u + 235, v0: v, v1: v + 8 }, 'u', (g, { from, to }) => {
    panelWall(g, 'A', v, from, to, 0, 115, color, shade(color, .72));
    for (let a = from + 12; a + 25 < to; a += 34) {
      wallQuad(g, 'A', v + 1, a, a + 25, 66, 103, ivory);
      wallQuad(g, 'A', v + 2, a + 7, a + 19, 77, 93, rust, 1, false);
    }
  });
  object(ctx, u + 42, v + 44, 103, 56, g => {
    box(g, u + 50, v + 53, 87, 40, 34, navy);
    box(g, u + 42, v + 44, 103, 56, 9, slate, 34);
    box(g, u + 43, v + 46, 27, 52, 9, 0x93a3a1, 43);
  });
  object(ctx, u + 163, v + 55, 43, 40, g => {
    box(g, u + 163, v + 55, 43, 40, 54, 0xa4a8a0);
    for (let i = 0; i < 3; i++) drum(g, u + 174 + i * 9, v + 72, 3, 7, boothColors[i], 54);
  });
  floorLamp(ctx, u + 34, v + 112, 0xd7b878);
  seatGuest(ctx, u + 90, v + 77, 44, 'right');
  setActor(ctx, u + 145, v + 144, 0, { poses: ['lean'], expression: 'focused', flip: true });
}

function expo(ctx: PaintCtx) {
  signBoard(ctx, 610, 675, 365, 'FLASH MARKET', plum, ivory);
  signBoard(ctx, 1050, 2420, 345, 'BEST IN SHOW', navy, ivory);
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
    tattooBooth(ctx, 955, v, boothColors[i]);
    tattooBooth(ctx, 1450, v, boothColors[i + 3]);
  }

  ctx.structure({ u0: 810, u1: 1345, v0: 2270, v1: 2430 }, 'u', (g, { from, to }) => {
    box(g, from, 2270, to - from, 160, 44, wood);
    box(g, from, 2290, to - from, 132, 7, plum, 44);
  });
  object(ctx, 1130, 2320, 54, 48, g => {
    box(g, 1130, 2320, 54, 48, 82, navy, 51);
    paper(g, 1140, 2326, 134);
  });
  setActor(ctx, 1195, 2321, 51, { poses: ['gesture'], expression: 'focused' });
  for (const u of [888, 992, 1096, 1200, 1304]) for (const v of [2040, 2150]) {
    object(ctx, u, v, 43, 48, g => chair(g, u, v, slate));
    seatGuest(ctx, u + 22, v + 26, 36, 'right');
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
    seatGuest(ctx, 2262, v + 23, 36, 'left');
  }
  // A permanent misspelling, a second opinion, and a very necessary coffee break.
  for (const v of [1040, 1440, 1840]) {
    setActor(ctx, 1272, v, 0, { poses: ['gesture', 'carry'], expression: 'stressed' });
    setActor(ctx, 1345, v + 50, 0, { poses: ['stand', 'phone'], expression: 'detached' });
  }
  distributeCast(ctx, [
    [670, 730, 846, 1920, 2, 9, 0, ['carry', 'walk', 'lean']],
    [1250, 645, 2300, 755, 10, 2, 0, ['walk', 'phone']],
    [1790, 830, 2340, 1770, 5, 7, 0, ['walk', 'carry', 'gesture']],
    [1710, 1960, 2030, 2390, 3, 4, 0, ['carry', 'phone', 'lean']],
  ]);
}

export function tattooBlueprint(): SceneBlueprint {
  return {
    id: 'tattoo', biome: 'tattoo', world, environmentMode: 'open',
    walkablePolygon: rectangleFootprint(hall), style: {}, floorZones: [],
    decor: hallFloor, props: [expo], landmarks: [],
    shadowTint: () => 0xb3a694, targetTint: 0xe3c9ba,
    camouflageCount: 0, crowdIntensity: 0,
    crowdConfig: { minPerSector: 0, maxCharacters: 115, archetypeWeights: { average: 7, stocky: 2, elderly: 1 }, heldProps: ['carry', 'coffee', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('tattoo', { u: 1815, v: 1910, z: 31 }, [
      { u: 550, v: 1287, z: 73 }, { u: 1090, v: 2335, z: 70 }, { u: 2161, v: 1962, z: 78 },
    ], [
      { u: 1647, v: 1338, z: 73 }, { u: 542, v: 2000, z: 71 }, { u: 2156, v: 2409, z: 77 },
    ], 0x81766d),
  };
}
