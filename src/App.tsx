import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import GameScreen from './components/GameScreen';
import LevelSelect from './components/LevelSelect';
import MainMenu from './components/MainMenu';
import MascotPreview from './components/MascotPreview';
import { fly, nextFlight } from './flock/flock';
import { LEVELS, getLevel } from './levels';
import { isFree, usePremium } from './services/premium';
import { Capacitor } from '@capacitor/core';

type Place = { name: 'menu' } | { name: 'levels'; offer?: string } | { name: 'play'; levelId: string };
type Screen = Place & { key: number };

export default function App() {
  const query = new URLSearchParams(location.search);
  // The test mode that opens every level is for browsers only, never the store app.
  const playtest = !Capacitor.isNativePlatform() && query.has('test');
  const [{ screen, leaving }, setStage] = useState<{ screen: Screen; leaving: Screen | null }>(() => {
    const id = query.get('level');
    const level = (playtest || import.meta.env.DEV) && id ? getLevel(id) : undefined;
    const place: Place = level ? { name: 'play', levelId: level.id } : { name: playtest ? 'levels' : 'menu' };
    return { screen: { ...place, key: 0 }, leaving: null };
  });
  // Every trip to the level select is flown, so the old screen stays up until the birds are done with it.
  const go = useCallback((place: Place) => setStage(stage => (stage.leaving ? stage : {
    screen: { ...place, key: stage.screen.key + 1 }, leaving: place.name === 'levels' ? stage.screen : null,
  })), []);
  const toLevels = useCallback(() => go({ name: 'levels' }), [go]);
  const toMenu = useCallback(() => go({ name: 'menu' }), [go]);

  const layers = useRef(new Map<number, HTMLDivElement>());
  const sky = useRef<HTMLCanvasElement>(null);
  const land = useCallback(() => setStage(stage => ({ ...stage, leaving: null })), []);
  useLayoutEffect(() => {
    if (!leaving) return;
    return fly(sky.current!, nextFlight(), layers.current.get(leaving.key)!, layers.current.get(screen.key)!, land);
  }, [leaving, screen, land]);

  if (query.has('mascots')) return <MascotPreview />;

  const render = (s: Screen) => {
    if (s.name === 'menu') return <MainMenu onPlay={toLevels} />;
    if (s.name === 'levels') return <LevelSelect playtest={playtest} ready={!leaving} onPick={levelId => go({ name: 'play', levelId })} onBack={toMenu} offer={s.offer} />;
    const level = getLevel(s.levelId)!;
    const nextLevel = LEVELS[LEVELS.indexOf(level) + 1];
    return <GameScreen level={level} hasNext={!!nextLevel} onNext={() => {
      if (!nextLevel) return;
      const locked = !playtest && !usePremium.getState().owned && !isFree(LEVELS.indexOf(nextLevel));
      go(locked ? { name: 'levels', offer: nextLevel.id } : { name: 'play', levelId: nextLevel.id });
    }} onExit={toLevels} />;
  };
  return (
    <div className="fixed inset-0 overflow-hidden bg-skyblue">
      {(leaving ? [leaving, screen] : [screen]).map(s => (
        <div key={s.key} inert={!!leaving} className="absolute inset-0"
          ref={el => { if (el) layers.current.set(s.key, el); else layers.current.delete(s.key); }}>{render(s)}</div>
      ))}
      {/* A tap sends the birds packing early. */}
      {leaving && <canvas ref={sky} data-testid="flock" onPointerDown={land} className="absolute inset-0 z-50 h-full w-full touch-none" />}
    </div>
  );
}
