import { useEffect, useState } from 'react';
import { elapsedSeconds, useGameStore } from '../store/useGameStore';
import type { LevelSchema } from '../types/level';
import { audio } from '../services/audio';

function fmt(s: number) {
  const m = Math.floor(s / 60);
  return `${m}:${(s % 60).toFixed(1).padStart(4, '0')}`;
}

interface Props { level: LevelSchema; onRadar: () => void }

export default function HUD({ level, onRadar }: Props) {
  const s = useGameStore();
  const [now, setNow] = useState(Date.now());
  const [muted, setMuted] = useState(audio.muted);
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 100); return () => clearInterval(i); }, []);

  const elapsed = elapsedSeconds(s, now);
  const cooldown = Math.max(0, Math.ceil((s.radarReadyAt - now) / 1000));
  const playing = s.status === 'playing';
  const btn = 'pointer-events-auto rounded-full border-2 border-black bg-white/90 px-3 py-2 text-sm font-bold text-neutral-900 shadow active:scale-95 disabled:opacity-50';

  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-start justify-between gap-2 p-3" style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))', paddingLeft: 'max(0.75rem, env(safe-area-inset-left))', paddingRight: 'max(0.75rem, env(safe-area-inset-right))' }}>
        <div className="flex flex-col gap-1">
          <div className="rounded-xl border-2 border-black bg-black/80 px-3 py-1 font-mono text-lg font-bold text-white tabular-nums" data-testid="timer">
            ⏱ {fmt(elapsed)}
            {s.penalties > 0 ? <span className="ml-2 text-sm text-red-400">(+{s.penalties}s)</span> : null}
          </div>
          <div className="rounded-xl border-2 border-black bg-white/90 px-3 py-1 text-xs font-semibold text-neutral-900">
            <div data-testid="primary-status">🪽 {level.primary.name}: <b>hidden</b></div>
            {level.bonus.map((b) => (
              <div key={b.id} className={s.bonusFound.includes(b.id) ? 'text-green-700' : 'text-neutral-600'}>
                {s.bonusFound.includes(b.id) ? '✅' : '⬜'} {b.name}
              </div>
            ))}
          </div>
        </div>
        <div className="flex gap-2">
          <button className={btn} onClick={() => { audio.setMuted(!muted); setMuted(!muted); }} aria-label={muted ? 'Unmute' : 'Mute'}>{muted ? '🔇' : '🔊'}</button>
          <button className={btn} onClick={() => (playing ? s.pause() : s.resume())} aria-label={playing ? 'Pause' : 'Resume'} disabled={s.status !== 'playing' && s.status !== 'paused'}>{playing ? '⏸' : '▶'}</button>
        </div>
      </div>

      <div className="pointer-events-none absolute right-0 flex" style={{ bottom: 'max(5.5rem, env(safe-area-inset-bottom))', paddingRight: 'max(0.75rem, env(safe-area-inset-right))' }}>
        <button className={`${btn} bg-cyan-300/95 text-base`} onClick={onRadar} disabled={!playing || cooldown > 0} data-testid="radar">
          📡 Fuck Radar{cooldown > 0 ? ` (${cooldown}s)` : ''}
        </button>
      </div>

      {s.floaters.map((f) => (
        <span key={f.id} className="wff-float pointer-events-none absolute text-2xl font-black text-red-500 drop-shadow" style={{ left: f.x, top: f.y }} onAnimationEnd={() => s.removeFloater(f.id)}>
          {f.text}
        </span>
      ))}

      {s.status === 'paused' ? (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-black/70 text-white">
          <div className="text-3xl font-black">Paused</div>
          <p className="text-sm text-neutral-300">The F*ck is waiting. Smugly.</p>
          <button className={btn} onClick={s.resume}>▶ Resume</button>
          <button className={btn} onClick={s.quit}>Quit to level select</button>
        </div>
      ) : null}
    </>
  );
}
