import type { LevelSchema } from '../types/level';

const lastLayouts = new Map<string, number>();

/** Rotate artwork among the level's vetted spots, without repeating the last hunt. */
export function nextBirdLayout(level: LevelSchema, hasAlternate: boolean) {
  const count = 1 + level.bonus.length;
  let previous = lastLayouts.get(level.id) ?? -1;
  const key = 'wff-bird-layout:' + level.id;
  try {
    const stored = sessionStorage.getItem(key);
    if (stored !== null) previous = Number.parseInt(stored, 10);
  } catch {
    // The in-memory record still works in browsers with restricted storage.
  }
  const valid = Number.isInteger(previous) && previous >= 0 && previous < count * (hasAlternate ? 2 : 1);
  const rotation = valid && count > 1
    ? (previous % count + 1 + Math.floor(Math.random() * (count - 1))) % count
    : Math.floor(Math.random() * count);
  const alternate = hasAlternate && (valid ? previous < count : Math.random() < 0.5);
  const next = rotation + (alternate ? count : 0);
  lastLayouts.set(level.id, next);
  try { sessionStorage.setItem(key, String(next)); } catch { /* Optional storage. */ }
  return { rotation, alternate };
}

/** Keep the palette recognizable, using the scene grade and a small local floor reflection. */
export function birdTint(base: number, floor: number) {
  return [16, 8, 0].reduce((color, shift) => {
    const channel = (base >> shift) & 255, surface = (floor >> shift) & 255;
    return color | (Math.max(0, Math.min(255, Math.round(channel * 0.91 + (surface - 155) * 0.19))) << shift);
  }, 0);
}
