import { Assets, Sprite, type Texture } from 'pixi.js';
import { unproject } from '../engine/iso';
import { supportedHunt } from './scene-details';
import type { PaintCtx, SceneBlueprint } from './schema';

const world = { width: 4096, height: 2732 };
const artUrl = `${import.meta.env.BASE_URL}assets/level-art/orbital-terminal.webp`;

// Supports are marked on the 1536 × 1024 illustration, including the raised lounge.
const at = (x: number, y: number) => unproject(x * world.width / 1536, y * world.height / 1024);
const terminalFloor = [
  at(22, 240), at(345, 278), at(648, 257), at(743, 293), at(984, 429),
  at(1330, 621), at(933, 748), at(818, 778), at(324, 737), at(387, 588),
];

async function paintTerminal(ctx: PaintCtx) {
  const texture = await Assets.load<Texture>(artUrl);
  const terminal = new Sprite(texture);
  terminal.width = world.width;
  terminal.height = world.height;
  ctx.backdrop.addChild(terminal);
}

export function spaceportBlueprint(): SceneBlueprint {
  return {
    id: 'spaceport',
    biome: 'spaceport',
    environmentMode: 'open',
    world,
    walkablePolygon: terminalFloor,
    style: { shade: { top: 1, left: .85, right: .74 } },
    floorZones: [],
    backdrop: paintTerminal,
    shadowTint: () => 0xb4a58d,
    targetTint: 0xecddc9,
    landmarks: [],
    props: [],
    camouflageCount: 0,
    crowdIntensity: 0,
    // The illustration stages its own travellers and staff against the actual furniture.
    crowdConfig: { minPerSector: 0, maxCharacters: 0, archetypeWeights: { average: 1 }, heldProps: [] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('spaceport', { ...at(1087, 828), z: 31 }, [
      at(78, 121), at(1132, 561), at(735, 732),
    ], [
      at(1288, 774), at(325, 913), at(1053, 268),
    ], 0xaf8d69),
  };
}
