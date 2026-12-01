import { Application, Assets, Container, Graphics, Sprite, Texture } from 'pixi.js';
import type { Viewport } from 'pixi-viewport';
import type { LevelSchema, Target } from '../types/level';
import type { SceneBlueprint } from '../levels/schema';
import { seeded, setShadowTint } from './common';
import { applyStyle, DEFAULT_STYLE } from './style';
import { renderWorld } from './worldRenderer';

import { bonusArtworkUrl } from '../levels/bonusArtwork';
import { mascotUrl } from '../levels/mascot';

interface Fx { t: number; dur: number; step: (p: number) => void; done?: () => void }

export interface GameScene {
  destroy: () => void;
  ripple: (x: number, y: number) => void;
  shake: () => void;
  markBonus: (id: string) => void;
  /** Spotlight zoom + fanfare visuals; resolves when finished. */
  celebrate: () => Promise<void>;
  /** Shows a sonar ring; radius in world px. Returns the ring centre. */
  radar: (radius: number) => { x: number; y: number };
}

/**
 * Assemble a level from its SceneBlueprint, bake the entire static world (floor, walls, furniture and every unique,
 * y-sorted character) into a 4x3 grid of mipmapped 1024x1024 tiles, then add the live layers (mascot, decoys, FX).
 */
