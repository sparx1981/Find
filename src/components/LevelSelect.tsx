import { useEffect, useRef, useState } from 'react';
import { LEVELS } from '../levels';
import { bonusArtworkUrl } from '../levels/bonusArtwork';
import { useGameStore } from '../store/useGameStore';
import { audio } from '../services/audio';
import { Icon, Stars } from './icons';
import TalkingBird from './TalkingBird';
import UnlockPanel from './UnlockPanel';
import { isFree, usePremium } from '../services/premium';
import { useAndroidBack } from './useAndroidBack';

const AREA_SIZE = 5;
const AREAS = ['Public nuisances', 'Social obligations', 'Errands and regrets', 'Culture, allegedly', 'Being a grown-up', 'Nights out', 'Bad decisions'];
const areas = Array.from({ length: Math.ceil(LEVELS.length / AREA_SIZE) }, (_, i) => ({
  name: AREAS[i] ?? 'More trouble', start: i * AREA_SIZE, levels: LEVELS.slice(i * AREA_SIZE, (i + 1) * AREA_SIZE),
}));

function isUnlocked(index: number, stars: Record<string, number>) {
  if (index === 0) return true;
  const previous = LEVELS[index - 1].id;
  // Finishing the old Portaloo Queue already opened Christmas on existing saves.
  return (stars[previous] ?? 0) > 0 || (previous === 'level-black-friday' && (stars['level-04'] ?? 0) > 0);
}

const preview = (id: string) => `${import.meta.env.BASE_URL}assets/level-previews/${id}.webp`;
const focus = 'focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-scarf';
const chunky = 'flex items-center justify-center gap-2 rounded-2xl border-[3px] border-ink shadow-[0_4px_0_#26201E] active:translate-y-[3px] active:shadow-[0_1px_0_#26201E]';
const badge = 'absolute grid place-items-center rounded-xl border-[3px] border-ink font-display';

interface Props {
  playtest: boolean;
  /** False while the flock is still flying. */
  ready: boolean;
  onPick: (levelId: string) => void;
  onBack: () => void;
  /** A paid level to show the offer for on arrival. */
  offer?: string;
}

