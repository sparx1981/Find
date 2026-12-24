import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { elapsedSeconds, radarUnlocked, useGameStore } from '../store/useGameStore';
import type { LevelSchema } from '../types/level';
import { bonusArtworkUrl } from '../levels/bonusArtwork';
import { mascotUrl } from '../levels/mascot';
import { audio, useAudioSettings } from '../services/audio';

function fmt(s: number) {
  const m = Math.floor(s / 60);
  return `${m}:${(s % 60).toFixed(1).padStart(4, '0')}`;
}

interface Props { level: LevelSchema; onRadar: () => void; onResults?: () => void }

export default function HUD({ level, onRadar, onResults }: Props) {
  const s = useGameStore();
  const [now, setNow] = useState(Date.now());
  const { muted, music, toggleMuted, toggleMusic } = useAudioSettings();
  const [preview, setPreview] = useState<{ name: string; src: string } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const previewImage = useRef<HTMLImageElement>(null);
  useLayoutEffect(() => {
    const modal = dialog.current, image = previewImage.current;
    if (!preview || !modal || !image) return;
    if (!modal.open) modal.showModal();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Reveal the card and the reference together. Keeping the artwork within the card
    // avoids a duplicate thumbnail flying across scene content under the backdrop.
    const card = modal.animate([
      { opacity: 0, transform: 'translateY(8px) scale(0.975)' },
      { opacity: 1, transform: 'translateY(0) scale(1)' },
    ], { duration: 220, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
    const art = image.animate([
      { opacity: 0, transform: 'scale(0.93)' },
      { opacity: 1, transform: 'scale(1)' },
    ], { duration: 235, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
    return () => { card.cancel(); art.cancel(); };
  }, [preview]);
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
            <p className="text-[11px] leading-tight text-white/90">{level.blurb ?? 'Find the Flying Fuck, plus the bonus birds. Wrong taps cost 3 seconds.'}</p>
            <div className="mt-2 flex items-center gap-1.5">
              <button type="button" className={`pointer-events-auto relative flex h-9 w-9 items-center justify-center rounded-lg border-2 border-black ${clockStopped ? 'bg-green-300' : 'bg-white'}`}
                aria-label={`Preview ${level.primary.name}${clockStopped ? ' (found)' : ''}`} aria-haspopup="dialog"
                onClick={() => setPreview({ name: level.primary.name, src: mascotUrl(level.primary) })}>
                <img src={mascotUrl(level.primary)} alt="" className="h-7 w-8 object-contain" draggable={false} />
                {clockStopped ? <span aria-hidden="true" className="absolute -right-1 -top-1 text-xs">✅</span> : null}
              </button>
              {level.bonus.map((b) => {
                const got = s.bonusFound.includes(b.id);
                const src = b.artwork ? bonusArtworkUrl(b.artwork) : undefined;
                return (
                  <button key={b.id} type="button" disabled={!src} aria-label={`Preview ${b.name}${got ? ' (found)' : ''}`}
                    aria-haspopup="dialog" onClick={() => src && setPreview({ name: b.name, src })}
                    className={`pointer-events-auto relative flex h-9 w-9 items-center justify-center rounded-lg border-2 border-black text-lg ${got ? 'bg-green-300' : 'bg-white'}`}>
                    {src
                      ? <img src={src} alt="" className="h-7 w-8 object-contain" draggable={false} />
                      : <span>{b.icon ?? '❓'}</span>}
                    {got ? <span aria-hidden="true" className="absolute -right-1 -top-1 text-xs">✅</span> : null}
                  </button>
                );
              })}
            </div>
            <div className="mt-1 text-[11px] font-semibold" data-testid="primary-status">{s.bonusFound.length}/{level.bonus.length} bonus found</div>
          </div>
        </div>
        <div className="flex gap-2">
          <button className={btn} onClick={toggleMuted} aria-label={muted ? 'Unmute' : 'Mute'}>{muted ? '🔇' : '🔊'}</button>
          <button className={btn} onClick={() => { audio.play('click'); if (playing) s.pause(); else s.resume(); }} aria-label={playing ? 'Pause' : 'Resume'} disabled={s.status !== 'playing' && s.status !== 'paused'}>{playing ? '⏸' : '▶'}</button>
        </div>
      </div>

      <div className="pointer-events-none absolute right-0 flex" style={{ bottom: 'max(5.5rem, env(safe-area-inset-bottom))', paddingRight: 'max(0.75rem, env(safe-area-inset-right))' }}>
        {clockStopped ? (
          onResults ? <button className={`${btn} sticker bg-yellow-300`} onClick={onResults}>Results</button> : null
        ) : radarUnlocked(s, now) ? (
          <button className={`${btn} sticker bg-cyan-300 text-base`} onClick={onRadar} disabled={!playing || cooldown > 0} data-testid="radar">
            📡 Fuck Radar{cooldown > 0 ? ` (${cooldown}s)` : ''}
          </button>
        ) : null}
      </div>

      <dialog ref={dialog} onClose={() => setPreview(null)} aria-labelledby="target-preview-name"
        className="m-auto w-[min(20rem,calc(100%-2rem))] rounded-2xl border-2 border-black bg-white p-4 text-center text-neutral-900 backdrop:bg-black/65">
        {preview ? (
          <>
            <h2 id="target-preview-name" className="text-lg font-black">{preview.name}</h2>
            <img ref={previewImage} src={preview.src} alt="" className="mx-auto my-3 h-[min(45vh,15rem)] w-full object-contain" draggable={false} />
            <form method="dialog"><button className={btn}>Close preview</button></form>
          </>
        ) : null}
      </dialog>

      {s.floaters.map((f) => (
        <span key={f.id} className="wff-float pointer-events-none absolute text-2xl font-black text-red-500 drop-shadow" style={{ left: f.x, top: f.y }} onAnimationEnd={() => s.removeFloater(f.id)}>
          {f.text}
        </span>
      ))}

      {s.status === 'paused' ? (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-black/70 text-white">
          <div className="text-3xl font-black">Paused</div>
          <p className="text-sm text-neutral-300">The F*ck is waiting. Smugly.</p>
          <button className={btn} onClick={() => { audio.play('click'); s.resume(); }}>▶ Resume</button>
          <button className={btn} disabled={muted} onClick={() => { audio.play('click'); toggleMusic(); }}>{music ? '🎵 Music on' : '🎵 Music off'}</button>
          <button className={btn} onClick={() => { audio.play('click'); s.quit(); }}>Quit to level select</button>
        </div>
      ) : null}
    </>
  );
}