export async function buildScene(app: Application, world: Container, viewport: Viewport, level: LevelSchema, bp: SceneBlueprint, onProgress?: (p: number) => void): Promise<GameScene> {
  const W = level.world.width, H = level.world.height;
  const r = seeded(1337);
  const fx: Fx[] = [];
  const addFx = (dur: number, step: (p: number) => void, done?: () => void) => fx.push({ t: 0, dur, step, done });
  const avoid = [level.primary, ...level.bonus].map((t) => t.hitbox).concat(level.decoys.map((d) => d.hitbox));
  const clear = (x: number, y: number, pad = 90) => avoid.every((h) => Math.hypot(h.x - x, h.y - y) > h.radius + pad);
  const vis = bp.visuals;
  const theme = vis;
  applyStyle({ ...DEFAULT_STYLE, ...bp.style });
  setShadowTint(bp.shadowTint);

  const bonusTextures = await Promise.all(level.bonus.map((target) => target.artwork
    ? Assets.load<Texture>(bonusArtworkUrl(target.artwork))
    : null));
  const { tiles } = await renderWorld(app, level, bp, { r, clear, onProgress });
  world.addChild(tiles);

  // ---------- mascot, hidden behind the theme's occluder ----------
  const mp = level.primary.hitbox;
  const mascotLayer = new Container();
  world.addChild(mascotLayer);
  let mascot: Sprite | null = null;
  let destroyed = false;
  Assets.load<Texture>({ src: mascotUrl(level.primary), data: { resolution: 4 } }).then((tex) => {
    if (destroyed) return;
    mascot = new Sprite(tex);
    mascot.anchor.set(0.5);
    mascot.tint = bp.targetTint ?? 0xffffff;
    mascot.width = 84; mascot.scale.y = mascot.scale.x;
    mascot.position.set(mp.x, mp.y);
    mascotLayer.addChild(mascot);
  }).catch(() => {
    if (!destroyed) mascotLayer.addChild(new Graphics().circle(mp.x, mp.y, 24).fill(0xe63946));
  });
  const occ = new Graphics();
  theme.drawOccluder(occ, mp.x - 78, mp.y + 34);
  world.addChild(occ);
  if (bp.bakedOccluder) mascotLayer.setMask({ mask: occ, inverse: true });

  // ---------- bonus targets ----------
  const bonusLayer = new Container();
  world.addChild(bonusLayer);
  for (const [index, b] of level.bonus.entries()) {
    const c = new Container();
    c.position.set(b.hitbox.x, b.hitbox.y);
    const texture = bonusTextures[index];
    if (texture) {
      const sprite = new Sprite(texture);
      sprite.anchor.set(0.5);
      // Match the FIND artwork's palette and proportions using the source frame.
      const scale = (b.artWidth ?? b.hitbox.radius * 1.4) / texture.orig.width;
      sprite.scale.set(scale);
      sprite.tint = bp.targetTint ?? 0xffffff;
      const shadow = new Graphics().ellipse(1, sprite.height / 2 - 2, sprite.width * 0.33, 3.5)
        .fill({ color: 0x342a21, alpha: 0.2 });
      c.addChild(shadow);
      sprite.label = b.id;
      c.addChild(sprite);
      bonusLayer.addChild(c);
      continue;
    }
    const g = new Graphics();
    if (theme.absolute) g.position.set(-b.hitbox.x, -b.hitbox.y);
    theme.drawBonus(b.id, g, r, b.hitbox);
    c.addChild(g);
    const bx = theme.extra?.(b.id, r, b.hitbox);
    if (bx) { if (theme.absolute) bx.position.set(-b.hitbox.x, -b.hitbox.y); c.addChild(bx); }
    bonusLayer.addChild(c);
  }

  // ---------- non-interactive scene dressing ----------
  const decoyLayer = new Container();
  world.addChild(decoyLayer);
  for (const d of level.decoys) {
    const c = new Container();
    c.position.set(d.hitbox.x, d.hitbox.y);
    const g = new Graphics();
    if (theme.absolute) g.position.set(-d.hitbox.x, -d.hitbox.y);
    theme.drawDecoy(d.id, g, r, d.hitbox);
    c.addChild(g);
    const dx = theme.extra?.(d.id, r, d.hitbox);
    if (dx) { if (theme.absolute) dx.position.set(-d.hitbox.x, -d.hitbox.y); c.addChild(dx); }
    decoyLayer.addChild(c);
  }

  // ---------- effect layers ----------
  const fxLayer = new Container();
  world.addChild(fxLayer);
  const ambientTick = theme.ambient?.({ world, W, H, r, level, clear, fxLayer });

  const pop = (parent: Container, x: number, y: number, color: number, n: number, speed: number, gravity: number, dur: number, size = 10) => {
    for (let i = 0; i < n; i++) {
      const g = new Graphics().circle(0, 0, size * (0.5 + r())).fill(color);
      g.position.set(x, y); parent.addChild(g);
      const vx = (r() - 0.5) * speed, vy = -r() * speed - speed * 0.3;
      addFx(dur, (p) => { const t = p * dur; g.x = x + vx * t; g.y = y + vy * t + gravity * t * t; g.alpha = 1 - p; }, () => g.destroy());
    }
  };
  const markers = new Map<string, Graphics>();
  let shakeT = 0;
  let radarRing: Graphics | null = null;
  let radarT = 0;
  let radarDur = 0;
  let spotlight: Graphics | null = null;

  const onTick = (tk: { deltaMS: number }) => {
    const dt = tk.deltaMS / 1000;
    const now = performance.now() / 1000;
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i]; f.t += dt;
      const p = Math.min(1, f.t / f.dur);
      f.step(p);
      if (p >= 1) { f.done?.(); fx.splice(i, 1); }
    }
    ambientTick?.(dt, now);
    if (mascot) { mascot.y = mp.y + Math.sin(now * 2.2) * 2; mascot.scale.x = Math.abs(mascot.scale.y) * (1 + Math.sin(now * 9) * 0.03); }
    if (shakeT > 0) {
      shakeT -= dt;
      const k = 7 / viewport.scaled;
      world.position.set(shakeT > 0 ? (Math.random() - 0.5) * k : 0, shakeT > 0 ? (Math.random() - 0.5) * k : 0);
    }
    if (radarRing) {
      radarT += dt;
      const p = radarT / radarDur;
      radarRing.alpha = p > 0.8 ? Math.max(0, (1 - p) / 0.2) : 0.55 + 0.35 * Math.sin(radarT * 5);
      radarRing.scale.set(1 + 0.03 * Math.sin(radarT * 5));
      if (p >= 1) { radarRing.destroy(); radarRing = null; }
    }
    if (spotlight) spotlight.alpha = Math.min(1, spotlight.alpha + dt * 2);
  };
  app.ticker.add(onTick);

  return {
    destroy() { destroyed = true; app.ticker.remove(onTick); spotlight?.destroy(); },
    ripple(x, y) {
      const g = new Graphics(); fxLayer.addChild(g);
      const s = 1 / viewport.scaled;
      addFx(0.6, (p) => { g.clear().circle(x, y, (10 + p * 70) * s).stroke({ width: 5 * s, color: 0xef4444, alpha: 1 - p }).circle(x, y, (6 + p * 24) * s).fill({ color: 0xef4444, alpha: 0.35 * (1 - p) }); }, () => g.destroy());
    },
    shake() { shakeT = 0.22; },
    markBonus(id) {
      const b = level.bonus.find((t) => t.id === id) as Target | undefined; if (!b || markers.has(id)) return;
      const g = new Graphics(); fxLayer.addChild(g); markers.set(id, g);
      const { x, y, radius } = b.hitbox;
      g.circle(x, y, radius + 14).stroke({ width: 6, color: 0x22c55e });
      g.moveTo(x - 14, y - radius - 30).lineTo(x - 4, y - radius - 18).lineTo(x + 16, y - radius - 46).stroke({ width: 7, color: 0x22c55e });
      pop(fxLayer, x, y, 0xfde047, 14, 260, 500, 0.8, 6);
    },
    celebrate() {
      return new Promise<void>((resolve) => {
        const fit = Math.min(viewport.screenWidth / W, viewport.screenHeight / H);
        viewport.plugins.pause('drag'); viewport.plugins.pause('pinch'); viewport.plugins.pause('wheel'); viewport.plugins.pause('decelerate');
        viewport.animate({ time: 800, scale: Math.max(viewport.scaled, fit * 3.2), position: { x: mp.x, y: mp.y }, ease: 'easeInOutSine', removeOnInterrupt: true });
        setTimeout(() => {
          if (destroyed) { resolve(); return; }
          const sp = new Graphics(); sp.alpha = 0;
          const c = viewport.toScreen(mp.x, mp.y);
          sp.rect(0, 0, viewport.screenWidth, viewport.screenHeight).fill({ color: 0x000000, alpha: 0.65 }).circle(c.x, c.y, 130).cut();
          app.stage.addChild(sp); spotlight = sp;
          const burst = new Container(); fxLayer.addChild(burst);
          const s = 1 / viewport.scaled;
          addFx(1.4, (p) => {
            const g = (burst.children[0] as Graphics) ?? burst.addChild(new Graphics());
            g.clear();
            for (let i = 0; i < 3; i++) { const q = (p + i / 3) % 1; g.circle(mp.x, mp.y, (30 + q * 150) * s).stroke({ width: 5 * s, color: 0xffd23f, alpha: 1 - q }); }
            for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + p * 2; g.moveTo(mp.x + Math.cos(a) * 40 * s, mp.y + Math.sin(a) * 40 * s).lineTo(mp.x + Math.cos(a) * (60 + p * 60) * s, mp.y + Math.sin(a) * (60 + p * 60) * s).stroke({ width: 4 * s, color: 0xfff3a0, alpha: 1 - p }); }
          }, () => { burst.destroy(); });
          pop(fxLayer, mp.x, mp.y, 0xffd23f, 40, 500, 500, 1.6, 7 * s);
          setTimeout(() => {
            if (!destroyed) {
              sp.destroy();
              spotlight = null;
              viewport.plugins.resume('drag');
              viewport.plugins.resume('pinch');
              viewport.plugins.resume('wheel');
              viewport.plugins.resume('decelerate');
            }
            resolve();
          }, 1500);
        }, 850);
      });
    },
    radar(radius) {
      radarRing?.destroy();
      const ang = r() * Math.PI * 2, dist = Math.sqrt(Math.random()) * radius * 0.7;
      let cx = mp.x + Math.cos(ang) * dist, cy = mp.y + Math.sin(ang) * dist;
      cx = Math.min(Math.max(cx, radius * 0.3), W - radius * 0.3); cy = Math.min(Math.max(cy, radius * 0.3), H - radius * 0.3);
      const g = new Graphics();
      g.circle(cx, cy, radius).fill({ color: 0x22d3ee, alpha: 0.12 }).stroke({ width: 10, color: 0x22d3ee });
      g.circle(cx, cy, radius * 0.66).stroke({ width: 4, color: 0x22d3ee, alpha: 0.6 });
      g.circle(cx, cy, radius * 0.33).stroke({ width: 4, color: 0x22d3ee, alpha: 0.4 });
      g.pivot.set(cx, cy); g.position.set(cx, cy);
      fxLayer.addChild(g); radarRing = g; radarT = 0; radarDur = 7;
      return { x: cx, y: cy };
    },
  };
}
