import { bonusArtworkUrl } from '../levels/bonusArtwork';
import { audio } from '../services/audio';
import { INK, WING_PATH, wingColour } from './bird';

/**
 * The birds that carry the player to the level select screen.
 *
 * `stampede`: a solid wall of birds charges across, and the screens swap behind it.
 * `splat`: the flock flies at the player, then the pigeon hits the glass and slides off.
 * `robbery`: they grab the old screen by its top edge and make off with it.
 */
export type Flight = 'stampede' | 'splat' | 'robbery';

let last: Flight | null = null;
/** Never the same twice running. Splat is the longest, so it comes up least. */
export function nextFlight(): Flight {
  const deck: Flight[] = ['stampede', 'stampede', 'robbery', 'robbery', 'splat'];
  const fresh = deck.filter(kind => kind !== last);
  last = fresh[Math.floor(Math.random() * fresh.length)];
  return last;
}

/* ---------- the cast: right-facing birds that still read well in the air ---------- */

interface Bird { img: HTMLImageElement; near: string; far: string; tall: number }

const CAST = [
  'bird-commuter.png', 'bird-robin.png', 'bird-parakeet.png', 'bird-magpie.png', 'bird-showoff.png', 'bird-wing-wave.png',
  'bird-jackdaw.png', 'bird-gull.png', 'bird-brunch-3.webp', 'bird-brunch-2.webp', 'bird-spaceport-1.webp', 'bird-spaceport-3.webp',
  'bird-gym-2.webp', 'bird-supermarket-1.webp', 'bird-supermarket-3.webp', 'bird-tattoo-1.webp', 'bird-tax-deadline-1.webp',
  'bird-tech-party-1.webp', 'bird-waiting-room-1.webp', 'bird-wedding-3.webp', 'bird-launderette-2.webp', 'bird-ferry-fiasco-2.webp',
  'bird-hen-do-1.webp', 'bird-bingo-1.webp', 'bird-casino-1.webp', 'bird-pub-quiz-2.webp', 'bird-halloween-1.webp',
  'bird-moving-day-1.webp', 'bird-karaoke-2.webp', 'bird-gallery-3.webp',
];

async function loadBird(src: string, white = false): Promise<Bird> {
  const img = new Image();
  img.src = src;
  await img.decode();
  const near = white ? '#ffffff' : wingColour(img);
  const far = white ? '#d8dde2' : near.replace(/\d+/g, n => String(Math.round(Number(n) * 0.72)));
  return { img, near, far, tall: white ? 0.875 : 1 };
}

let flock: Promise<{ pigeon: Bird; birds: Bird[] }> | null = null;
/** Safe to call early and often: the pictures load once. */
export function loadFlock() {
  flock ??= (async () => {
    const pigeon = await loadBird(`${import.meta.env.BASE_URL}assets/mascots/pigeon-zero-fucks.svg`, true);
    const loaded = await Promise.allSettled(CAST.map(name => loadBird(bonusArtworkUrl(name))));
    const birds = loaded.flatMap(result => (result.status === 'fulfilled' ? [result.value] : []));
    return { pigeon, birds: birds.length ? birds : [pigeon] };
  })().catch(error => { flock = null; throw error; });
  return flock;
}

/* ---------- drawing ---------- */

