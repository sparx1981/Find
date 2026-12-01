import { Container, Graphics, Texture, type Application } from 'pixi.js';
import type { LevelSchema } from '../types/level';
import type { PaintCtx, Pt, Rect, SceneBlueprint } from '../levels/schema';
import type { Rnd } from './common';
import { setShadowTint } from './common';
import { applyStyle, DEFAULT_STYLE } from './style';
import { CrowdDirector } from './characters/director';
import { makeCharSprite, makeShadow } from './characters/live';
import { bakeTiles } from './bake';
import { clusters, densityGate, densityPass, queue, ring, scatter, stories, walkers } from './crowd';
import { injectCamouflage } from './camouflage';
import { depth, unproject } from './iso';
import { drawFloorZones, drawOpenZones, drawWalkway, drawWalls, splinePoints } from './zones';
import type { CharSpec } from './characters/director';

interface SceneItem { k: number; draw?: (g: Graphics) => void; char?: { spec: CharSpec; x: number; y: number } }
const insideRect = (u: number, v: number, r: Rect, pad = 0) => u > r.u0 - pad && u < r.u1 + pad && v > r.v0 - pad && v < r.v1 + pad;
const nextTick = () => new Promise<void>((res) => setTimeout(res, 0));

/**
 * World renderer: assembles a blueprint into the static world and enforces the permanent art invariants.
 *  1. Zero-clone: every character is a unique seed (CrowdDirector) baked into 4x3 mipmapped 1024 tiles.
 *  2. Density gate: every walkable 256x256 sector holds >= style.density.minPerSector characters (densityPass + densityGate).
 *  3. No blank surface > 40px: all large primitives go through inkLineTo/inkPath and isoBox adds 1.25px interior detail.
 *  4. Camouflage: 35-45 white/red/yellow wing-silhouette echoes injected automatically (bp.camouflageCount, 0 = level supplies its own).
 *  5. HUD pan margin is enforced by GameCanvas from style.panMargin (>= 220 top/left).
 */
export async function renderWorld(app: Application, level: LevelSchema, bp: SceneBlueprint, o: { r: Rnd; clear: PaintCtx['clear']; onProgress?: (p: number) => void }): Promise<{ tiles: Container }> {
  const { r, clear, onProgress } = o;
  const W = level.world.width, H = level.world.height;
  applyStyle({ ...DEFAULT_STYLE, ...bp.style });
  setShadowTint(bp.shadowTint);
  const tBuild = performance.now();
  const staticRoot = new Container();
  const backdrop = new Container(), ground = new Container(), overlay = new Container();
  const charTextures: Texture[] = [];
  const items: SceneItem[] = [], census: Pt[] = [], blocked: Rect[] = [], lates: (() => void)[] = [];
  const spline = bp.walkwaySpline ? splinePoints(bp.walkwaySpline) : null;
  const mode = bp.environmentMode ?? 'walled';
  const director = new CrowdDirector(bp.crowd, r);
  const ctx: PaintCtx = {
    W, H, r, backdrop, ground, overlay, director, census, blocked,
    free: (u, v, padding = 30) => !blocked.some((b) => insideRect(u, v, b, padding)),
    nearWalkway: (x, y, d) => !!spline && spline.some((q) => Math.hypot(q.x - x, q.y - y) < d),
    clear,
    prop: (k, draw) => { items.push({ k, draw }); },
    char: (x, y, spec, k) => { if (mode === 'floating') spec = { ...spec, noShadow: true }; const q = unproject(x, y); items.push({ k: k ?? depth(q.u, q.v), char: { spec, x, y } }); census.push({ x, y }); },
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
    if (mode === 'open') drawOpenZones(floorG, bp.floorZones, W, H, r);
    if (mode === 'walled') {
      drawFloorZones(floorG, bp.floorZones, bp.floorOrigin ?? 60, W, H, r);
      if (bp.walls) drawWalls(floorG, bp.walls);
    }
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
    densityPass(ctx, bp.densityWall ?? 180);
    injectCamouflage(ctx, bp.camouflageCount ?? 40);
    densityGate(ctx, bp.microStories, mode, bp.densityWall ?? 30);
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
        if (!spec.noShadow) sorted.addChild(makeShadow(x, y, spec.scale)); sorted.addChild(cs);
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
  staticRoot.destroy({ children: true }); // keep shared textures (shadow) alive
  for (const t of charTextures) t.destroy(true); // free every unique character texture; only the baked tiles remain
  if (import.meta.env.DEV) console.info(`[scene] baked ${tiles.children.length} tiles in ${Math.round(performance.now() - tBuild)}ms total`);
  return { tiles };
}
