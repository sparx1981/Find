import type { LevelSchema } from '../types/level';
import type { SceneBlueprint } from './schema';
import { P } from '../engine/iso';
import l1 from './data/level-01.json';
import l2 from './data/level-02.json';
import l3 from './data/level-03.json';
import festival from './data/level-festival.json';
import christmas from './data/level-christmas.json';
import { christmasBlueprint } from './level6-christmas';
import { airportBlueprint } from './level4-airport';
import { blackFridayBlueprint } from './level5-black-friday';
import { brunchBlueprint } from './level7-brunch';
import { pantoBlueprint } from './level8-panto';
import { waitingRoomBlueprint } from './level9-waiting-room';
import { launderetteBlueprint } from './level11-launderette';
import { conferenceBlueprint } from './level10-conference';
import { aquariumBlueprint } from './level12-aquarium';
import { weddingBlueprint } from './level13-wedding';
import { supermarketBlueprint } from './level14-supermarket';
import { railBlueprint } from './level15-rail';
import { galleryBlueprint } from './level16-gallery';
import { gymBlueprint } from './level17-gym';
import { carBootBlueprint } from './level18-car-boot';
import { tattooBlueprint } from './level19-tattoo';
import { spaceportBlueprint } from './level20-orbital';
import { bedtimeBlueprint } from './level21-bedtime';
import { drivingBlueprint } from './level22-driving';
import { taxDeadlineBlueprint } from './level23-tax';
import { movingDayBlueprint } from './level24-moving';
import { ferryBlueprint } from './level25-ferry';
import { pubQuizBlueprint } from './level26-pub-quiz';
import { henDoBlueprint } from './level27-hen-do';
import { kebabBlueprint } from './level28-kebab';
import { speedDatingBlueprint } from './level29-speed-dating';
import { clubToiletsBlueprint } from './level30-club-toilets';
import { karaokeBlueprint } from './level31-karaoke';
import { casinoBlueprint } from './level32-casino';
import { halloweenBlueprint } from './level33-halloween';
import { bingoBlueprint } from './level34-bingo';
import { walkOfShameBlueprint } from './level35-walk-of-shame';
import { officeBlueprint } from './level1-office';
import { festivalBlueprint } from './level3-festival';
import { ikeaBlueprint } from './level2-ikea';
import { campaignBlueprint, campaignLevels } from './campaign';
import { activitiesFor } from './activity-plans';
import { searchLayout } from './search-layouts';
import { VENUES } from './campaign-data';

/** Gameplay data (names, roasts, par times) lives in JSON; hit positions come from each blueprint's targetPlacement. */
export const LEVELS = [l1, l2, festival, l3, campaignLevels[0], christmas, ...campaignLevels.slice(1)] as LevelSchema[];

const blueprints: Record<string, () => SceneBlueprint> = {
  office: officeBlueprint,
  ikea: ikeaBlueprint,
  festival: festivalBlueprint,
  christmas: christmasBlueprint,
  airport: airportBlueprint,
  ...Object.fromEntries(VENUES.map(venue => [venue.key, () => campaignBlueprint(venue)])),
  brunch: brunchBlueprint,
  panto: pantoBlueprint,
  'waiting-room': waitingRoomBlueprint,
  launderette: launderetteBlueprint,
  'tech-party': conferenceBlueprint,
  'black-friday': blackFridayBlueprint,
  aquarium: aquariumBlueprint,
  wedding: weddingBlueprint,
  supermarket: supermarketBlueprint,
  rail: railBlueprint,
  gallery: galleryBlueprint,
  gym: gymBlueprint,
  'car-boot': carBootBlueprint,
  tattoo: tattooBlueprint,
  spaceport: spaceportBlueprint,
  bedtime: bedtimeBlueprint,
  'driving-test': drivingBlueprint,
  'tax-deadline': taxDeadlineBlueprint,
  'moving-day': movingDayBlueprint,
  'ferry-fiasco': ferryBlueprint,
  'pub-quiz': pubQuizBlueprint,
  'hen-do': henDoBlueprint,
  'kebab': kebabBlueprint,
  'speed-dating': speedDatingBlueprint,
  'club-toilets': clubToiletsBlueprint,
  karaoke: karaokeBlueprint,
  casino: casinoBlueprint,
  halloween: halloweenBlueprint,
  bingo: bingoBlueprint,
  'walk-of-shame': walkOfShameBlueprint,
};

const nightsOut = ['pub-quiz', 'hen-do', 'kebab', 'speed-dating', 'club-toilets', 'karaoke', 'casino', 'halloween', 'bingo', 'walk-of-shame'];
/** These scenes stage every activity themselves. */
const hasOwnCast = new Set(['office', 'ikea', 'festival', 'christmas', 'airport', 'black-friday', 'brunch', 'panto', 'waiting-room', 'tech-party', 'launderette',
  'aquarium', 'wedding', 'supermarket', 'rail', 'gallery', 'gym', 'car-boot', 'tattoo',
  ...nightsOut]);

export const getBlueprint = (level: LevelSchema): SceneBlueprint => {
  const blueprint = blueprints[level.theme]();
  const hunt = searchLayout(level.theme);
  return {
    ...blueprint,
    activityAreas: hasOwnCast.has(level.theme) ? undefined : activitiesFor(level.theme),
    pigeonWidth: hunt.width ?? (level.theme === 'bedtime' || nightsOut.includes(level.theme) ? 67 : undefined),
    targetPlacement: {
      ...blueprint.targetPlacement,
      alternateSpots: blueprint.targetPlacement.alternateSpots ?? hunt.alternateSpots,
    },
  };
};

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

export const getLevel = (id: string) => LEVELS.find(l => l.id === (id === 'level-04' ? 'level-black-friday' : id));
