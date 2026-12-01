import type { LevelSchema } from '../types/level';
import type { SceneBlueprint } from './schema';
import { P } from '../engine/iso';
import l1 from './data/level-01.json';
import l2 from './data/level-02.json';
import l3 from './data/level-03.json';
import festival from './data/level-festival.json';
import christmas from './data/level-christmas.json';
import { christmasBlueprint } from './level6-christmas';
import l4 from './data/level-04.json';
import { legacyBlueprint } from './legacy/blueprint';
import { airportBlueprint } from './level4-airport';
import { portalooTheme } from './legacy/portaloo';
import { officeBlueprint } from './level1-office';
import { festivalBlueprint } from './level3-festival';
import { ikeaBlueprint } from './level2-ikea';

/** Gameplay data (names, roasts, par times) lives in JSON; hit positions come from each blueprint's targetPlacement. */
export const LEVELS = [l1, l2, festival, l3, l4, christmas] as unknown as LevelSchema[];

const blueprints: Record<string, () => SceneBlueprint> = {
  office: officeBlueprint,
  ikea: ikeaBlueprint,
  festival: festivalBlueprint,
  christmas: christmasBlueprint,
  airport: airportBlueprint,
  portaloo: () => ({
    ...legacyBlueprint('portaloo', portalooTheme, 0x86a35a),
    biome: 'portaloo',
    targetTint: 0xf0f5df,
  }),
};

export const getBlueprint = (level: LevelSchema) => blueprints[level.theme]();

/** Convert floor placements to screen hitboxes (keeps radii from the JSON). Idempotent. */
export function resolveLevel(level: LevelSchema, bp: SceneBlueprint): LevelSchema {
  const at = (f: { u: number; v: number; z?: number }) => P(f.u, f.v, f.z ?? 0);
  if (bp.legacy) return level;
  const t = bp.targetPlacement;
  const set = (h: { x: number; y: number }, f?: { u: number; v: number; z?: number }) => { if (f) { const p = at(f); h.x = Math.round(p.x); h.y = Math.round(p.y); } };
  set(level.primary.hitbox, t.primary);
  for (const b of level.bonus) set(b.hitbox, t.bonus[b.id]);
  for (const d of level.decoys) set(d.hitbox, t.decoys[d.id]);
  return level;
}

/** Planned campaign (spec §5). Levels beyond the playable ones show as locked. */
export const UPCOMING = [
  'Black Friday Electronics Stampede',
  'Sunday Brunch in Shoreditch',
  'School Nativity Play Backstage',
  'A&E Waiting Room on a Friday Night',
  'Tech Conference Afterparty',
];

export const getLevel = (id: string) => LEVELS.find((l) => l.id === id);
