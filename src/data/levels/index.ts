import type { LevelSchema } from '../../types/level';
import l1 from './level-01.json';
import l2 from './level-02.json';
import l3 from './level-03.json';
import l4 from './level-04.json';

export const LEVELS = [l1, l2, l3, l4] as unknown as LevelSchema[];

/** Planned campaign (spec §5). Levels beyond the playable ones show as locked. */
export const UPCOMING = [
  'Chaotic Family Christmas Dinner',
  'Black Friday Electronics Stampede',
  'Sunday Brunch in Shoreditch',
  'School Nativity Play Backstage',
  'A&E Waiting Room on a Friday Night',
  'Tech Conference Afterparty',
];

export const getLevel = (id: string) => LEVELS.find((l) => l.id === id);
