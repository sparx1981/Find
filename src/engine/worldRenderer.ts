import { Container, Graphics, type Application } from 'pixi.js';
import type { LevelSchema } from '../types/level';
import type { PaintCtx, Pt, SceneBlueprint } from '../levels/schema';
import type { Rnd } from './common';
import { setShadowTint } from './common';
import { applyStyle, DEFAULT_STYLE } from './style';
import { CrowdDirector } from './characters/director';
import { createSpriteBake, loadCharacterLibrary } from './characters/spriteLibrary';
import { makeShadow } from './characters/live';
import { bakeTiles } from './bake';
import { clusters, densityGate, queue, ring, scatter, stories, walkers } from './crowd';
import { createCrowdSpacing } from './crowdSpacing';
import { paintActivityAreas, paintSearchDetails } from '../levels/activity-areas';
import { injectCamouflage } from './camouflage';
import { P, depth, unproject } from './iso';
import { createSightlines } from './sightlines';
import { drawFloorZones, drawOpenZones, drawWalkway, drawWalls, splinePoints } from './zones';
import { asFootprint, createWalkability, rectangleFootprint, silhouetteSections, structureSections } from './spatial';
import { maskedPanel } from './planes';
import type { CharSpec } from './characters/director';
import { loadPropArt, releasePropArt } from '../levels/prop-art';

interface SceneItem { k: number; mount?: (parent: Container) => void; draw?: (g: Graphics) => void; char?: { spec: CharSpec; x: number; y: number; floor?: true } }
const SIDESTEPS = [40, 70, 100].flatMap(n => [[0, -n], [0, n], [n, 0], [-n, 0]] as const);
const nextTick = () => new Promise<void>((res) => setTimeout(res, 0));

/**
 * World renderer: assembles a blueprint into the static world and enforces the permanent art invariants.
 *  1. Seeded sprite variants are baked into 4x3 mipmapped 1024 tiles.
 *  2. Density gate: fill walkable 256x256 sectors toward their target without overriding crowd spacing.
 *  3. No blank surface > 40px: all large primitives go through inkLineTo/inkPath and isoBox adds 1.25px interior detail.
 *  4. Add camouflage echoes and floor props before allocating space to passers-by.
 *  5. HUD pan margin is enforced by GameCanvas from style.panMargin (>= 220 top/left).
 */
