import { Assets, Sprite, type Texture } from 'pixi.js';
import type { Archetype, CharMode, CharacterExpression, PoseKind } from '../engine/characters/director';
import { depth, unproject } from '../engine/iso';
import { supportedHunt } from './scene-details';
import type { PaintCtx, SceneBlueprint } from './schema';

const world = { width: 3200, height: 2050 };
const artUrl = `${import.meta.env.BASE_URL}assets/level-art/bedtime-house.webp`;

// Mark supports on a 950 × 633 proof of the illustrated set. These coordinates
// include the projected height of the upstairs floor, stairs and tabletops.
type ArtPoint = readonly [x: number, y: number];
const screen = ([x, y]: ArtPoint) => ({ x: x * world.width / 950, y: y * world.height / 633 });
const floorPoint = (point: ArtPoint) => {
  const { x, y } = screen(point);
  return unproject(x, y);
};

const walkable = [[35,211],[104,163],[127,33],[828,25],[900,205],[923,344],
  [899,513],[935,614],[45,622],[25,477],[38,327]] as const;

// Conservative floor exclusions on the painted furniture. Stair treads and
// the gaps beside beds, tables and the sofa have their own authored foot anchors.
const fixtures: readonly (readonly ArtPoint[])[] = [
  [[115,139],[180,150],[173,191],[119,197]],
  [[260,154],[324,153],[321,192],[263,192]],
  [[467,103],[555,99],[555,132],[466,132]],
  [[677,133],[785,125],[790,146],[678,163]],
  [[663,406],[744,395],[756,432],[686,455]],
  [[196,379],[279,367],[308,388],[276,425],[199,411]],
];

interface StagedActor {
  feet: ArtPoint;
  mode: CharMode;
  pose: PoseKind;
  expression: CharacterExpression;
  archetype: Archetype;
  scale: number;
  sprite?: number;
  flip?: boolean;
}

const cast: readonly StagedActor[] = [
  // One more story. The aunt opens the book as a child arrives with a second one.
  { feet:[297,218], mode:'P', pose:'gesture', expression:'amused', archetype:'average', scale:1.06, sprite:3, flip:true },
  { feet:[220,213], mode:'F', pose:'carry', expression:'focused', archetype:'child', scale:.71, sprite:4 },
  { feet:[452,148], mode:'F', pose:'gesture', expression:'annoyed', archetype:'child', scale:.9 },
  { feet:[607,146], mode:'F', pose:'carry', expression:'detached', archetype:'average', scale:1.0 },
  // Water queue. The kid with the empty cup faces the sink while someone else towels off.
  { feet:[813,174], mode:'P', pose:'gesture', expression:'smile', archetype:'child', scale:.70, sprite:5 },
  { feet:[749,190], mode:'B', pose:'carry', expression:'annoyed', archetype:'child', scale:.86 },
  { feet:[897,210], mode:'F', pose:'gesture', expression:'focused', archetype:'average', scale:1.02, flip:true },
  // Laundry traffic on the landing and stairs.
  { feet:[482,260], mode:'B', pose:'walkAway', expression:'amused', archetype:'child', scale:.72, sprite:6, flip:true },
  { feet:[490,371], mode:'B', pose:'carry', expression:'focused', archetype:'average', scale:1.12, sprite:1 },
  // Two sides of the blanket fort and the railway on the rug.
  { feet:[329,370], mode:'P', pose:'stand', expression:'annoyed', archetype:'child', scale:.91, flip:true },
  { feet:[259,473], mode:'B', pose:'carry', expression:'annoyed', archetype:'child', scale:.91, flip:true },
  { feet:[105,438], mode:'F', pose:'lean', expression:'amused', archetype:'average', scale:1.10 },
  // The tea is cold again. The misplaced sock is next to the toaster.
  { feet:[607,484], mode:'F', pose:'gesture', expression:'stressed', archetype:'average', scale:1.14, sprite:2 },
  { feet:[788,467], mode:'F', pose:'carry', expression:'surprised', archetype:'average', scale:1.10, flip:false },
  { feet:[790,407], mode:'P', pose:'stand', expression:'annoyed', archetype:'child', scale:.90, flip:true },
  // The pavements and path outside are part of the same evening.
  { feet:[358,588], mode:'F', pose:'walk', expression:'neutral', archetype:'average', scale:1.05 },
  { feet:[416,593], mode:'B', pose:'walkAway', expression:'amused', archetype:'child', scale:.71, flip:false },
  { feet:[572,619], mode:'P', pose:'stand', expression:'focused', archetype:'average', scale:1.04, flip:true },
];

async function illustratedHouse(ctx: PaintCtx) {
  const texture = await Assets.load<Texture>(artUrl);
  const house = new Sprite(texture);
  house.width = world.width;
  house.height = world.height;
  ctx.backdrop.addChild(house);
}

function stageHouse(ctx: PaintCtx) {
  for (const fixture of fixtures) ctx.obstacle(fixture.map(floorPoint));
  for (const { feet, mode, pose, expression, archetype, scale, sprite, flip } of cast) {
    const { x, y } = screen(feet);
    const { u, v } = floorPoint(feet);
    ctx.supportedChar(x, y, {
      ...ctx.director.next(x, y, { poses: [pose], modes: [mode], expression, archetype, scale: scale * 1.2, flip }),
      authoredFilename: sprite ? `sheet-02-${sprite}.webp` : undefined,
      noShadow: false,
    }, depth(u, v));
  }
}

export function bedtimeBlueprint(): SceneBlueprint {
  return {
    id: 'bedtime',
    biome: 'bedtime',
    environmentMode: 'open',
    world,
    walkablePolygon: walkable.map(floorPoint),
    style: { shade: { top: 1, left: .84, right: .73 } },
    floorZones: [],
    backdrop: illustratedHouse,
    shadowTint: (x, y) => y < 735
      ? x < 1180 ? 0xc28b83 : x < 2150 ? 0xa0b1a4 : 0x9eb3af
      : x < 1200 ? 0xb89aa3 : x > 1850 ? 0xa8ae8b : 0xc19d79,
    targetTint: 0xf3ddca,
    landmarks: [],
    props: [stageHouse],
    camouflageCount: 0,
    crowdIntensity: 0,
    crowdConfig: { minPerSector: 0, maxCharacters: cast.length, archetypeWeights: { average: 1, child: 1 }, heldProps: [] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('bedtime', { ...floorPoint([527, 518]), z: 31 }, [
      floorPoint([159, 168]), floorPoint([548, 130]), floorPoint([858, 131]),
    ], [
      floorPoint([139, 341]), floorPoint([704, 392]), floorPoint([464, 204]),
    ], 0xb99162),
  };
}
