import { Assets, Sprite, type Texture } from 'pixi.js';
import { unproject } from '../engine/iso';
import { supportedHunt } from './scene-details';
import type { PaintCtx, SceneBlueprint } from './schema';

const world = { width: 4096, height: 2732 };
const artUrl = `${import.meta.env.BASE_URL}assets/level-art/tattoo-convention.webp`;

// Supports are marked on the 1536 × 1024 illustration, including tabletops and equipment carts.
const at = (x: number, y: number) => unproject(x * world.width / 1536, y * world.height / 1024);
const hallFloor = [
  at(97, 495), at(450, 277), at(722, 199), at(796, 153),
  at(1080, 174), at(1455, 539), at(1518, 1000), at(56, 1000),
];

async function paintHall(ctx: PaintCtx) {
  const texture = await Assets.load<Texture>(artUrl);
  const hall = new Sprite(texture);
  hall.width = world.width;
  hall.height = world.height;
  ctx.backdrop.addChild(hall);
}

export function tattooBlueprint(): SceneBlueprint {
  return {
    id: 'tattoo',
    biome: 'tattoo',
    environmentMode: 'open',
    world,
    walkablePolygon: hallFloor,
    style: { shade: { top: 1, left: .85, right: .74 } },
    floorZones: [],
    backdrop: paintHall,
    shadowTint: () => 0xb4a58d,
    targetTint: 0xe3c9ba,
    landmarks: [],
    props: [],
    camouflageCount: 0,
    crowdIntensity: 0,
    // The illustration stages its own artists, clients and visitors against the actual furniture.
    crowdConfig: { minPerSector: 0, maxCharacters: 0, archetypeWeights: { average: 1 }, heldProps: [] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('tattoo', { ...at(570, 732), z: 31 }, [
      at(107, 393), at(1186, 231), at(863, 850),
    ], [
      at(257, 800), at(1303, 674), at(807, 335),
    ], 0x81766d),
  };
}
