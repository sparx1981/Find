import { useEffect } from 'react';
import { LEVELS } from '../levels';
import { bonusArtworkUrl } from '../levels/bonusArtwork';
import { useGameStore } from '../store/useGameStore';
import { audio } from '../services/audio';

export function isUnlocked(index: number, stars: Record<string, number>) {
  if (index === 0) return true;
  const previous = LEVELS[index - 1].id;
  // Finishing the old Portaloo Queue already opened Christmas on existing saves.
  return (stars[previous] ?? 0) > 0 || (previous === 'level-black-friday' && (stars['level-04'] ?? 0) > 0);
}

export default function LevelSelect({ playtest, onPick, onBack }: { playtest: boolean; onPick: (levelId: string) => void; onBack: () => void }) {
  const stars = useGameStore((s) => s.stars);
  useEffect(() => { audio.scene('menu'); }, []);
  const best = useGameStore((s) => s.bestTimes);
  const collected = useGameStore((s) => s.collectedBonuses);
  const total = LEVELS.reduce((sum, level) => sum + (stars[level.id] ?? 0), 0);
  return (
    <div className="fixed inset-0 overflow-y-auto bg-neutral-900 text-white"
      style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))', paddingBottom: 'max(1rem, env(safe-area-inset-bottom))', paddingLeft: 'max(1rem, env(safe-area-inset-left))', paddingRight: 'max(1rem, env(safe-area-inset-right))' }}>
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4 pb-4">
          <button type="button" onClick={() => { audio.play('click'); onBack(); }} className="rounded-full border border-white/40 px-4 py-2 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300">Menu</button>
          <p className="text-sm font-bold tabular-nums text-yellow-200">{total} / {LEVELS.length * 3} stars</p>
        </header>
        <h2 className="mb-5 mt-2 text-3xl font-black tracking-tight">{playtest ? 'Playtest' : 'Campaign'}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LEVELS.map((level, index) => {
            const open = playtest || isUnlocked(index, stars);
            const ranking = stars[level.id] ?? 0;
            const foundBirds = collected[level.id] ?? [];
            // A three-star result can only be awarded for finding every bonus.
            const count = ranking === 3 ? level.bonus.length : level.bonus.filter(bird => foundBirds.includes(bird.id)).length;
            const bestTime = best[level.id];
            const labelId = `${level.id}-name`;
            return (
              <button key={level.id} type="button" disabled={!open} data-level={level.id} aria-labelledby={labelId} aria-describedby={`${level.id}-bonuses`}
                onClick={() => { audio.play('click'); onPick(level.id); }}
                className={`overflow-hidden rounded-2xl border-2 bg-neutral-800 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300 ${open ? 'border-yellow-300/70 hover:border-yellow-100 hover:bg-neutral-700' : 'border-neutral-600'}`}>
                <span className="relative block aspect-[16/9] overflow-hidden bg-neutral-700">
                  <img className={`h-full w-full object-cover ${open ? '' : 'brightness-[0.67]'}`}
                    src={`${import.meta.env.BASE_URL}assets/level-previews/${level.id}.webp`}
                    alt="" loading={index < 3 ? 'eager' : 'lazy'} decoding="async" width={640} height={360} draggable={false} />
                  <span className="absolute left-2 top-2 rounded-md bg-neutral-950/90 px-2 py-1 text-sm font-bold text-white">Level {index + 1}</span>
                  {!open && <span className="absolute right-2 top-2 rounded-md bg-neutral-950/90 px-2 py-1 text-sm font-semibold text-white">Locked</span>}
                </span>
                <span className="block p-3.5">
                  <span id={labelId} className="block text-base font-black leading-tight"><span className="sr-only">Level {index + 1}. </span>{level.name}</span>
                  <span className="mt-1.5 block text-sm text-neutral-300">
                    {ranking} / 3 stars · {bestTime === undefined ? `Par ${level.parSeconds}s` : `Best ${bestTime.toFixed(1)}s`}
                  </span>
                  <span id={`${level.id}-bonuses`} className="mt-3 block border-t border-neutral-600 pt-2.5">
                    <span className="mb-1 block text-sm font-bold text-neutral-100">Bonus birds · {count}/{level.bonus.length} found</span>
                    {level.bonus.map(bird => {
                      const found = ranking === 3 || foundBirds.includes(bird.id);
                      return (
                        <span key={bird.id} className="flex min-h-7 items-center gap-2 py-0.5 text-sm">
                          {bird.artwork && <img src={bonusArtworkUrl(bird.artwork)} alt="" className="h-6 w-6 shrink-0 object-contain" loading="lazy" />}
                          <span className="flex-1 leading-tight text-neutral-200">{bird.name}</span>
                          <span className={found ? 'shrink-0 font-bold text-emerald-300' : 'shrink-0 text-neutral-300'}>
                            {found ? 'Found' : 'Not found'}
                          </span>
                        </span>
                      );
                    })}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
