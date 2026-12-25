import { useEffect } from 'react';
import { loadFlock } from '../flock/flock';
import { audio, useAudioSettings } from '../services/audio';
import { Icon } from './icons';

const MASCOT = `${import.meta.env.BASE_URL}assets/mascots/pigeon-zero-fucks.svg`;

export default function MainMenu({ onPlay }: { onPlay: () => void }) {
  const { muted, music, toggleMuted, toggleMusic } = useAudioSettings();
  useEffect(() => { audio.scene('menu'); void loadFlock().catch(() => {}); }, []);
  const btn = 'flex w-full items-center justify-center gap-2 rounded-2xl border-[3px] border-ink shadow-[0_5px_0_#26201E] active:translate-y-1 active:shadow-[0_1px_0_#26201E] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-scarf';
  return (
    <div className="absolute inset-0 overflow-y-auto bg-skyblue font-body text-ink" style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="relative flex min-h-full flex-col items-center justify-center overflow-hidden px-6 py-8">
        <span className="wff-cloud -left-6 top-[9%] w-36" /><span className="wff-cloud -right-8 top-[25%] w-32" /><span className="wff-cloud bottom-[8%] left-[8%] w-44" />
        <img src={MASCOT} alt="" className="wff-bob relative w-56 select-none short:w-28 sm:w-64 sm:short:w-28" draggable={false} />
        <h1 className="relative mt-4 text-center font-display text-4xl leading-tight short:mt-1 short:!text-2xl sm:text-5xl">Where's the<br />Flying F*ck?</h1>
        <div className="relative mt-8 flex w-full max-w-xs flex-col gap-4 short:mt-3">
          <button className={`${btn} h-16 bg-sun font-display text-2xl`} onClick={() => { audio.play('click'); onPlay(); }}><Icon name="play" className="h-6 w-6" /> Play</button>
          <div className="flex gap-3">
            <button className={`${btn} h-12 bg-white text-[15px] font-extrabold`} onClick={() => { toggleMuted(); audio.play('click'); }}>{muted ? 'Sound off' : 'Sound on'}</button>
            <button className={`${btn} h-12 bg-white text-[15px] font-extrabold disabled:opacity-50`} disabled={muted} onClick={() => { audio.play('click'); toggleMusic(); }}>{music ? 'Music on' : 'Music off'}</button>
          </div>
        </div>
        <p className="relative mt-8 max-w-xs text-center text-sm font-medium short:mt-4">Contains strong language. Pinch to zoom, drag to look around, tap only when you're sure.</p>
      </div>
    </div>
  );
}
