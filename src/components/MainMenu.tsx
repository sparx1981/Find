import { useState } from 'react';
import { audio } from '../services/audio';

const MASCOT = `${import.meta.env.BASE_URL}assets/mascots/mascot-a-winged-word.svg`;

export default function MainMenu({ onPlay, onLevels }: { onPlay: () => void; onLevels: () => void }) {
  const [muted, setMuted] = useState(audio.muted);
  const btn = 'w-full rounded-full border-4 border-black px-6 py-3 text-lg font-black shadow-lg active:scale-95';
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-sky-300 to-sky-100 px-6 text-neutral-900" style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <img src={MASCOT} alt="" className="wff-bob w-56 select-none sm:w-72" draggable={false} />
      <h1 className="mt-4 text-center text-4xl font-black leading-tight tracking-tight sm:text-5xl">Where's the<br />Flying F*ck?</h1>
      <p className="mt-2 text-center text-sm font-semibold text-neutral-600">Hidden Object · Adult Humour · Zero Fucks Given</p>
      <div className="mt-8 flex w-full max-w-xs flex-col gap-3">
        <button className={`${btn} bg-yellow-300`} onClick={() => { audio.play('click'); onPlay(); }}>▶ Play</button>
        <button className={`${btn} bg-white`} onClick={() => { audio.play('click'); onLevels(); }}>Levels</button>
        <button className={`${btn} bg-white text-base`} onClick={() => { audio.setMuted(!muted); setMuted(!muted); }}>{muted ? '🔇 Sound off' : '🔊 Sound on'}</button>
      </div>
      <p className="mt-8 max-w-xs text-center text-xs text-neutral-500">Contains strong language. Pinch to zoom, drag to look around, tap only when you're sure.</p>
    </div>
  );
}
