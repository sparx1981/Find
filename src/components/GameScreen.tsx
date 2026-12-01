import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Container } from 'pixi.js';
import GameCanvas from './GameCanvas';
import HUD from './HUD';
import RoastToast from './RoastToast';
import VictoryModal, { starRating } from './VictoryModal';
import { buildScene, type GameScene } from '../engine/scene';
import { getBlueprint, resolveLevel } from '../levels';
import { radarUnlocked, useGameStore } from '../store/useGameStore';
import { audio } from '../services/audio';
import { haptics } from '../services/haptics';
import { FALLBACK_ROASTS, WARM_ROASTS } from '../data/roasts';
import type { LevelSchema } from '../types/level';
const HIT_PAD_PX = 14; // forgiving finger-sized padding, in screen pixels

interface Props { level: LevelSchema; hasNext: boolean; onNext: () => void; onExit: () => void }

export default function GameScreen({ level: authoredLevel, hasNext, onNext, onExit }: Props) {
  const sceneRef = useRef<GameScene | null>(null);
  const lastRoast = useRef('');
  const [round, setRound] = useState(0);
  const { level, bp } = useMemo(() => {
    const level = structuredClone(authoredLevel);
    const bp = getBlueprint(level);
    resolveLevel(level, bp);
    return { level, bp };
  }, [authoredLevel, round]);
  const [showResults, setShowResults] = useState(true);

  // Quitting from pause / victory returns to the level select.
  useEffect(() => useGameStore.subscribe((s, p) => { if (p.status !== 'idle' && s.status === 'idle') onExit(); }), [onExit]);

  useEffect(() => {
    const pauseWhenHidden = () => { if (document.hidden) useGameStore.getState().pause(); };
    document.addEventListener('visibilitychange', pauseWhenHidden);
    return () => document.removeEventListener('visibilitychange', pauseWhenHidden);
  }, []);

  const onReady = useCallback(async (world: Container, viewport: Parameters<typeof buildScene>[2], app: Parameters<typeof buildScene>[0]) => {
    const scene = await buildScene(app, world, viewport, level, bp);
    sceneRef.current = scene;
    if (import.meta.env.DEV) (window as unknown as { __level?: LevelSchema }).__level = level;
    useGameStore.getState().startLevel(level.id);
    return () => { scene.destroy(); sceneRef.current = null; };
  }, [level, bp]);

  const roast = (x: number, y: number) => {
    const { primary, roastZones = [], roasts } = level;
    let pool = [...roasts, ...FALLBACK_ROASTS];
    if (Math.hypot(primary.hitbox.x - x, primary.hitbox.y - y) < 320) pool = WARM_ROASTS;
    else {
      const zone = roastZones.find((z) => Math.hypot(z.x - x, z.y - y) < z.radius);
      if (zone && Math.random() < 0.6) pool = zone.messages;
    }
    let text = pool[Math.floor(Math.random() * pool.length)];
    if (text === lastRoast.current && pool.length > 1) text = pool[(pool.indexOf(text) + 1) % pool.length];
    lastRoast.current = text;
    return text;
  };

  const onTap = useCallback((x: number, y: number, sx: number, sy: number, scale: number) => {
    const st = useGameStore.getState();
    const scene = sceneRef.current;
    if ((st.status !== 'playing' && st.status !== 'won') || !scene) return;
    const hit = (h: { x: number; y: number; radius: number }) => Math.hypot(h.x - x, h.y - y) <= h.radius + HIT_PAD_PX / scale;

    if (st.status === 'playing' && hit(level.primary.hitbox)) {
      setShowResults(true);
      st.beginCelebration();
      audio.play('found'); haptics.heavy();
      st.showToast('FOUND IT! Smug little fuck.');
      void scene.celebrate().then(() => {
        const s = useGameStore.getState();
        if (sceneRef.current === scene && s.status === 'celebrating') {
          st.finish(starRating(s.bonusFound.length, level.bonus.length, s.finalTime, level.parSeconds));
        }
      });
      return;
    }
    const bonus = level.bonus.find((b) => !st.bonusFound.includes(b.id) && hit(b.hitbox));
    if (bonus) {
      st.foundBonus(bonus.id); scene.markBonus(bonus.id);
      if (st.status === 'won') {
        const found = useGameStore.getState().bonusFound.length;
        st.finish(starRating(found, level.bonus.length, st.finalTime, level.parSeconds));
        if (found === level.bonus.length) setShowResults(true);
      }
      audio.play('bonus'); haptics.light();
      st.showToast(`Bonus found: ${bonus.name}`);
      return;
    }
    if (st.status === 'won') return;
    st.addMiss(sx, sy);
    scene.ripple(x, y); scene.shake();
    audio.play('miss'); haptics.light();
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
    audio.play('radar');
    st.showToast(`Radar ping: it's somewhere in there (${Math.round(areaFraction * 100)}% of the map).`);
  };

  return (
    <div className="fixed inset-0 bg-neutral-950">
      <GameCanvas key={`${level.id}-${round}`} worldWidth={level.world.width} worldHeight={level.world.height} onTap={onTap} onReady={onReady} />
      <HUD level={level} onRadar={onRadar} onResults={showResults ? undefined : () => setShowResults(true)} />
      <RoastToast />
      {showResults ? (
        <VictoryModal key={`results-${level.id}-${round}`} level={level} hasNext={hasNext}
          onNext={onNext} onReplay={() => setRound((r) => r + 1)} onKeepSearching={() => setShowResults(false)} />
      ) : null}
    </div>
  );
}
