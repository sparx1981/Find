import { floorBoundary } from '../../engine/spatial';
import type { SceneBlueprint } from '../schema';
import type { Theme } from '../../engine/common';
import { DEFAULT_STYLE } from '../../engine/style';

/**
 * Wraps an old-style Theme (which paints itself into the static layer) as a SceneBlueprint so un-converted levels still
 * run through the same engine: their static world is baked into the same 4x3 mipmapped tile grid.
 */
export function legacyBlueprint(id: string, theme: Theme, tint: number): SceneBlueprint {
  return {
    id, style: DEFAULT_STYLE, world: { width: 4096, height: 2732 }, shadowTint: () => tint,
    walkablePolygon: floorBoundary(4096, 2732),
    floorZones: [{ tile: 'plain', colors: [tint, tint] }], landmarks: [], props: [],
    crowd: { archetypeWeights: { average: 1 }, wardrobe: { tops: ['#888888'], trousers: ['#333333'] }, heldProps: [], camouflage: { rate: 0, colours: [] } },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    targetPlacement: { primary: { u: 0, v: 0 }, bonus: {}, decoys: {} },
    visuals: theme, legacy: theme,
  };
}
