import { useEffect } from 'react';
import { HURRY_LINES, SPOKEN_HURRIES, type Impatience } from '../data/roasts';
import { audio } from '../services/audio';
import { useGameStore } from '../store/useGameStore';

/** Seconds of play without finding a bird before each moan. The last gap repeats. */
const GAPS = [45, 38, 32, 26, 22, 18, 15];
/** Two moans in each mood before the pigeon gets ruder. */
const MOODS: readonly Impatience[] = ['mild', 'mild', 'cross', 'cross', 'furious'];

/** The pigeon hurries the player along. Finding any bird calms him down again. */
export function useImpatience(round: unknown) {
  useEffect(() => {
    let waited = 0, moans = 0, found = 0, seen = Date.now();
    const recent: string[] = [];
    const timer = setInterval(() => {
      const now = Date.now(), s = useGameStore.getState();
      const step = Math.min(2, (now - seen) / 1000);
      seen = now;
      if (s.status !== 'playing') {
        if (s.status !== 'paused') waited = moans = 0;
        return;
      }
      if (s.bonusFound.length !== found) {
        found = s.bonusFound.length;
        waited = moans = 0;
        return;
      }
      waited += step;
      // Let the player finish reading whatever is already on screen.
      if (waited < GAPS[Math.min(moans, GAPS.length - 1)] || s.toast) return;
      const mood = MOODS[Math.min(moans, MOODS.length - 1)];
      const lines = HURRY_LINES[mood].filter(line => !recent.includes(line));
      const line = lines[Math.floor(Math.random() * lines.length)];
      recent.push(line);
      if (recent.length > 5) recent.shift();
      s.showToast(line);
      const take = (HURRY_LINES[mood] as readonly string[]).indexOf(line) + 1;
      if (take <= SPOKEN_HURRIES[mood]) audio.say(`hurry-${mood}`, 1, take);
      waited = 0;
      moans++;
    }, 500);
    return () => clearInterval(timer);
  }, [round]);
}