export default function LevelSelect({ playtest, ready, onPick, onBack, offer }: Props) {
  const stars = useGameStore((s) => s.stars);
  const best = useGameStore((s) => s.bestTimes);
  const collected = useGameStore((s) => s.collectedBonuses);
  const sheet = useRef<HTMLDialogElement>(null);
  const owned = usePremium((s) => s.owned);
  const [chosen, setChosen] = useState(() => Math.max(0, LEVELS.findIndex(l => l.id === offer)));
  useEffect(() => { if (offer && ready && !sheet.current?.open) sheet.current?.showModal(); }, [offer, ready]);
  useEffect(() => { audio.scene('menu'); }, []);
  useAndroidBack(() => { if (sheet.current?.open) sheet.current.close(); else onBack(); });

  const starsOf = (id: string) => stars[id] ?? 0;
  // A three-star result can only be awarded for finding every bonus.
  const found = (id: string, birdId: string) => starsOf(id) === 3 || (collected[id] ?? []).includes(birdId);
  const needsPaying = (index: number) => !playtest && !owned && !isFree(index);
  const unlocked = LEVELS.map((_, i) => playtest || (!needsPaying(i) && isUnlocked(i, stars)));
  const total = LEVELS.reduce((sum, level) => sum + starsOf(level.id), 0);
  const unfinished = LEVELS.findIndex((level, i) => unlocked[i] && !starsOf(level.id));
  const improvable = LEVELS.findIndex(level => starsOf(level.id) < 3);
  // With every free level beaten, the card offers the next one, which needs paying for.
  const firstPaid = LEVELS.findIndex((_, i) => needsPaying(i));
  const sellNext = unfinished < 0 && firstPaid >= 0 && isUnlocked(firstPaid, stars);
  const nextIndex = unfinished >= 0 ? unfinished : sellNext ? firstPaid : Math.max(0, improvable);
  const next = LEVELS[nextIndex];
  const nextLabel = unfinished >= 0 ? (total ? `Carry on: level ${nextIndex + 1}` : 'Start here: level 1')
    : sellNext ? `Unlock level ${nextIndex + 1} and the rest`
    : improvable >= 0 ? `Stars still missing: level ${nextIndex + 1}` : 'Every star found. Show off again?';

  const play = (id: string) => { audio.play('click'); onPick(id); };
  const open = (index: number) => { audio.play('click'); setChosen(index); sheet.current?.showModal(); };

  const level = LEVELS[chosen];
  const bestTime = best[level.id];
  const has = (birdId: string) => found(level.id, birdId);

  return (
    <div className="absolute inset-0 overflow-y-auto overflow-x-hidden bg-sun font-body text-ink" data-testid="level-select"
      style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))', paddingBottom: 'max(2rem, env(safe-area-inset-bottom))', paddingLeft: 'max(0.875rem, env(safe-area-inset-left))', paddingRight: 'max(0.875rem, env(safe-area-inset-right))' }}>
      <div className="mx-auto max-w-5xl">
        <header className="flex items-center justify-between">
          <button type="button" aria-label="Back to the title screen" onClick={() => { audio.play('click'); onBack(); }} className={`h-11 w-11 bg-white ${chunky} ${focus}`}><Icon name="back" /></button>
          <h1 className="sr-only">{playtest ? 'Playtest: choose a level' : 'Choose a level'}</h1>
          <p className="flex h-11 items-center gap-2 rounded-2xl border-[3px] border-ink bg-white px-3 font-extrabold tabular-nums"><Icon name="star" /> {total} / {LEVELS.length * 3}<span className="sr-only"> stars</span></p>
        </header>

        <div className="md:mt-4 md:grid md:grid-cols-2 md:items-end md:gap-8">
          <TalkingBird ready={ready} newcomer={!total} found={found} />
          <button type="button" data-next={next.id} onClick={() => (sellNext ? open(nextIndex) : play(next.id))}
            className={`relative mt-2 block h-48 w-full overflow-hidden rounded-[26px] border-4 border-ink bg-ink text-left shadow-[0_6px_0_#26201E] active:translate-y-1 active:shadow-[0_2px_0_#26201E] ${focus}`}>
            <img src={preview(next.id)} alt="" decoding="async" draggable={false} className="absolute inset-x-0 top-0 h-36 w-full object-cover" />
            <span className="absolute inset-x-0 bottom-0 flex min-h-[76px] items-center gap-3 bg-ink py-2.5 pl-4 pr-3 text-white">
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-sun">{nextLabel}</span>
                <span className="block text-balance font-display text-[17px] leading-tight">{next.name}</span>
              </span>
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border-4 border-white bg-scarf"><Icon name="play" className="h-6 w-6" /></span>
            </span>
          </button>
        </div>

        {areas.map(area => (
          <section key={area.start} aria-labelledby={`area-${area.start}`}>
            <div className="mb-2.5 mt-7 flex items-baseline justify-between gap-3">
              <h2 id={`area-${area.start}`} className="font-display text-[19px] leading-tight">{area.name}</h2>
              <p className="shrink-0 text-sm font-extrabold tabular-nums">{area.levels.reduce((sum, l) => sum + starsOf(l.id), 0)} / {area.levels.length * 3} stars</p>
            </div>
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 sm:gap-3">
              {area.levels.map((l, k) => {
                const index = area.start + k, isOpen = unlocked[index];
                return (
                  <button key={l.id} type="button" data-level={l.id} onClick={() => open(index)} aria-haspopup="dialog"
                    aria-label={`Level ${index + 1}, ${l.name}${isOpen ? `, ${starsOf(l.id)} of 3 stars` : ', locked'}`}
                    className={`relative h-[122px] overflow-hidden rounded-[20px] border-[3px] border-ink bg-ink active:scale-95 ${k === 0 ? 'col-span-2 sm:col-span-1' : ''} ${focus}`}>
                    <img src={preview(l.id)} alt="" loading={index < AREA_SIZE ? 'eager' : 'lazy'} decoding="async" width={640} height={360} draggable={false}
                      className={`h-full w-full object-cover ${isOpen ? '' : 'opacity-30 grayscale'}`} />
                    <span className={`${badge} left-1.5 top-1.5 h-8 min-w-8 bg-white px-0.5 text-sm`}>{index + 1}</span>
                    {isOpen
                      ? <span className="absolute inset-x-0 bottom-0 flex justify-center border-t-[3px] border-ink bg-white py-[3px]"><Stars count={starsOf(l.id)} /></span>
                      : <span className="absolute inset-0 grid place-items-center text-white"><Icon name="lock" className="h-8 w-8" /></span>}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <dialog ref={sheet} aria-labelledby="chosen-level" onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
        className="wff-sheet mx-auto mb-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-y-auto rounded-t-[30px] border-t-4 border-ink bg-white p-0 font-body text-ink backdrop:bg-ink/60 sm:my-auto sm:max-w-md sm:rounded-[30px] sm:border-4">
        <div className="relative">
          <img src={preview(level.id)} alt="" className="h-44 w-full border-b-4 border-ink object-cover" draggable={false} />
          <span className={`${badge} left-3.5 top-3.5 h-12 min-w-12 bg-sun px-1 text-xl`}>{chosen + 1}</span>
          <button type="button" aria-label="Close" onClick={() => sheet.current?.close()} className={`!absolute right-3.5 top-3.5 h-12 w-12 bg-white ${chunky} ${focus}`}><Icon name="close" /></button>
        </div>
        <div className="grid gap-3.5 px-5 pt-4" style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}>
          <h2 id="chosen-level" className="text-balance font-display text-[22px] leading-tight">{level.name}</h2>
          <div className="flex items-center justify-between text-[15px] font-bold tabular-nums">
            <Stars count={starsOf(level.id)} className="h-6 w-6" />
            <span>{bestTime === undefined ? `Beat ${level.parSeconds}s` : `Best ${bestTime.toFixed(1)}s, beat ${level.parSeconds}s`}</span>
          </div>
          <ul className="grid grid-cols-3 gap-2.5">
            {level.bonus.map(bird => (
              <li key={bird.id} className="text-center text-[13px] font-bold leading-tight">
                <span className={`mb-1 block h-20 rounded-2xl p-1.5 ${has(bird.id) ? 'bg-[#d9f1fc]' : 'bg-[#ece7e2]'}`}>
                  {bird.artwork && <img src={bonusArtworkUrl(bird.artwork)} alt="" className={`h-full w-full object-contain ${has(bird.id) ? '' : 'opacity-55 brightness-0'}`} draggable={false} />}
                </span>
                {has(bird.id) ? bird.name : <span className="text-[#6b615b]">Not found yet</span>}
              </li>
            ))}
          </ul>
          {unlocked[chosen] ? (
            <button type="button" data-play={level.id} onClick={() => play(level.id)} className={`h-14 bg-scarf font-display text-xl text-white ${chunky} ${focus}`}><Icon name="play" /> {starsOf(level.id) ? 'Play again' : 'Play'}</button>
          ) : needsPaying(chosen) ? <UnlockPanel /> : (
            <p className="flex h-14 items-center justify-center gap-2 rounded-2xl border-[3px] border-ink bg-[#d8d2cc] font-extrabold"><Icon name="lock" /> Finish level {unlocked.indexOf(false)} first</p>
          )}
        </div>
      </dialog>
    </div>
  );
}
