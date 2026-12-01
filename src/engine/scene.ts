import { Application, Assets, Container, Graphics, Sprite, Texture } from 'pixi.js';
import type { Viewport } from 'pixi-viewport';
import type { LevelSchema, Target } from '../types/level';
import type { PaintCtx, Pt, Rect, SceneBlueprint } from '../levels/schema';
import { label, seeded, setShadowTint } from './common';
import { applyStyle, DEFAULT_STYLE } from './style';
import { CrowdDirector, type CharSpec } from './characters/director';
import { makeCharSprite, makeShadow } from './characters/live';
import { bakeTiles } from './bake';
import { clusters, densityPass, queue, ring, scatter, stories, walkers } from './crowd';
import { depth, unproject } from './iso';
import { drawFloorZones, drawWalkway, drawWalls, splinePoints } from './zones';

const MASCOT_URL = `${import.meta.env.BASE_URL}assets/mascots/mascot-a-winged-word.svg`;

interface Fx { t: number; dur: number; step: (p: number) => void; done?: () => void }
interface SceneItem { k: number; draw?: (g: Graphics) => void; char?: { spec: CharSpec; x: number; y: number } }

export interface GameScene {
  destroy: () => void;
  ripple: (x: number, y: number) => void;
  shake: () => void;
  triggerDecoy: (id: string) => void;
  markBonus: (id: string) => void;
  /** Spotlight zoom + fanfare visuals; resolves when finished. */
  celebrate: () => Promise<void>;
  /** Shows a sonar ring; radius in world px. Returns the ring centre. */
  radar: (radius: number) => { x: number; y: number };
}

