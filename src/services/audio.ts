/** Tiny synthesized SFX (no asset files needed) with a persisted mute flag. */
type Sfx = 'found' | 'bonus' | 'miss' | 'boing' | 'crash' | 'squawk' | 'radar' | 'click';

let ctx: AudioContext | null = null;
let muted = false;
try { muted = localStorage.getItem('wff-muted') === '1'; } catch { /* ignore */ }

function ac(): AudioContext | null {
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch { return null; }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType, vol = 0.15, endFreq?: number) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(); const g = c.createGain();
  const t = c.currentTime + start;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + dur + 0.02);
}

function noise(start: number, dur: number, vol = 0.2) {
  const c = ac(); if (!c) return;
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = c.createBufferSource(); const g = c.createGain();
  s.buffer = buf; g.gain.value = vol;
  s.connect(g).connect(c.destination);
  s.start(c.currentTime + start);
}

export const audio = {
  get muted() { return muted; },
  setMuted(m: boolean) { muted = m; try { localStorage.setItem('wff-muted', m ? '1' : '0'); } catch { /* ignore */ } },
  play(name: Sfx) {
    if (muted) return;
    switch (name) {
      case 'found': [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.35, 'triangle', 0.18)); tone(2093, 0.6, 0.8, 'sine', 0.08); break;
      case 'bonus': tone(660, 0, 0.12, 'square', 0.1); tone(990, 0.1, 0.2, 'square', 0.1); break;
      case 'miss': tone(220, 0, 0.35, 'sawtooth', 0.14, 70); break;
      case 'boing': tone(180, 0, 0.4, 'sine', 0.2, 600); break;
      case 'crash': noise(0, 0.35, 0.25); tone(120, 0, 0.3, 'square', 0.12, 40); break;
      case 'squawk': tone(900, 0, 0.12, 'sawtooth', 0.1, 500); tone(800, 0.14, 0.14, 'sawtooth', 0.1, 400); break;
      case 'radar': tone(1200, 0, 0.9, 'sine', 0.12, 400); break;
      case 'click': tone(800, 0, 0.05, 'square', 0.06); break;
    }
  },
};
