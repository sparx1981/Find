import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const MISS_PENALTY_S = 3;
export const RADAR_DELAY_SECONDS = 180;
import { monetization } from '../services/monetization';

export type Status = 'idle' | 'playing' | 'paused' | 'celebrating' | 'won';

export interface Floater { id: number; x: number; y: number; text: string }

interface Session {
  status: Status;
  levelId: string;
  startedAt: number;
  pausedAt: number;
  pausedTotal: number;
  penalties: number;
  misses: number;
  bonusFound: string[];
  radarUses: number;
  radarReadyAt: number;
  toast: { id: number; text: string } | null;
  floaters: Floater[];
  finalTime: number;
}

interface Progress {
  bestTimes: Record<string, number>;
  stars: Record<string, number>;
  collectedBonuses: Record<string, string[]>;
}

interface Actions {
  startLevel: (levelId: string) => void;
  pause: () => void;
  resume: () => void;
  addMiss: (x: number, y: number) => void;
  foundBonus: (id: string) => void;
  useRadar: () => void;
  beginCelebration: () => void;
  finish: (stars: number) => void;
  showToast: (text: string) => void;
  removeFloater: (id: number) => void;
  quit: () => void;
}

export type GameState = Session & Progress & Actions;

let uid = 1;

const blank: Session = {
  status: 'idle', levelId: '', startedAt: 0, pausedAt: 0, pausedTotal: 0, penalties: 0, misses: 0,
  bonusFound: [], radarUses: 0, radarReadyAt: 0, toast: null, floaters: [], finalTime: 0,
};

/** Elapsed seconds including penalties. Pass `now` for deterministic UI ticks. */
export function elapsedSeconds(s: Pick<Session, 'status' | 'startedAt' | 'pausedAt' | 'pausedTotal' | 'penalties' | 'finalTime'>, now = Date.now()) {
  if (s.status === 'celebrating' || s.status === 'won') return s.finalTime;
  if (s.status === 'idle') return 0;
  const end = s.status === 'paused' ? s.pausedAt : now;
  return Math.max(0, (end - s.startedAt - s.pausedTotal) / 1000) + s.penalties;
}

export function radarUnlocked(s: Session, now = Date.now()) {
  return (s.status === 'playing' || s.status === 'paused')
    && elapsedSeconds(s, now) - s.penalties >= RADAR_DELAY_SECONDS;
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      ...blank,
      bestTimes: {},
      stars: {},
      collectedBonuses: {},
      startLevel: (levelId) => set({ ...blank, levelId, status: 'playing', startedAt: Date.now() }),
      pause: () => { if (get().status === 'playing') set({ status: 'paused', pausedAt: Date.now() }); },
      resume: () => {
        const s = get();
        if (s.status === 'paused') set({ status: 'playing', pausedTotal: s.pausedTotal + (Date.now() - s.pausedAt) });
      },
      addMiss: (x, y) => set((s) => ({
        penalties: s.penalties + MISS_PENALTY_S,
        misses: s.misses + 1,
        floaters: [...s.floaters, { id: uid++, x, y, text: `+${MISS_PENALTY_S}s` }],
      })),
      foundBonus: (id) => set((s) => {
        if (!s.levelId || s.bonusFound.includes(id)) return s;
        const collected = s.collectedBonuses[s.levelId] ?? [];
        return {
          bonusFound: [...s.bonusFound, id],
          collectedBonuses: collected.includes(id) ? s.collectedBonuses : {
            ...s.collectedBonuses, [s.levelId]: [...collected, id],
          },
        };
      }),
      useRadar: () => set((s) => {
        const now = Date.now();
        if (s.status !== 'playing' || !radarUnlocked(s, now) || now < s.radarReadyAt) return s;
        return { radarUses: s.radarUses + 1, radarReadyAt: now + monetization.radarCooldownMs() };
      }),
      beginCelebration: () => set((s) => ({ status: 'celebrating', finalTime: elapsedSeconds(s) })),
      finish: (stars) => set((s) => {
        const best = s.bestTimes[s.levelId];
        return {
          status: 'won',
          bestTimes: { ...s.bestTimes, [s.levelId]: best === undefined ? s.finalTime : Math.min(best, s.finalTime) },
          stars: { ...s.stars, [s.levelId]: Math.max(s.stars[s.levelId] ?? 0, stars) },
        };
      }),
      showToast: (text) => set({ toast: { id: uid++, text } }),
      removeFloater: (id) => set((s) => ({ floaters: s.floaters.filter((f) => f.id !== id) })),
      quit: () => set({ ...blank }),
    }),
    {
      name: 'wff-progress',
      partialize: (s) => ({ bestTimes: s.bestTimes, stars: s.stars, collectedBonuses: s.collectedBonuses }),
    },
  ),
);