export async function renderWorld(app: Application, level: LevelSchema, bp: SceneBlueprint, o: { r: Rnd; clear: PaintCtx['clear']; onProgress?: (p: number) => void; canonicalCover: Pt; searchSites: readonly Pt[] }): Promise<{ tiles: Container }> {
  const { r, clear, onProgress, canonicalCover, searchSites } = o;
  const [library] = await Promise.all([loadCharacterLibrary(bp.biome), loadPropArt()]);
  const W = level.world.width, H = level.world.height;
  applyStyle({ ...DEFAULT_STYLE, ...bp.style });
  setShadowTint(bp.shadowTint);
  const tBuild = performance.now();
  const staticRoot = new Container();
  const backdrop = new Container(), ground = new Container(), overlay = new Container();
  const spriteBake = createSpriteBake(library, bp.biome);
  const sharedGraphics: Graphics[] = [];
  const items: SceneItem[] = [], census: Pt[] = [], lates: (() => void)[] = [];
  const floor = createWalkability(bp.walkablePolygon);
  const reservations = createWalkability(bp.walkablePolygon);
  const spacing = createCrowdSpacing(bp.crowdConfig.spacingScale);
  const sightlines = createSightlines();
  const spline = bp.walkwaySpline ? splinePoints(bp.walkwaySpline) : null;
  const mode = bp.environmentMode ?? 'walled';
  const director = new CrowdDirector(bp.crowdConfig, r);
  const crowdIntensity = bp.crowdIntensity ?? (mode === 'open' ? 0.72 : 0.52);
  const maxCharacters = bp.crowdConfig.maxCharacters ?? (mode === 'open' ? 565 : 410);
  let windowCharacters = 0;
  const hasCrowdSpace = () => census.length + windowCharacters < maxCharacters;
  const ctx: PaintCtx = {
    W, H, r, backdrop, ground, overlay, director, census,
    canPlaceCrowd: (x, y) => hasCrowdSpace() && spacing.allows(x, y),
    isWalkable: (u, v, pad) => {
      const feet = P(u, v);
      return floor.isWalkable(u, v, pad) && reservations.isWalkable(u, v, pad) && !sightlines.blocks(feet.x, feet.y);
    },
    keepInView: sightlines.keep,
    obstacle: floor.register,
    reserveCrowdSpace: reservations.register,
    nearWalkway: (x, y, d) => !!spline && spline.some((q) => Math.hypot(q.x - x, q.y - y) < d),
    clear,
    prop: (k, draw) => { items.push({ k, draw }); },
    mounted: (k, mount) => { items.push({ k, mount }); },
    floorProp: (shape, draw) => {
      const polygon = asFootprint(shape);
      if (!floor.canPlace(polygon) || !reservations.canPlace(polygon)) return false;
      ctx.fixture(polygon, draw);
      return true;
    },
    structure: (rect, axis, draw) => {
      ctx.obstacle(rectangleFootprint(rect));
      for (const section of structureSections(rect, axis)) {
        ctx.prop(section.depth, (g) => draw(g, section));
      }
    },
    fixture: (shape, draw) => {
      const footprint = asFootprint(shape);
      floor.register(footprint);
      const sections = [...silhouetteSections(footprint)];
      if (sections.every(section => Math.abs(section.depth - sections[0].depth) < 1e-6)) {
        ctx.prop(sections[0].depth, draw);
        return;
      }
      const artwork = new Graphics();
      draw(artwork);
      sharedGraphics.push(artwork);
      const bounds = artwork.getLocalBounds();
      sections.forEach(({ from, to, depth: k }, index) => {
        const left = index === 0 ? Math.min(from, bounds.minX) - 1 : from;
        const right = index === sections.length - 1 ? Math.max(to, bounds.maxX) + 1 : to;
        items.push({ k, mount: (parent) => {
          const slice = [{ x: left, y: 0 }, { x: right, y: 0 }, { x: right, y: H }, { x: left, y: H }];
          maskedPanel(parent, slice).addChild(new Graphics(artwork.context));
        } });
      });
    },
    supportedChar: (x, y, spec, k) => {
      if (!hasCrowdSpace()) return;
      // A standing, floor-level actor authored across a sign steps to the nearest clear spot.
      if (!spec.supported && !spec.noShadow && sightlines.blocks(x, y)) {
        const from = unproject(x, y);
        for (const [du, dv] of SIDESTEPS) {
          const u = from.u + du, v = from.v + dv, to = P(u, v);
          if (!floor.isWalkable(u, v) || sightlines.blocks(to.x, to.y)) continue;
          ({ x, y } = to);
          k += du + dv;
          break;
        }
      }
      if (mode === 'floating') spec = { ...spec, noShadow: true };
      items.push({ k, char: { spec, x, y } });
      census.push({ x, y });
    },
    char: (x, y, spec, k) => {
      if (!hasCrowdSpace()) return;
      const q = unproject(x, y);
      if (!floor.isWalkable(q.u, q.v) || sightlines.blocks(x, y) || !spacing.allows(x, y, spec.flip !== undefined)) return;
      if (mode === 'floating') spec = { ...spec, noShadow: true };
      items.push({ k: k ?? depth(q.u, q.v), char: { spec, x, y, floor: true } });
      census.push({ x, y });
      spacing.add(x, y);
    },
    crowdChar: (x, y, want, k) => {
      if (hasCrowdSpace() && spacing.allows(x, y, want?.flip !== undefined)) ctx.char(x, y, director.next(x, y, want), k);
    },
    windowVignette: (parent, polygon, paint) => {
      const contents = maskedPanel(parent, polygon);
      paint(contents, (x, y, scale, want) => {
        if (!hasCrowdSpace()) return;
        const spec = director.next(x, y, { ...want, scale: Math.min(scale, 0.32) });
        contents.addChild(spriteBake.make({ ...spec, noShadow: true }, x, y));
        windowCharacters++;
      });
    },
    late: (fn) => { lates.push(fn); },
  };

  function pruneObstructedActors() {
    for (let i = items.length - 1; i >= 0; i--) {
      const actor = items[i].char;
      if (!actor?.floor) continue;
      const { u, v } = unproject(actor.x, actor.y);
      if (!floor.isWalkable(u, v) || sightlines.blocks(actor.x, actor.y)) items.splice(i, 1);
    }
    census.length = 0;
    spacing.clear();
    for (const { char } of items) if (char) {
      census.push({ x: char.x, y: char.y });
      if (char.floor) spacing.add(char.x, char.y);
    }
  }

  staticRoot.addChild(backdrop, ground);
  try {
    if (bp.legacy) {
      bp.legacy.drawBase({
        world: ground, overlay, W, H, r, level, clear, isWalkable: ctx.isWalkable, fixture: ctx.fixture, floorProp: ctx.floorProp,
        crowdChar: (x, y, scale) => ctx.crowdChar(x, y, { scale }),
      });
    } else {
      const floorG = new Graphics();
      ground.addChild(floorG);
      await bp.backdrop?.(ctx);
      if (mode === 'open') drawOpenZones(floorG, bp.floorZones, W, H, r);
      if (mode === 'walled') {
        drawFloorZones(floorG, bp.floorZones, bp.floorOrigin ?? 60, W, H, r);
        if (bp.walls) {
          drawWalls(floorG, bp.walls);
          for (const wall of bp.walls) for (const pillar of wall.pillars ?? []) {
            const { pos, w, d } = pillar, at = wall.at;
            floor.register(rectangleFootprint(wall.plane === 'A'
              ? { u0: pos, v0: at, u1: pos + w, v1: at + d }
              : { u0: at, v0: pos, u1: at + d, v1: pos + w }));
          }
        }
      }
      if (bp.walkwaySpline) drawWalkway(floorG, bp.walkwaySpline, r);
      bp.decor?.(ctx);
      if (bp.bakedOccluder) {
        const occluder = bp.bakedOccluder;
        const target = canonicalCover;
        if (occluder.paintShadow) ctx.prop(occluder.depth - 1, occluder.paintShadow);
        ctx.fixture(occluder.footprint, g => bp.visuals.drawOccluder(g, target.x - 78, target.y + 34));
      }
      for (const l of bp.landmarks) ctx.obstacle(l.footprint);
      for (const l of bp.landmarks) l.paint(ctx);
      for (const p of bp.props) p(ctx);
      if (bp.activityAreas?.length) {
        const dressing = paintActivityAreas(ctx, bp.activityAreas, bp);
        paintSearchDetails(ctx, bp.activityAreas, searchSites);
        if (import.meta.env.DEV) console.info('[activities]', JSON.stringify(dressing));
      }
      injectCamouflage(ctx, bp.camouflageCount ?? 40);
      pruneObstructedActors();
      for (const rg of bp.rings) ring(ctx, { ...rg, count: Math.round(rg.count * crowdIntensity) });
      for (const q of bp.queues) queue(ctx, { ...q, n: Math.round(q.n * crowdIntensity) });
      if (bp.walkwaySpline) walkers(ctx, { ...bp.walkwaySpline, walkers: Math.round(bp.walkwaySpline.walkers * crowdIntensity) });
      stories(ctx, bp.microStories, Math.round(bp.microStoryCount * crowdIntensity));
      clusters(ctx, Math.round(bp.clusters.count * crowdIntensity), bp.clusters.per);
      const sectorTarget = bp.crowdConfig.minPerSector ?? (mode === 'open' ? 4 : 3);
      if (sectorTarget > 0) densityGate(ctx, bp.microStories, mode, bp.densityWall ?? 30, sectorTarget);
      scatter(ctx, Math.min(Math.round(bp.strays * crowdIntensity), Math.max(0, maxCharacters - census.length - windowCharacters)));
      bp.foreground?.(ctx);

    }
    pruneObstructedActors();

    // Reserve one standalone joke per populated area. Preserve authored expressions and staging.
    const gagSlots = new Map<number, { item: SceneItem; distance: number }>();
    const availableGags = spriteBake.remainingGags;
    if (availableGags) {
      for (const item of items) {
        if (!item.char?.floor) continue;
        const { spec, x, y } = item.char;
        if (spec.supported || spec.archetype === 'child' || spec.scale < 0.8 || spec.submerge || spec.rot
          || spec.flip !== undefined || spec.expression || spec.gaze || !clear(x, y - 55, 130)) continue;
        const col = Math.floor(x / (W / 3)), row = Math.floor(y / (H / 2));
        if (col < 0 || col > 2 || row < 0 || row > 1) continue;
        const key = row * 3 + col;
        const distance = Math.hypot(x - (col + 0.5) * W / 3, y - (row + 0.5) * H / 2);
        const current = gagSlots.get(key);
        if (!current || distance < current.distance) gagSlots.set(key, { item, distance });
      }
    }
    const backgroundGags = new Set([...gagSlots.values()].slice(0, availableGags).map(slot => slot.item));

    // Interleave depth-sorted shared character textures with prop geometry.
    items.sort((a, b) => a.k - b.k);
    const sorted = staticRoot.addChild(new Container());
    let run = new Graphics();
    sorted.addChild(run);
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.draw) it.draw(run);
      else if (it.mount) {
        it.mount(sorted);
        run = sorted.addChild(new Graphics());
      } else if (it.char) {
        const { spec, x, y } = it.char;
        if (!spec.noShadow) sorted.addChild(makeShadow(x, y, spec.scale));
        sorted.addChild(spriteBake.make(spec, x, y, backgroundGags.has(it)));
        run = new Graphics();
        sorted.addChild(run);
      }
      if (i % 60 === 0) { onProgress?.(i / items.length); await nextTick(); }
    }
    staticRoot.addChild(overlay);
    for (const fn of lates) fn();
    if (import.meta.env.DEV) {
      console.info(`[scene] ${census.length + windowCharacters} characters using ${spriteBake.size} temporary variants`, JSON.stringify(spriteBake.counts));
      console.info('[scene] sprite sampling', JSON.stringify(spriteBake.sampling));
      if (availableGags) console.info(`[scene] ${availableGags - spriteBake.remainingGags} distinct background gags`);
    }

    const tiles = bakeTiles(app, staticRoot, W, H);
    if (import.meta.env.DEV) console.info(`[scene] baked ${tiles.children.length} tiles in ${Math.round(performance.now() - tBuild)}ms total`);
    return { tiles };
  } finally {
    staticRoot.destroy({ children: true });
    if (!overlay.destroyed) overlay.destroy({ children: true });
    for (const art of sharedGraphics) art.destroy({ context: true });
    spriteBake.dispose();
    releasePropArt();
  }
}
