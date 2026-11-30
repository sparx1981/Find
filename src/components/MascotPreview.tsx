import { useMemo, useState } from 'react';

interface Concept {
  id: string;
  name: string;
  pitch: string;
  src: string;
  /** Rough aspect (w/h) of the SVG viewBox. */
  aspect: number;
}

const BASE = import.meta.env.BASE_URL;

const CONCEPTS: Concept[] = [
  {
    id: 'a',
    name: 'A · The Winged Word',
    pitch: 'Bold red "F*CK" lettering with a halo, angel wings and shades on the asterisk. Reads instantly, but is wide.',
    src: `${BASE}assets/mascots/mascot-a-winged-word.svg`,
    aspect: 160 / 100,
  },
  {
    id: 'b',
    name: 'B · The Smug Sprite',
    pitch: 'Round yellow blob in sunglasses with bat wings, a halo and a smirk. Cutest, most "character".',
    src: `${BASE}assets/mascots/mascot-b-smug-sprite.svg`,
    aspect: 160 / 120,
  },
  {
    id: 'c',
    name: 'C · The Letter Imp',
    pitch: 'A giant red "F" with legs, angel wings, devil tail and a tiny cocktail. Most jokes, most silhouette.',
    src: `${BASE}assets/mascots/mascot-c-letter-imp.svg`,
    aspect: 160 / 130,
  },
];

type Scene = 'clean' | 'office';

/** Deterministic pseudo-random so the clutter doesn't reshuffle on re-render. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const CLUTTER_COLORS = ['#ef4444', '#f59e0b', '#fde047', '#22c55e', '#38bdf8', '#a78bfa', '#f472b6', '#94a3b8', '#fb923c'];

function Clutter({ w, h }: { w: number; h: number }) {
  const shapes = useMemo(() => {
    const r = rng(42);
    return Array.from({ length: 260 }, (_, i) => {
      const kind = Math.floor(r() * 4);
      return {
        i,
        kind,
        x: r() * w,
        y: r() * h,
        s: 14 + r() * 40,
        c: CLUTTER_COLORS[Math.floor(r() * CLUTTER_COLORS.length)],
        rot: r() * 360,
      };
    });
  }, [w, h]);

  return (
    <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width={w} height={h} fill="#e7e5e4" />
      {shapes.map((s) => {
        const t = `rotate(${s.rot} ${s.x} ${s.y})`;
        if (s.kind === 0) return <circle key={s.i} cx={s.x} cy={s.y} r={s.s / 2} fill={s.c} stroke="#1c1917" strokeWidth="1.5" />;
        if (s.kind === 1) return <rect key={s.i} x={s.x} y={s.y} width={s.s} height={s.s * 0.7} rx="3" fill={s.c} stroke="#1c1917" strokeWidth="1.5" transform={t} />;
        if (s.kind === 2) return <polygon key={s.i} points={`${s.x},${s.y} ${s.x + s.s},${s.y} ${s.x + s.s / 2},${s.y - s.s}`} fill={s.c} stroke="#1c1917" strokeWidth="1.5" transform={t} />;
        return (
          <g key={s.i} transform={t}>
            <circle cx={s.x} cy={s.y} r={s.s * 0.22} fill="#fcd9b6" stroke="#1c1917" strokeWidth="1.5" />
            <rect x={s.x - s.s * 0.3} y={s.y + s.s * 0.22} width={s.s * 0.6} height={s.s * 0.7} rx="4" fill={s.c} stroke="#1c1917" strokeWidth="1.5" />
          </g>
        );
      })}
    </svg>
  );
}

export default function MascotPreview() {
  const [selected, setSelected] = useState('a');
  const [scene, setScene] = useState<Scene>('office');
  // Rendered height of the mascot in screen pixels. Game-scale is ~24-64px.
  const [size, setSize] = useState(48);
  const [flip, setFlip] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [pos, setPos] = useState({ x: 62, y: 44 });

  const concept = CONCEPTS.find((c) => c.id === selected)!;

  const moveRandom = () => setPos({ x: 8 + Math.random() * 84, y: 10 + Math.random() * 80 });

  return (
    <div className="min-h-screen bg-neutral-950 px-4 py-6 text-neutral-100" style={{ paddingLeft: 'max(1rem, env(safe-area-inset-left))', paddingRight: 'max(1rem, env(safe-area-inset-right))' }}>
      <div className="mx-auto max-w-5xl">
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">Where's the Flying F*ck? <span className="text-rose-400">· Mascot lab</span></h1>
        <p className="mt-1 text-sm text-neutral-400">Pick the winner. Shrink it to game scale, hide it in the clutter, and see whether you can find it.</p>

        {/* Concept cards */}
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {CONCEPTS.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelected(c.id)}
              aria-pressed={selected === c.id}
              className={`rounded-xl border p-3 text-left transition ${selected === c.id ? 'border-rose-400 bg-neutral-900 ring-2 ring-rose-400/40' : 'border-neutral-800 bg-neutral-900/50 hover:border-neutral-600'}`}
            >
              <div className="flex h-28 items-center justify-center rounded-lg bg-white">
                <img src={c.src} alt={c.name} className="h-24 select-none" draggable={false} />
              </div>
              <div className="mt-2 font-bold">{c.name}</div>
              <p className="mt-1 text-xs text-neutral-400">{c.pitch}</p>
            </button>
          ))}
        </div>

        {/* Controls */}
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-xl border border-neutral-800 bg-neutral-900/60 p-3 text-sm">
          <label className="flex items-center gap-2">
            Size
            <input type="range" min={14} max={140} value={size} onChange={(e) => setSize(Number(e.target.value))} className="w-40 accent-rose-400" />
            <span className="w-12 tabular-nums text-neutral-400">{size}px</span>
          </label>
          <div className="flex items-center gap-1" role="group" aria-label="Background">
            {(['clean', 'office'] as Scene[]).map((s) => (
              <button key={s} onClick={() => setScene(s)} aria-pressed={scene === s} className={`rounded-md px-3 py-1 ${scene === s ? 'bg-rose-500 text-white' : 'bg-neutral-800 text-neutral-300'}`}>
                {s === 'clean' ? 'Clean' : 'Cluttered'}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={flip} onChange={(e) => setFlip(e.target.checked)} className="accent-rose-400" /> Flip
          </label>
          <button onClick={() => { moveRandom(); setPicked(null); }} className="rounded-md bg-neutral-800 px-3 py-1 hover:bg-neutral-700">Hide it somewhere else</button>
        </div>

        {/* Camouflage stage */}
        <div className="relative mt-4 aspect-[16/10] w-full overflow-hidden rounded-xl border border-neutral-800 bg-stone-200">
          {scene === 'office' ? <Clutter w={1200} h={750} /> : null}
          <button
            onClick={() => { setPicked('Found it! Smug little thing.'); }}
            aria-label="The Flying F*ck"
            className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer"
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
          >
            <img src={concept.src} alt="" draggable={false} style={{ height: size, transform: flip ? 'scaleX(-1)' : undefined }} />
          </button>
          {picked ? (
            <div className="absolute inset-x-0 bottom-3 mx-auto w-fit rounded-full bg-black/80 px-4 py-2 text-sm font-semibold text-rose-300">{picked}</div>
          ) : null}
        </div>
        <p className="mt-2 text-xs text-neutral-500">Tip: set Size to 20–32px on Cluttered to approximate in-game difficulty at 1.0× zoom, then imagine zooming to 4.5×.</p>
      </div>
    </div>
  );
}
