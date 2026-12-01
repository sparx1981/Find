import { LEVELS, UPCOMING } from '../levels';
import { useGameStore } from '../store/useGameStore';

export function isUnlocked(index: number, stars: Record<string, number>) {
  return index === 0 || (stars[LEVELS[index - 1].id] ?? 0) > 0;
}

export default function LevelSelect({ playtest, onPick, onBack }: { playtest: boolean; onPick: (levelId: string) => void; onBack: () => void }) {
  const stars = useGameStore((s) => s.stars);
  const best = useGameStore((s) => s.bestTimes);
  const total = Object.values(stars).reduce((a, b) => a + b, 0);
  return (
    <div className="fixed inset-0 overflow-y-auto bg-neutral-900 text-white" style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))', paddingBottom: 'max(1rem, env(safe-area-inset-bottom))', paddingLeft: 'max(1rem, env(safe-area-inset-left))', paddingRight: 'max(1rem, env(safe-area-inset-right))' }}>
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center justify-between">
          <button onClick={onBack} className="rounded-full border-2 border-white/40 px-4 py-2 text-sm font-bold active:scale-95">← Menu</button>
          <div className="text-sm font-bold text-yellow-300">⭐ {total} / {(LEVELS.length + (playtest ? 0 : UPCOMING.length)) * 3}</div>
        </div>
        <h2 className="mt-4 text-3xl font-black">{playtest ? 'Playtest' : 'Campaign'}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {LEVELS.map((l, i) => {
            const open = playtest || isUnlocked(i, stars);
            const n = stars[l.id] ?? 0;
            return (
              <button key={l.id} disabled={!open} onClick={() => onPick(l.id)} className={`rounded-2xl border-4 p-4 text-left transition active:scale-95 ${open ? 'border-yellow-300 bg-neutral-800 hover:bg-neutral-700' : 'border-neutral-700 bg-neutral-800/50 opacity-60'}`}>
                <div className="text-xs font-bold uppercase text-neutral-400">Level {i + 1}</div>
                <div className="mt-1 text-lg font-black leading-tight">{open ? l.name : '🔒 Find a Fuck first'}</div>
                <div className="mt-2 text-xl">{'⭐'.repeat(n)}<span className="opacity-25">{'⭐'.repeat(3 - n)}</span></div>
                <div className="text-xs text-neutral-400">{best[l.id] !== undefined ? `Best ${best[l.id].toFixed(1)}s · par ${l.parSeconds}s` : `Par ${l.parSeconds}s`}</div>
              </button>
            );
          })}
          {!playtest && UPCOMING.map((name, i) => (
            <div key={name} className="rounded-2xl border-4 border-neutral-700 bg-neutral-800/40 p-4 opacity-60">
              <div className="text-xs font-bold uppercase text-neutral-400">Level {LEVELS.length + i + 1}</div>
              <div className="mt-1 text-lg font-black leading-tight">🔒 {name}</div>
              <div className="mt-2 text-xs text-neutral-400">Coming soon</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