const hex = (s: string | undefined, fallback = 0xffffff) => (s ? parseInt(s.replace('#', ''), 16) : fallback);
const insideRect = (u: number, v: number, r: Rect, pad = 0) => u > r.u0 - pad && u < r.u1 + pad && v > r.v0 - pad && v < r.v1 + pad;
const nextTick = () => new Promise<void>((res) => setTimeout(res, 0));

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

  // ---------- static pipeline ----------
  const tBuild = performance.now();
  const staticRoot = new Container();
  const backdrop = new Container(), ground = new Container(), overlay = new Container();
  const charTextures: Texture[] = [];
  const items: SceneItem[] = [], census: Pt[] = [], blocked: Rect[] = [], lates: (() => void)[] = [];
  const spline = bp.walkwaySpline ? splinePoints(bp.walkwaySpline) : null;
  const director = new CrowdDirector(bp.crowd, r);
  const ctx: PaintCtx = {
    W, H, r, backdrop, ground, overlay, director, census, blocked,
    free: (u, v) => !blocked.some((b) => insideRect(u, v, b, 30)),
    nearWalkway: (x, y, d) => !!spline && spline.some((q) => Math.hypot(q.x - x, q.y - y) < d),
    clear,
    prop: (k, draw) => { items.push({ k, draw }); },
    char: (x, y, spec, k) => { const q = unproject(x, y); items.push({ k: k ?? depth(q.u, q.v), char: { spec, x, y } }); census.push({ x, y }); },
    crowdChar: (x, y, want, k) => ctx.char(x, y, director.next(x, y, want), k),
    miniChar: (parent, x, y, scale, want) => { parent.addChild(makeCharSprite(director.next(x, y, { ...want, scale }), x, y)); },
    late: (fn) => { lates.push(fn); },
  };

  if (bp.legacy) {
    staticRoot.addChild(ground);
    bp.legacy.drawBase({ world: ground, W, H, r, level, clear });
  } else {
    const floorG = new Graphics();
    ground.addChild(floorG);
    bp.backdrop?.(ctx);
    drawFloorZones(floorG, bp.floorZones, bp.floorOrigin ?? 60, W, H, r);
    if (bp.walls) drawWalls(floorG, bp.walls);
    if (bp.walkwaySpline) drawWalkway(floorG, bp.walkwaySpline, r);
    bp.decor?.(ctx);
    for (const l of bp.landmarks) blocked.push({ u0: l.rect.u0 - 20, v0: l.rect.v0 - 20, u1: l.rect.u1 + 20, v1: l.rect.v1 + 20 });
    for (const l of bp.landmarks) l.paint(ctx);
    for (const p of bp.props) p(ctx);
    for (const rg of bp.rings) ring(ctx, rg);
    for (const q of bp.queues) queue(ctx, q);
    if (bp.walkwaySpline) walkers(ctx, bp.walkwaySpline);
    stories(ctx, bp.microStories, bp.microStoryCount);
    clusters(ctx, bp.clusters.count, bp.clusters.per);
    scatter(ctx, bp.strays);
    densityPass(ctx);
    bp.foreground?.(ctx);

    // y-sort and materialise: props draw into Graphics runs; every character is its OWN uniquely generated sprite
    items.sort((a, b) => a.k - b.k);
    const sorted = new Container();
    let run = new Graphics();
    sorted.addChild(run);
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.draw) it.draw(run);
      else if (it.char) {
        const { spec, x, y } = it.char;
        const cs = makeCharSprite(spec, x, y);
        charTextures.push(cs.texture);
        sorted.addChild(makeShadow(x, y, spec.scale), cs);
        run = new Graphics();
        sorted.addChild(run);
      }
      if (i % 60 === 0) { onProgress?.(i / items.length); await nextTick(); }
    }
    staticRoot.addChild(backdrop, ground, sorted, overlay);
    for (const fn of lates) fn();
  }
  if (import.meta.env.DEV) console.info(`[scene] assembled ${items.filter((i) => i.char).length} unique characters + ${items.filter((i) => i.draw).length} props in ${Math.round(performance.now() - tBuild)}ms`);

  // bake the whole static world into 12 mipmapped tiles, then free every per-character texture
  const tiles = bakeTiles(app, staticRoot, W, H);
  world.addChild(tiles);
  staticRoot.destroy({ children: true }); // keep shared textures (shadow) alive
  for (const t of charTextures) t.destroy(true); // free every unique character texture; only the baked tiles remain
  if (import.meta.env.DEV) console.info(`[scene] baked ${tiles.children.length} tiles in ${Math.round(performance.now() - tBuild)}ms total`);
  void label;

  // ---------- mascot, hidden behind the theme's occluder ----------
  const mp = level.primary.hitbox;
  const mascotLayer = new Container();
  world.addChild(mascotLayer);
  let mascot: Sprite | null = null;
  let destroyed = false;
  Assets.load<Texture>({ src: MASCOT_URL, data: { resolution: 4 } }).then((tex) => {
    if (destroyed) return;
    mascot = new Sprite(tex);
    mascot.anchor.set(0.5);
    mascot.width = 84; mascot.scale.y = mascot.scale.x;
    mascot.position.set(mp.x, mp.y);
    mascotLayer.addChild(mascot);
  }).catch(() => { mascotLayer.addChild(new Graphics().circle(mp.x, mp.y, 24).fill(0xff3b30)); });
  const occ = new Graphics();
  theme.drawOccluder(occ, mp.x - 78, mp.y + 34);
  world.addChild(occ);

  // ---------- bonus targets ----------
  const bonusLayer = new Container();
  world.addChild(bonusLayer);
  for (const b of level.bonus) {
    const c = new Container();
    c.position.set(b.hitbox.x, b.hitbox.y);
    const g = new Graphics();
    if (theme.absolute) g.position.set(-b.hitbox.x, -b.hitbox.y);
    theme.drawBonus(b.id, g, r, b.hitbox);
    c.addChild(g);
    const bx = theme.extra?.(b.id, r, b.hitbox);
    if (bx) { if (theme.absolute) bx.position.set(-b.hitbox.x, -b.hitbox.y); c.addChild(bx); }
    bonusLayer.addChild(c);
  }

  // ---------- decoys ----------
  const decoyLayer = new Container();
  world.addChild(decoyLayer);
  const decoyNodes = new Map<string, Container>();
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
    decoyNodes.set(d.id, c);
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
  const floatText = (text: string, x: number, y: number, color: number, size = 34) => {
    const t = label(text, x, y, size, color, fxLayer);
    addFx(1.1, (p) => { t.y = y - p * 50; t.alpha = 1 - p * p; }, () => t.destroy());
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
    triggerDecoy(id) {
      const d = level.decoys.find((q) => q.id === id), c = decoyNodes.get(id); if (!d || !c) return;
      const { x, y, radius } = d.hitbox;
      const color = hex(d.fxColor);
      switch (d.animation) {
        case 'burst':
          pop(fxLayer, x, y - radius * 0.4, color, 40, 520, 700, 1.3, 16);
          addFx(0.5, (p) => c.scale.set(1 + Math.sin(p * Math.PI * 6) * 0.06));
          if (d.fxText) floatText(d.fxText, x, y - radius - 30, 0xdc2626);
          break;
        case 'shake':
          addFx(0.6, (p) => { c.x = x + Math.sin(p * 50) * 6 * (1 - p); });
          pop(fxLayer, x, y + radius * 0.5, color, 12, 240, 420, 0.7, 6);
          floatText(d.fxText ?? '!!!', x, y - radius - 30, 0xdc2626);
          break;
        case 'spray':
          for (let i = 0; i < 14; i++) {
            const g = new Graphics().rect(-14, -18, 28, 36).fill(color).stroke({ width: 2, color: 0x6b7280 }); fxLayer.addChild(g);
            const vx = (r() - 0.2) * 520, vy = -200 - r() * 260, rot = (r() - 0.5) * 10, delay = i * 0.04;
            addFx(1.4 + delay, (p) => { const t = Math.max(0, p * (1.4 + delay) - delay); g.position.set(x + vx * t, y - 30 + vy * t + 600 * t * t); g.rotation = rot * t; g.alpha = 1 - p * 0.5; }, () => g.destroy());
          }
          addFx(0.6, (p) => c.scale.set(1 + Math.sin(p * Math.PI * 10) * 0.05));
          if (d.fxText) floatText(d.fxText, x, y - radius - 30, 0xdc2626);
          break;
        case 'fly-away':
          addFx(1.6, (p) => { c.x = x + p * 900; c.y = y - p * 520 - Math.sin(p * 20) * 14; c.alpha = 1 - p * p; });
          addFx(4, (p) => { if (p >= 1) { c.position.set(x, y); c.alpha = 1; } });
          break;
        case 'flash': {
          const w = radius * 2.1, h = radius * 1.35;
          const g = new Graphics().roundRect(x - w / 2, y - h / 2, w, h, 10).fill(color).stroke({ width: 5, color: 0x111827 });
          fxLayer.addChild(g);
          const t = label(d.fxText ?? '!', x, y, Math.max(16, radius * 0.17), 0xffffff, fxLayer);
          t.style.wordWrap = true; t.style.wordWrapWidth = w * 0.85; t.style.align = 'center';
          addFx(2.4, (p) => { const a = p > 0.85 ? (1 - p) / 0.15 : 1; g.alpha = a; t.alpha = a; }, () => { g.destroy(); t.destroy(); });
          break;
        }
      }
    },
    celebrate() {
      return new Promise<void>((resolve) => {
        const fit = Math.min(viewport.screenWidth / W, viewport.screenHeight / H);
        viewport.plugins.pause('drag'); viewport.plugins.pause('pinch'); viewport.plugins.pause('wheel'); viewport.plugins.pause('decelerate');
        viewport.animate({ time: 800, scale: Math.max(viewport.scaled, fit * 3.2), position: { x: mp.x, y: mp.y }, ease: 'easeInOutSine' });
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
          setTimeout(() => { sp.destroy(); spotlight = null; resolve(); }, 1500);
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