const clamp = (x: number, min = 0, max = 1) => Math.min(max, Math.max(min, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const during = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
const speedUp = (t: number) => t * t;
const slowDown = (t: number) => 1 - (1 - t) ** 3;
const overshoot = (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
/** A steady 0-1 number for each bird, so nobody jitters between frames. */
const pick = (seed: number) => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

interface Pose { flip?: number; sx?: number; sy?: number; wings?: boolean }

class Sky {
  private wing = new Path2D(WING_PATH);
  private quill = new Path2D('M0-14Q9-6 6 8L1 14 0 20-1 14-6 8Q-9-6 0-14Z');
  /** Bird sizes were drawn for a 390x760 phone. `unit` keeps the same crowd on any screen. */
  readonly unit: number;
  constructor(readonly ctx: CanvasRenderingContext2D, readonly w: number, readonly h: number, readonly pigeon: Bird, private birds: Bird[]) {
    this.unit = Math.sqrt((w * h) / (390 * 760));
  }

  bird(k: number) { return this.birds[Math.floor(pick(k + 0.5) * 997 + k) % this.birds.length]; }

  private drawWing(x: number, y: number, scale: number, lift: number, colour: string) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(x, y);
    // Edge-on wings keep a sliver of height so the outline never vanishes.
    ctx.scale(scale, scale * (Math.abs(lift) < 0.12 ? 0.12 : lift));
    ctx.fillStyle = colour;
    ctx.fill(this.wing);
    ctx.stroke(this.wing);
    ctx.restore();
  }

  /** One flapping bird centred on x, y. `beat` is in seconds. */
  draw(bird: Bird, x: number, y: number, size: number, turn: number, beat: number, { flip = 1, sx = 1, sy = 1, wings = true }: Pose = {}) {
    const { ctx } = this;
    const lift = 0.15 + 0.85 * Math.cos(beat * 19);
    ctx.save();
    ctx.translate(x, y + Math.sin(beat * 19) * size * 0.035);
    ctx.rotate(turn);
    ctx.scale((size / 100) * sx * flip, (size / 100) * sy);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    if (wings) this.drawWing(12, -4, 1, lift, bird.far);
    ctx.drawImage(bird.img, -50, -50 * bird.tall, 100, 100 * bird.tall);
    if (wings) this.drawWing(-2, 2, 1.15, lift, bird.near);
    ctx.restore();
  }

  feather(k: number, x: number, y: number, t: number) {
    const { ctx, unit } = this;
    ctx.save();
    ctx.translate(x + Math.sin(t * 3 + k) * 16 * unit, y);
    ctx.rotate(Math.sin(t * 3 + k) * 0.8 + k);
    ctx.scale(unit, unit);
    ctx.fillStyle = k % 3 ? this.bird(k).near : '#fff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.fill(this.quill);
    ctx.stroke(this.quill);
    ctx.restore();
  }
}

/* ---------- the flights ---------- */

interface Scene { sky: Sky; from: HTMLElement; to: HTMLElement; once: (name: string, run: () => void) => void; swap: () => void }
interface Script { seconds: number; start?: (from: HTMLElement, to: HTMLElement) => void; frame: (t: number, scene: Scene) => void }

const SCRIPTS: Record<Flight, Script> = {
  stampede: {
    seconds: 2,
    frame(t, { sky, once, swap }) {
      const { ctx, w, h, unit: u, pigeon } = sky;
      once('flap', () => audio.play('flap'));
      // The wall is always wider than the screen, so there is a moment when it hides everything.
      const wide = w + 270 * u, step = 96 * u, row = 84 * u, scallop = 38 * u;
      const left = lerp(-wide - 100 * u, w + 60 * u, t / 1.85), right = left + wide;
      ctx.fillStyle = '#4FA6D0';
      ctx.beginPath();
      ctx.moveTo(left, 0);
      ctx.lineTo(right, 0);
      const bumps = Math.ceil(h / scallop);
      for (let i = 0; i < bumps; i++) ctx.quadraticCurveTo(right + (i % 2 ? 46 : 18) * u, (i + 0.5) * scallop, right, (i + 1) * scallop);
      ctx.lineTo(left, bumps * scallop);
      for (let i = bumps; i > 0; i--) ctx.quadraticCurveTo(left - 40 * u, (i - 0.5) * scallop, left, (i - 1) * scallop);
      ctx.fill();
      const columns = Math.ceil(wide / step) + 1;
      for (let r = 0; r <= Math.ceil(h / row); r++) for (let c = 0; c < columns; c++) {
        const k = r * columns + c;
        const x = left + c * step + (r % 2) * step / 2 + pick(k) * 26 * u;
        if (x < -140 * u || x > w + 140 * u) continue;
        sky.draw(sky.bird(k), x, r * row + pick(k + 9) * 26 * u, (172 + pick(k + 3) * 40) * u, -0.14 + pick(k + 5) * 0.2, t + pick(k) * 2);
      }
      sky.draw(pigeon, right + 50 * u, h * 0.45, 210 * u, -0.1, t);
      if (left < 0 && right > w) swap();
      for (let k = 0; k < 14; k++) {
        const age = t - 1 - pick(k) * 0.35;
        if (age > 0) sky.feather(k, pick(k + 2) * w, pick(k + 4) * h * 0.7 + age * 170 * u, age);
      }
    },
  },
  splat: {
    seconds: 2.8,
    frame(t, { sky, to, once, swap }) {
      const { ctx, w, h, unit: u, pigeon } = sky;
      const impact = 1.12, cx = w / 2, cy = h * 0.42;
      once('flap', () => audio.play('flap'));
      for (let k = 0; k < 46; k++) {
        const near = (t - k * 0.017) / 0.72;
        if (near <= 0 || near >= 1) continue;
        const zoom = 1 / (1.04 - near), angle = pick(k) * Math.PI * 2, spread = (12 + pick(k + 7) * 16) * zoom;
        sky.draw(sky.bird(k), cx + Math.cos(angle) * spread * (w / 390), cy + Math.sin(angle) * spread * (h / 507), Math.min(20 * zoom, 620) * u,
          Math.sin(angle) * 0.2, t + pick(k) * 2, { flip: Math.cos(angle) < 0 ? -1 : 1 });
      }
      const size = Math.min(w * 1.28, h * 0.95);
      if (t < impact) {
        if (t > 0.45) sky.draw(pigeon, cx, cy, lerp(8, size * 1.12, speedUp(during(t, 0.45, impact))), -0.25, t);
        return;
      }
      once('hit', () => { swap(); audio.play('miss'); audio.play('huff'); });
      const after = t - impact, burst = slowDown(during(after, 0, 0.3));
      ctx.globalAlpha = 1 - during(after, 0.12, 0.3);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
      const shake = 9 * (1 - during(after, 0, 0.3));
      to.style.transform = shake ? `translate(${Math.sin(after * 90) * shake}px,${Math.cos(after * 70) * shake}px)` : '';
      const slide = during(after, 0.45, 1.6), squash = lerp(1.25, 1, overshoot(during(after, 0, 0.18)));
      const wobble = slide > 0 && slide < 1 ? Math.sin(slide * 26) * 5 : 0;
      sky.draw(pigeon, cx, cy + speedUp(slide) * (h * 0.6 + size / 2) + wobble, size, -0.25 + slide * 0.28, 0,
        { wings: false, sx: squash * 1.06, sy: (2 - squash) * 0.94 + slide * 0.12 });
      for (let k = 0; k < 16; k++) {
        sky.feather(k, cx + Math.cos(k * 2.4) * (70 + burst * 150) * u, cy + (Math.sin(k * 2.4) * (90 + burst * 190) + after * after * 150) * u, after);
      }
    },
  },
  robbery: {
    seconds: 2.3,
    start(from, to) {
      to.style.visibility = '';
      from.style.zIndex = '2';
      from.style.overflow = 'hidden';
      from.style.transformOrigin = '50% 0';
    },
    frame(t, { sky, from, once }) {
      const { w, h, unit: u, pigeon } = sky;
      once('flap', () => audio.play('flap'));
      if (t > 0.62) once('grab', () => audio.play('coo'));
      if (t > 1.05) once('lift', () => audio.play('flap'));
      const grab = during(t, 0.55, 0.95), away = speedUp(during(t, 1.05, 2.2));
      const scale = lerp(1, 0.8, overshoot(grab)), turn = grab * Math.sin(t * 7) * 0.045 + away * 0.13;
      const x = away * 60 * u, y = grab * 118 * u + Math.sin(t * 16) * 5 * grab * (1 - away) - away * (h + 390 * u);
      from.style.transform = `translate(${x}px,${y}px) rotate(${turn}rad) scale(${scale})`;
      from.style.borderRadius = `${grab * 34}px`;
      from.style.boxShadow = grab ? `0 0 0 ${grab * 5}px ${INK}` : '';
      for (let k = 0; k < 8; k++) {
        const leader = k === 3, along = ((k - 3.5) / 3.5) * (w / 2) * scale, size = (leader ? 142 : 112) * u;
        const arrive = slowDown(during(t, 0.02 + pick(k) * 0.18, 0.6));
        const holdX = w / 2 + x + Math.cos(turn) * along, holdY = y + Math.sin(turn) * along - size * 0.4 + (k % 2) * 6 * u;
        sky.draw(leader ? pigeon : sky.bird(k * 3 + 1), lerp(k % 2 ? w + 140 * u : -140 * u, holdX, arrive), lerp((-60 - pick(k) * 160) * u, holdY, arrive),
          size, lerp(-0.4, turn, arrive), t + pick(k) * 2, { flip: k % 2 && arrive < 1 ? -1 : 1 });
      }
      for (let k = 0; k < 9; k++) {
        const age = t - 0.8 - pick(k) * 0.7;
        if (age > 0) sky.feather(k, pick(k + 2) * w, (60 + age * 260) * u, age);
      }
    },
  },
};

const clean = (...screens: HTMLElement[]) => screens.forEach(({ style }) => {
  for (const name of ['transform', 'transform-origin', 'visibility', 'border-radius', 'box-shadow', 'overflow', 'z-index']) style.removeProperty(name);
});

/**
 * Flies `kind` across `canvas` while `from` gives way to `to`.
 * Returns a function that stops at once. `done` runs when the flight ends by itself.
 */
export function fly(canvas: HTMLCanvasElement, kind: Flight, from: HTMLElement, to: HTMLElement, done: () => void) {
  let frame = 0, stopped = false;
  const stop = () => {
    stopped = true;
    cancelAnimationFrame(frame);
    canvas.width = 0;
    clean(from, to);
  };
  const finish = () => { if (!stopped) { stop(); done(); } };
  clean(from, to);
  // Anyone who asks for less motion goes straight there.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { frame = requestAnimationFrame(finish); return stop; }
  to.style.visibility = 'hidden';
  // Slow pictures shouldn't hold the player up.
  const impatient = new Promise<null>(resolve => setTimeout(() => resolve(null), 1200));
  void Promise.race([loadFlock(), impatient]).catch(() => null).then(ready => {
    if (stopped) return;
    if (!ready) { finish(); return; }
    const script = SCRIPTS[kind], w = canvas.clientWidth, h = canvas.clientHeight, ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    const ctx = canvas.getContext('2d')!;
    const did = new Set<string>();
    const once = (name: string, run: () => void) => { if (!did.has(name)) { did.add(name); run(); } };
    const scene: Scene = {
      sky: new Sky(ctx, w, h, ready.pigeon, ready.birds), from, to, once,
      swap: () => once('swap', () => { from.style.visibility = 'hidden'; to.style.visibility = ''; }),
    };
    script.start?.(from, to);
    let began = 0;
    const tick = (now: number) => {
      began ||= now;
      const t = (now - began) / 1000;
      if (t >= script.seconds) { finish(); return; }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, w, h);
      script.frame(t, scene);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  });
  return stop;
}
