import { useGameStore } from '../store/useGameStore';
import type { LevelSchema } from '../types/level';

export function starRating(found: number, total: number, time: number, par: number) {
  return 1 + (found === total ? 1 : 0) + (time <= par ? 1 : 0);
}

export default function VictoryModal({ level, onReplay }: { level: LevelSchema; onReplay: () => void }) {
  const s = useGameStore();
  if (s.status !== 'won') return null;
  const stars = starRating(s.bonusFound.length, level.bonus.length, s.finalTime, level.parSeconds);
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-sm rounded-3xl border-4 border-black bg-white p-6 text-center text-neutral-900 shadow-2xl">
        <div className="text-5xl">🪽</div>
        <h2 className="mt-1 text-2xl font-black">Found the Flying Fuck!</h2>
        <p className="text-sm text-neutral-500">{level.name}</p>
        <div className="my-3 text-4xl" aria-label={`${stars} of 3 stars`}>{'⭐'.repeat(stars)}<span className="opacity-25">{'⭐'.repeat(3 - stars)}</span></div>
        <dl className="grid grid-cols-2 gap-y-1 text-left text-sm">
          <dt>Final time</dt><dd className="text-right font-mono font-bold">{s.finalTime.toFixed(1)}s</dd>
          <dt>Penalties</dt><dd className="text-right font-mono">{s.misses} misses (+{s.penalties}s)</dd>
          <dt>Bonus items</dt><dd className="text-right font-mono">{s.bonusFound.length}/{level.bonus.length}</dd>
          <dt>Par</dt><dd className="text-right font-mono">{level.parSeconds}s</dd>
          <dt>Best</dt><dd className="text-right font-mono">{(s.bestTimes[s.levelId] ?? s.finalTime).toFixed(1)}s</dd>
        </dl>
        <div className="mt-5 flex gap-2">
          <button className="flex-1 rounded-full border-2 border-black bg-yellow-300 px-4 py-2 font-bold active:scale-95" onClick={onReplay}>Play again</button>
          <button className="flex-1 rounded-full border-2 border-black bg-white px-4 py-2 font-bold active:scale-95" onClick={s.quit}>Menu</button>
        </div>
      </div>
    </div>
  );
}
