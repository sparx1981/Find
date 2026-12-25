import { Howl, Howler } from 'howler';
import { create } from 'zustand';
import type { Impatience } from '../data/roasts';

/**
 * Music, background noise, effects and the pigeon.
 *
 * Every mp3 in `src/assets/audio/<music|ambience|sfx|voice>/` is picked up at build time.
 * Takes share a name and end in a number (`sfx/coo-1.mp3`, `sfx/coo-2.mp3`).
 * `voice/level-<theme>.mp3` is the pigeon's opening line for one level.
 * A game sound with no file, or one that fails to load, falls back to the built-in beeps.
 */
type Sfx = 'found' | 'bonus' | 'miss' | 'radar' | 'click' | 'win' | 'coo' | 'huff' | 'flap';
type Line = 'found' | 'bonus' | 'miss' | 'radar' | 'win' | `hurry-${Impatience}`;

const FILES = Object.fromEntries(Object.entries(
  import.meta.glob<string>('../assets/audio/*/*.mp3', { eager: true, query: '?url', import: 'default' }),
).map(([path, url]) => [path.slice('../assets/audio/'.length, -'.mp3'.length), url]));

const MUSIC_VOLUME = 0.42, AMBIENCE_VOLUME = 0.3, SFX_VOLUME = 0.7, VOICE_VOLUME = 1;
const FADE = 700;

const read = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };
const save = (key: string, value: string) => { try { localStorage.setItem(key, value); } catch { /* ignore */ } };
const write = (key: string, on: boolean) => save(key, on ? '1' : '0');

interface Settings { muted: boolean; music: boolean; toggleMuted: () => void; toggleMusic: () => void }
export const useAudioSettings = create<Settings>()((set, get) => ({
  muted: read('wff-muted') === '1',
  music: read('wff-music') !== '0',
  toggleMuted: () => { set({ muted: !get().muted }); write('wff-muted', get().muted); },
  toggleMusic: () => { set({ music: !get().music }); write('wff-music', get().music); },
}));

/* ---------- looping beds: one music track and one background noise at a time ---------- */

class Bed {
  private howl: Howl | null = null;
  private key = '';
  private level = 1;
  /** Asked to play. Howler's own `playing()` stays false while a file loads or awaits the first tap. */
  private on = false;
  constructor(private folder: string, private volume: number, private wanted: () => boolean) {}

  set(name: string) {
    const key = `${this.folder}/${name}`;
    if (key === this.key) return;
    this.key = key;
    this.drop();
    this.refresh();
  }

  /** Scales the bed under a pause screen or the win jingle. */
  duck(level: number) {
    if (level === this.level) return;
    this.level = level;
    if (this.howl?.playing()) this.howl.fade(this.howl.volume(), this.volume * level, FADE / 2);
  }

  /** Starts, resumes or stops to match the settings and whether the app is on screen. */
  refresh() {
    if (!this.wanted()) {
      if (this.on) this.howl?.pause();
      this.on = false;
      return;
    }
    if (this.on) return;
    const url = FILES[this.key];
    if (!this.howl) {
      if (!url) return;
      this.howl = new Howl({ src: [url], format: ['mp3'], loop: true, volume: 0 });
    }
    this.on = true;
    this.howl.play();
    this.howl.fade(0, this.volume * this.level, FADE);
  }

  private drop() {
    const old = this.howl;
    this.howl = null;
    this.on = false;
    if (!old) return;
    if (!old.playing()) { old.unload(); return; }
    old.fade(old.volume(), 0, FADE);
    setTimeout(() => old.unload(), FADE + 50);
  }
}

const settings = () => useAudioSettings.getState();
const visible = () => !document.hidden;
const music = new Bed('music', MUSIC_VOLUME, () => visible() && !settings().muted && settings().music);
const ambience = new Bed('ambience', AMBIENCE_VOLUME, () => visible() && !settings().muted);

/* ---------- one-shots ---------- */

const howls = new Map<string, Howl>();
const lastTake = new Map<string, string>();

function takes(name: string) {
  return Object.keys(FILES).filter(key => key === name || (key.startsWith(`${name}-`) && /^\d+$/.test(key.slice(name.length + 1))));
}

function load(key: string, volume: number) {
  let howl = howls.get(key);
  if (!howl) {
    howl = new Howl({ src: [FILES[key]], format: ['mp3'], volume });
    howls.set(key, howl);
  }
  return howl;
}

