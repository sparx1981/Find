import { useEffect, useMemo, useState } from 'react';
import { GREETINGS, NEEDS_HISTORY, PIGEON_OPENERS, voiceOf, type BirdVoice } from '../data/greetings';
import { INK, WING_PATH, wingColour } from '../flock/bird';
import { LEVELS } from '../levels';
import { bonusArtworkUrl } from '../levels/bonusArtwork';
import { audio } from '../services/audio';

interface Guest { id: string; name: string; src: string; voice: BirdVoice }
interface Visit { guest: Guest; text: string; file: string; poked: boolean }

const PIGEON: Guest = { id: 'pigeon', name: 'The Flying Fuck', src: `${import.meta.env.BASE_URL}assets/mascots/pigeon-zero-fucks.svg`, voice: 'pigeon' };
const LAND_MS = 850, HOP_MS = 400;

/** Kept between visits to the screen, so the same bird or line doesn't come straight back. */
const recentGuests: string[] = [], recentLines: string[] = [];

function pickFresh<T>(all: T[], key: (item: T) => string, recent: string[], memory: number) {
  const seen = recent.slice(-Math.min(memory, all.length - 1) || recent.length);
  const fresh = all.filter(item => !seen.includes(key(item)));
  const choice = (fresh.length ? fresh : all)[Math.floor(Math.random() * (fresh.length || all.length))];
  recent.push(key(choice));
  if (recent.length > 40) recent.shift();
  return choice;
}

function nextVisit(guests: Guest[], newcomer: boolean, poked: boolean): Visit {
  const guest = pickFresh(guests, g => g.id, recentGuests, 6);
  const lines = GREETINGS[guest.voice].map((text, i) => ({ text, file: `hello-${guest.voice}-${i + 1}` }));
  const all = guest.voice === 'pigeon' ? [...lines, ...PIGEON_OPENERS] : lines;
  const line = pickFresh(newcomer ? all.filter(l => !NEEDS_HISTORY.includes(l.file)) : all, l => l.file, recentLines, 6);
  return { guest, ...line, poked };
}

/** One of the birds flies in and has a word. `ready` holds it back until the flock has cleared off. */
export default function TalkingBird({ ready, newcomer, found }: { ready: boolean; newcomer: boolean; found: (levelId: string, birdId: string) => boolean }) {
  // Nobody new can be found while this screen is up.
  const guests = useMemo(() => [PIGEON, ...LEVELS.flatMap(level => level.bonus.flatMap((bird): Guest[] => (
    bird.artwork && found(level.id, bird.id)
      ? [{ id: `${level.id}/${bird.id}`, name: bird.name, src: bonusArtworkUrl(bird.artwork), voice: voiceOf(bird.artwork) }] : []
  )))], []);
  const [visit, setVisit] = useState(() => nextVisit(guests, newcomer, false));
  const [phase, setPhase] = useState<'away' | 'arriving' | 'talking' | 'resting'>('away');
  const [spoken, setSpoken] = useState(0);
  const [wing, setWing] = useState('#ffffff');
  const words = visit.text.split(' ');

  useEffect(() => { audio.prepare(visit.file); }, [visit]);
  useEffect(() => {
    if (!ready) return;
    const timers: number[] = [];
    const later = (ms: number, run: () => void) => timers.push(window.setTimeout(run, ms));
    const arrival = visit.poked ? HOP_MS : LAND_MS;
    setSpoken(0);
    setPhase('arriving');
    audio.play(visit.poked ? 'huff' : 'flap');
    later(arrival, () => {
      setPhase('talking');
      const seconds = audio.greet(visit.file);
      if (!seconds) audio.play('coo');
      const total = seconds ? seconds * 1000 : words.length * 190;
      // The words keep just ahead of the voice, then the beak stops with it.
      words.forEach((_, i) => later((total * 0.85 * i) / words.length, () => setSpoken(i + 1)));
      later(total, () => setPhase('resting'));
    });
    return () => { timers.forEach(clearTimeout); audio.hush(); };
  }, [ready, visit]);

  const drawnWing = (x: number, y: number, scale: number) => (
    <svg className="wff-wing" viewBox="0 0 100 100" aria-hidden="true">
      <g transform={`translate(${x} ${y}) scale(${scale})`}><path d={WING_PATH} fill={wing} stroke={INK} strokeWidth="3" strokeLinejoin="round" /></g>
    </svg>
  );
  const motion = phase === 'arriving' ? (visit.poked ? 'wff-hop' : 'wff-land') : phase === 'talking' ? 'wff-yap' : '';
  return (
    <div className="flex h-36 items-end gap-3" data-testid="talking-bird" data-phase={phase}>
      <button type="button" aria-label="Poke the bird" disabled={phase !== 'resting' && phase !== 'talking'}
        onClick={() => setVisit(nextVisit(guests, newcomer, true))}
        className={`wff-guest relative h-32 w-32 shrink-0 rounded-3xl ${motion} ${phase === 'away' ? 'invisible' : ''}`}>
        {drawnWing(58, 56, 0.95)}
        <img src={visit.guest.src} alt="" draggable={false} className="relative h-full w-full object-contain object-bottom"
          onLoad={e => setWing(visit.guest === PIGEON ? '#ffffff' : wingColour(e.currentTarget))} />
        {drawnWing(46, 60, 1.1)}
      </button>
      <div aria-live="polite" className="min-w-0 flex-1 pb-9">
        {phase === 'talking' || phase === 'resting' ? (
          <p key={visit.file} className="wff-say relative max-w-sm rounded-[20px] border-[3px] border-ink bg-white px-3.5 py-2.5 text-base font-extrabold leading-tight">
            <span className="mb-0.5 block text-[13px] font-bold text-[#b02332]">{visit.guest.name}</span>
            <span className="sr-only">{visit.text}</span>
            <span aria-hidden="true">{words.map((word, i) => <span key={i} className={i < spoken ? '' : 'opacity-0'}>{word} </span>)}</span>
          </p>
        ) : null}
      </div>
    </div>
  );
}
