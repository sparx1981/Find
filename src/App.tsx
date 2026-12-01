import { useCallback, useState } from 'react';
import GameScreen from './components/GameScreen';
import LevelSelect, { isUnlocked } from './components/LevelSelect';
import MainMenu from './components/MainMenu';
import MascotPreview from './components/MascotPreview';
import { LEVELS, getLevel } from './levels';
import { useGameStore } from './store/useGameStore';

type Screen = { name: 'menu' } | { name: 'levels' } | { name: 'play'; levelId: string };

export default function App() {
  const query = new URLSearchParams(location.search);
  const playtest = query.has('test');
  const [screen, setScreen] = useState<Screen>(() => {
    const id = query.get('level');
    const level = (playtest || import.meta.env.DEV) && id ? getLevel(id) : undefined;
    if (level) return { name: 'play', levelId: level.id };
    return { name: playtest ? 'levels' : 'menu' };
  });
  const stars = useGameStore((s) => s.stars);
  const toLevels = useCallback(() => setScreen({ name: 'levels' }), []);

  if (query.has('mascots')) return <MascotPreview />;

  if (screen.name === 'menu') {
    if (playtest) return <MainMenu onPlay={toLevels} onLevels={toLevels} />;
    // "Play" continues with the first unfinished unlocked level.
    const next = LEVELS.find((l, i) => isUnlocked(i, stars) && !(stars[l.id] > 0)) ?? LEVELS[0];
    return <MainMenu onPlay={() => setScreen({ name: 'play', levelId: next.id })} onLevels={toLevels} />;
  }
  if (screen.name === 'levels') {
    return <LevelSelect playtest={playtest} onPick={(levelId) => setScreen({ name: 'play', levelId })} onBack={() => setScreen({ name: 'menu' })} />;
  }
  const level = getLevel(screen.levelId)!;
  const idx = LEVELS.indexOf(level);
  const nextLevel = LEVELS[idx + 1];
  return (
    <GameScreen
      level={level}
      hasNext={!!nextLevel}
      onNext={() => nextLevel && setScreen({ name: 'play', levelId: nextLevel.id })}
      onExit={toLevels}
    />
  );
}