/** Plays a take other than the previous one. False when there is nothing usable to play. */
function shot(name: string, volume: number, all = takes(name)) {
  const fresh = all.length > 1 ? all.filter(key => key !== lastTake.get(name)) : all;
  if (!fresh.length) return false;
  const key = fresh[Math.floor(Math.random() * fresh.length)];
  const howl = load(key, volume);
  // Howler reports a failed file as unloaded, so later plays use the beep instead.
  if (howl.state() === 'unloaded') return false;
  lastTake.set(name, key);
  howl.play();
  return true;
}

let speaking: Howl | null = null;

function speak(line: string, all?: string[]) {
  if (settings().muted || speaking?.playing()) return false;
  if (!shot(`voice/${line}`, VOICE_VOLUME, all)) return false;
  speaking = howls.get(lastTake.get(`voice/${line}`)!) ?? null;
  return true;
}

/** Themes whose opening line has already been heard on this device. */
const heard = new Set((read('wff-openers') ?? '').split(',').filter(Boolean));
const endJingle = () => howls.get('sfx/win')?.stop();

export const audio = {
  /** `menu`, or a level's theme. Swaps the music and the background noise. */
  scene(name: string) {
    endJingle();
    // Fetch the short sounds early so the first tap isn't silent while its file loads.
    if (!settings().muted) {
      for (const key of Object.keys(FILES)) {
        if (key.startsWith('sfx/')) load(key, SFX_VOLUME);
        else if (key === `voice/level-${name}` || (key.startsWith('voice/') && !/^voice\/(level|hello)-/.test(key))) load(key, VOICE_VOLUME);
      }
    }
    music.duck(1);
    ambience.duck(1);
    music.set(name);
    ambience.set(name);
  },
  /** 1 is normal play, which also cuts the win jingle short. */
  duck(level: number) {
    if (level === 1) endJingle();
    music.duck(level);
    ambience.duck(level);
  },
  play(name: Sfx) {
    if (settings().muted || shot(`sfx/${name}`, SFX_VOLUME)) return;
    beep(name);
  },
  /** Lets the pigeon speak. `chance` keeps the common lines from wearing thin, `take` asks for one recording. */
  say(line: Line, chance = 1, take?: number) {
    return Math.random() <= chance && speak(line, take ? takes(`voice/${line}-${take}`) : undefined);
  },
  /** Fetches one named recording ahead of `greet`. */
  prepare(file: string) {
    if (!settings().muted && FILES[`voice/${file}`]) load(`voice/${file}`, VOICE_VOLUME);
  },
  /** Plays one named recording, cutting off anyone still talking. Its length in seconds, or 0 when nothing will be heard. */
  greet(file: string) {
    speaking?.stop();
    const key = `voice/${file}`;
    // Before the first tap the browser would hold the line back and play it at the wrong moment.
    if (settings().muted || !FILES[key] || (Howler.ctx && Howler.ctx.state !== 'running')) return 0;
    const howl = load(key, VOICE_VOLUME);
    if (howl.state() !== 'loaded') return 0;
    howl.play();
    speaking = howl;
    return howl.duration();
  },
  hush() { speaking?.stop(); },
  /** Opens a level: its own line the first time, then any opening line. */
  intro(theme: string) {
    const own = takes(`voice/level-${theme}`);
    const first = own.length > 0 && !heard.has(theme);
    if (speak('start', first ? own : [...own, ...takes('voice/start')]) && first) {
      heard.add(theme);
      save('wff-openers', [...heard].join(','));
    }
  },
};

useAudioSettings.subscribe((now, before) => {
  if (now.muted && !before.muted) howls.forEach(howl => howl.stop());
  music.refresh();
  ambience.refresh();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) howls.forEach(howl => howl.stop());
  music.refresh();
  ambience.refresh();
});

/* ---------- built-in beeps ---------- */

let ctx: AudioContext | null = null;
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

function beep(name: Sfx) {
  switch (name) {
    case 'found': [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.35, 'triangle', 0.18)); tone(2093, 0.6, 0.8, 'sine', 0.08); break;
    case 'bonus': tone(660, 0, 0.12, 'square', 0.1); tone(990, 0.1, 0.2, 'square', 0.1); break;
    case 'miss': tone(220, 0, 0.35, 'sawtooth', 0.14, 70); break;
    case 'radar': tone(1200, 0, 0.9, 'sine', 0.12, 400); break;
    case 'click': tone(800, 0, 0.05, 'square', 0.06); break;
    // The jingle and the pigeon have no beep: silence suits them better.
  }
}
