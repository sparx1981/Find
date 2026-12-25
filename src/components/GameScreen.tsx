import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Container } from 'pixi.js';
import GameCanvas from './GameCanvas';
import HUD from './HUD';
import RoastToast from './RoastToast';
import VictoryModal, { starRating } from './VictoryModal';
import { useAndroidBack } from './useAndroidBack';
import { useImpatience } from './useImpatience';
import { buildScene, type GameScene } from '../engine/scene';
import { getBlueprint, resolveLevel } from '../levels';
import { radarUnlocked, useGameStore } from '../store/useGameStore';
import { audio } from '../services/audio';
import { haptics } from '../services/haptics';
import { FALLBACK_ROASTS } from '../data/roasts';
import type { LevelSchema } from '../types/level';

interface Props { level: LevelSchema; hasNext: boolean; onNext: () => void; onExit: () => void }

export default function GameScreen({ level: authoredLevel, hasNext, onNext, onExit }: Props) {
  const sceneRef = useRef<GameScene | null>(null);
  const recentRoasts = useRef<string[]>([]);
  const [round, setRound] = useState(0);
  const { level, bp } = useMemo(() => {
    const level = structuredClone(authoredLevel);
    const bp = getBlueprint(level);
    resolveLevel(level, bp);
    return { level, bp };
  }, [authoredLevel, round]);
  const [showResults, setShowResults] = useState(true);
  useImpatience(level);

  useEffect(() => { audio.scene(level.theme); }, [level.theme]);
  // Quieten the scene under the pause screen and the win jingle.
  useEffect(() => useGameStore.subscribe((s, p) => {
    if (s.status === p.status) return;
    if (s.status === 'playing' && p.status !== 'paused') audio.intro(level.theme);
    if (s.status === 'won') audio.play('win');
    audio.duck(s.status === 'paused' || s.status === 'won' ? 0.35 : s.status === 'celebrating' ? 0.6 : 1);
  }), [level.theme]);

  // Quitting from pause / victory returns to the level select. The scene stays up, frozen and without its panels, for the birds to clear away.
  const pixi = useRef<Parameters<typeof buildScene>[0] | null>(null);
  const [left, setLeft] = useState(false);
  useEffect(() => useGameStore.subscribe((s, p) => {
    if (p.status === 'idle' || s.status !== 'idle') return;
    setLeft(true);
    pixi.current?.ticker.stop();
    onExit();
  }), [onExit]);

  useEffect(() => {
    const pauseWhenHidden = () => { if (document.hidden) useGameStore.getState().pause(); };
    document.addEventListener('visibilitychange', pauseWhenHidden);
    return () => document.removeEventListener('visibilitychange', pauseWhenHidden);
  }, []);

  useAndroidBack(() => useGameStore.getState().pause());

  const onReady = useCallback(async (world: Container, viewport: Parameters<typeof buildScene>[2], app: Parameters<typeof buildScene>[0]) => {
    const scene = await buildScene(app, world, viewport, level, bp);
    sceneRef.current = scene;
    pixi.current = app;
    if (import.meta.env.DEV) (window as unknown as { __level?: LevelSchema }).__level = level;
    useGameStore.getState().startLevel(level.id);
    return () => { scene.destroy(); sceneRef.current = null; pixi.current = null; };
  }, [level, bp]);

  const roast = (x: number, y: number) => {
    const { roastZones = [], roasts } = level;
    const zone = roastZones.find((z) => Math.hypot(z.x - x, z.y - y) < z.radius);
    // Half the time a wrong tap gets one of the level's own jokes, however many general ones there are.
    const pool = zone && Math.random() < 0.6 ? zone.messages : Math.random() < 0.5 ? roasts : FALLBACK_ROASTS;
    const recent = recentRoasts.current;
    const fresh = pool.filter((line) => !recent.includes(line));
    const choices = fresh.length ? fresh : FALLBACK_ROASTS.filter((line) => !recent.includes(line));
    const text = choices[Math.floor(Math.random() * choices.length)];
    recentRoasts.current = [...recent, text].slice(-30);
    return text;
  };

  const onTap = useCallback((x: number, y: number, sx: number, sy: number, scale: number) => {
    const st = useGameStore.getState();
    const scene = sceneRef.current;
    if ((st.status !== 'playing' && st.status !== 'won') || !scene) return;
    const hit = (id: string) => scene.hits(id, x, y, scale);

    if (st.status === 'playing' && hit(level.primary.id)) {
      setShowResults(true);
      st.beginCelebration();
      audio.play('found'); audio.play('flap'); setTimeout(() => audio.say('found'), 700); haptics.heavy();
      st.showToast('FOUND IT! Smug little fuck.');
      void scene.celebrate().then(() => {
        const s = useGameStore.getState();
        if (sceneRef.current === scene && s.status === 'celebrating') {
          const stars = starRating(s.bonusFound.length, level.bonus.length, s.finalTime, level.parSeconds);
          st.finish(stars);
          // Wait for the pigeon to finish moaning about being found.
          if (stars === 3) setTimeout(() => {
            if (sceneRef.current === scene && useGameStore.getState().status === 'won') audio.say('win');
          }, 2400);
        }
      });
      return;
    }
    const bonus = level.bonus.find((b) => !st.bonusFound.includes(b.id) && hit(b.id));
    if (bonus) {
      st.foundBonus(bonus.id); scene.markBonus(bonus.id);
      if (st.status === 'won') {
        const found = useGameStore.getState().bonusFound.length;
        st.finish(starRating(found, level.bonus.length, st.finalTime, level.parSeconds));
        if (found === level.bonus.length) setShowResults(true);
      }
      audio.play('bonus'); if (!audio.say('bonus', 0.5)) audio.play('coo'); haptics.light();
      st.showToast(`Bonus found: ${bonus.name}`);
      return;
    }
    if (st.status === 'won') return;
    st.addMiss(sx, sy);
    scene.ripple(x, y); scene.shake();
    audio.play('miss'); if (!audio.say('miss', 0.4)) audio.play('huff'); haptics.light();
    st.showToast(roast(x, y));
  }, [level]);

  const onRadar = () => {
    const st = useGameStore.getState();
    const scene = sceneRef.current;
    const now = Date.now();
    if (st.status !== 'playing' || !scene || !radarUnlocked(st, now) || now < st.radarReadyAt) return;
    // ~25% of the map on first use, narrowing by 40% (in area) each time.
    const areaFraction = Math.max(0.03, 0.25 * Math.pow(0.6, st.radarUses));
    const radius = Math.sqrt((areaFraction * level.world.width * level.world.height) / Math.PI);
    scene.radar(radius);
    st.useRadar();
    audio.play('radar'); audio.say('radar', 0.6);
    st.showToast(`Radar ping: it's somewhere in there (${Math.round(areaFraction * 100)}% of the map).`);
  };

  return (
    <div className="fixed inset-0 bg-neutral-950">
      <GameCanvas key={`${level.id}-${round}`} worldWidth={level.world.width} worldHeight={level.world.height} onTap={onTap} onReady={onReady} />
      {left ? null : <HUD level={level} onRadar={onRadar} onResults={showResults ? undefined : () => setShowResults(true)} />}
      <RoastToast />
      {showResults ? (
        <VictoryModal key={`results-${level.id}-${round}`} level={level} hasNext={hasNext}
          onNext={onNext} onReplay={() => setRound((r) => r + 1)} onKeepSearching={() => { audio.duck(1); setShowResults(false); }} />
      ) : null}
    </div>
  );
}
