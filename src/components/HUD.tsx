import { useEffect, useState } from 'react';
import { elapsedSeconds, useGameStore } from '../store/useGameStore';
import type { LevelSchema } from '../types/level';
import { bonusArtworkUrl } from '../levels/bonusArtwork';
import { mascotUrl } from '../levels/mascot';
import { audio } from '../services/audio';

function fmt(s: number) {
  const m = Math.floor(s / 60);
  return `${m}:${(s % 60).toFixed(1).padStart(4, '0')}`;
}

interface Props { level: LevelSchema; onRadar: () => void; onResults?: () => void }

export default function HUD({ level, onRadar, onResults }: Props) {
  const s = useGameStore();
  const [now, setNow] = useState(Date.now());
  const [muted, setMuted] = useState(audio.muted);
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 100); return () => clearInterval(i); }, []);

  const elapsed = elapsedSeconds(s, now);
  const cooldown = Math.max(0, Math.ceil((s.radarReadyAt - now) / 1000));
  const clockStopped = s.status === 'celebrating' || s.status === 'won';
  const playing = s.status === 'playing';
  const btn = 'pointer-events-auto rounded-full border-2 border-black bg-white/90 px-3 py-2 text-sm font-bold text-neutral-900 shadow active:scale-95 disabled:opacity-50';

  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-start justify-between gap-2 p-3" style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))', paddingLeft: 'max(0.75rem, env(safe-area-inset-left))', paddingRight: 'max(0.75rem, env(safe-area-inset-right))' }}>
        <div className="flex flex-col gap-1">
          <div className="rounded-xl border-2 border-black bg-black/80 px-3 py-1 font-mono text-lg font-bold text-white tabular-nums" data-testid="timer">
            ⏱ {fmt(elapsed)} {clockStopped ? <span className="text-xs text-green-300">Final</span> : null}
            {s.penalties > 0 ? <span className="ml-2 text-sm text-red-400">(+{s.penalties}s)</span> : null}
          </div>
          <div className="sticker w-52 rounded-2xl bg-gradient-to-b from-rose-500 to-red-600 p-2 text-white sm:w-60" data-testid="find-panel">
            <div className="text-sm font-black uppercase tracking-wide text-yellow-200">Find</div>
            <p className="text-[11px] leading-tight text-white/90">{level.blurb ?? 'Find the Flying Fuck, plus the bonus items. Wrong taps cost 3 seconds.'}</p>
            <div className="mt-2 flex items-center gap-1.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-black bg-white" title={level.primary.name}><img src={mascotUrl(level.primary)} alt={level.primary.name} className="h-6 w-8 object-contain" draggable={false} /></div>
              {level.bonus.map((b) => {
                const got = s.bonusFound.includes(b.id);
                return (
                  <div key={b.id} title={b.name} className={`relative flex h-9 w-9 items-center justify-center rounded-lg border-2 border-black text-lg ${got ? 'bg-green-300' : 'bg-white/90'}`}>
                    {b.artwork
                      ? <img src={bonusArtworkUrl(b.artwork)} alt={b.name} className={`h-6 w-7 object-contain ${got ? 'opacity-40' : ''}`} draggable={false} />
                      : <span className={got ? 'opacity-40' : ''}>{b.icon ?? '❓'}</span>}
                    {got ? <span className="absolute -right-1 -top-1 text-xs">✅</span> : null}
                  </div>
                );
              })}
            </div>
            <div className="mt-1 text-[11px] font-semibold" data-testid="primary-status">{s.bonusFound.length}/{level.bonus.length} bonus found</div>
          </div>
        </div>
        <div className="flex gap-2">
          <button className={btn} onClick={() => { audio.setMuted(!muted); setMuted(!muted); }} aria-label={muted ? 'Unmute' : 'Mute'}>{muted ? '🔇' : '🔊'}</button>
          <button className={btn} onClick={() => (playing ? s.pause() : s.resume())} aria-label={playing ? 'Pause' : 'Resume'} disabled={s.status !== 'playing' && s.status !== 'paused'}>{playing ? '⏸' : '▶'}</button>
        </div>
      </div>

      <div className="pointer-events-none absolute right-0 flex" style={{ bottom: 'max(5.5rem, env(safe-area-inset-bottom))', paddingRight: 'max(0.75rem, env(safe-area-inset-right))' }}>
        {clockStopped ? (
          onResults ? <button className={`${btn} sticker bg-yellow-300`} onClick={onResults}>Results</button> : null
        ) : (
          <button className={`${btn} sticker bg-cyan-300 text-base`} onClick={onRadar} disabled={!playing || cooldown > 0} data-testid="radar">
            📡 Fuck Radar{cooldown > 0 ? ` (${cooldown}s)` : ''}
          </button>
        )}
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
