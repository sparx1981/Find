import { useState } from 'react';
import { useGameStore } from '../store/useGameStore';
import type { LevelSchema } from '../types/level';
import { audio } from '../services/audio';
import { brag, type ShareResult } from '../services/share';

export function starRating(found: number, total: number, time: number, par: number) {
  return 1 + (found === total ? 1 : 0) + (time <= par ? 1 : 0);
}

interface Props { level: LevelSchema; hasNext: boolean; onNext: () => void; onReplay: () => void; onKeepSearching: () => void }

export default function VictoryModal({ level, hasNext, onNext, onReplay, onKeepSearching }: Props) {
  const s = useGameStore();
  const [shared, setShared] = useState<ShareResult | null>(null);
  if (s.status !== 'won') return null;
  const stars = starRating(s.bonusFound.length, level.bonus.length, s.finalTime, level.parSeconds);
  const b = 'flex-1 rounded-full border-2 border-black px-4 py-2 font-bold active:scale-95';
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
      <div className="w-full max-w-sm rounded-3xl border-4 border-black bg-white p-6 text-center text-neutral-900 shadow-2xl">
        <div className="text-5xl">🪽</div>
        <h2 className="mt-1 text-2xl font-black">Found the Flying Fuck!</h2>
        <p className="text-sm text-neutral-500">{level.name}</p>
        <div className="my-3 text-4xl" aria-label={`${stars} of 3 stars`}>{'⭐'.repeat(stars)}<span className="opacity-25">{'⭐'.repeat(3 - stars)}</span></div>
        <dl className="grid grid-cols-2 gap-y-1 text-left text-sm">
          <dt>Final time</dt><dd className="text-right font-mono font-bold">{s.finalTime.toFixed(1)}s</dd>
          <dt>Penalties</dt><dd className="text-right font-mono">{s.misses} misses (+{s.penalties}s)</dd>
          <dt>Bonus birds</dt><dd className="text-right font-mono">{s.bonusFound.length}/{level.bonus.length}</dd>
          <dt>Par</dt><dd className="text-right font-mono">{level.parSeconds}s</dd>
          <dt>Best</dt><dd className="text-right font-mono">{(s.bestTimes[s.levelId] ?? s.finalTime).toFixed(1)}s</dd>
        </dl>
        <button
          className={`${b} mt-4 w-full bg-pink-300`}
          onClick={async () => setShared(await brag({ levelName: level.name, seconds: s.finalTime, bonusFound: s.bonusFound.length, bonusTotal: level.bonus.length }))}
          data-testid="brag"
        >
          Share your time
        </button>
        <p className="mt-1 h-4 text-xs text-neutral-500" aria-live="polite">
          {shared === 'copied' ? 'Copied to clipboard. Go annoy someone.' : shared === 'shared' ? 'Shared!' : shared === 'failed' ? "Couldn't copy. Screenshot it like a peasant." : ''}
        </p>
        {s.bonusFound.length < level.bonus.length ? (
          <button className={`${b} mt-2 w-full bg-yellow-300`} onClick={() => { audio.play('click'); onKeepSearching(); }}>Keep searching</button>
        ) : null}
        <div className="mt-2 flex gap-2">
          <button className={`${b} bg-white`} onClick={() => { audio.play('click'); onReplay(); }}>Replay</button>
          {hasNext ? <button className={`${b} bg-yellow-300`} onClick={() => { audio.play('click'); onNext(); }}>Next level →</button> : null}
        </div>
        <button className="mt-2 w-full rounded-full px-4 py-2 text-sm font-bold text-neutral-500 active:scale-95" onClick={() => { audio.play('click'); s.quit(); }}>Level select</button>
      </div>
    </div>
  );
}
