import type { LevelSchema } from '../types/level';

export function mascotUrl(target: LevelSchema['primary']) {
  return `${import.meta.env.BASE_URL}assets/mascots/${target.artwork}`;
}
