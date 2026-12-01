import type { PaintCtx, QueueSpec, RingSpec, StoryTemplate, WalkwaySpec } from '../levels/schema';
import type { CharMode, PoseKind } from './characters/director';
import { bezierAt } from './zones';
import { P, depth, unproject } from './iso';
import { style } from './style';

const onScreen = (x: number, y: number, W: number, H: number, m = 20) => x > -m && x < W + m && y > -m && y < H + m;

/** Uniformly scatter characters over the screen, rejecting blocked floor and spots near the walkway. */
export function scatter(ctx: PaintCtx, count: number, wall = 120, want?: { poses?: PoseKind[]; modes?: CharMode[] }) {
  const { r, W, H } = ctx;
  let placed = 0, guard = 0;
  while (placed < count && guard++ < count * 80) {
    const x = 40 + r() * (W - 80), y = 330 + r() * (H - 330 + 40);
    const { u, v } = unproject(x, y);
    if (u < wall || v < wall || !ctx.free(u, v) || ctx.nearWalkway(x, y, style.perspective.walkwayClear) || !ctx.clear(x, y - 50, 60)) continue;
    ctx.crowdChar(x, y, want);
    placed++;
  }
}

/** Tight clusters of overlapping people (spacing ~30% tighter than a loose scatter). */
export function clusters(ctx: PaintCtx, count: number, per: number, wall = 160) {
  const { r, W, H } = ctx;
  let made = 0, guard = 0;
  while (made < count && guard++ < count * 60) {
    const cx = 120 + r() * (W - 240), cy = 380 + r() * (H - 380), { u, v } = unproject(cx, cy);
    if (u < wall || v < wall || !ctx.free(u, v) || ctx.nearWalkway(cx, cy, style.perspective.walkwayClear)) continue;
    const n = per - 2 + Math.floor(r() * 5);
    for (let i = 0; i < n; i++) {
      const x = cx + (r() - 0.5) * 210, y = cy + (r() - 0.5) * 120, q = unproject(x, y);
      if (!onScreen(x, y, W, H) || q.u < wall - 60 || q.v < wall - 60 || !ctx.free(q.u, q.v) || ctx.nearWalkway(x, y, style.perspective.walkwayClear) || !ctx.clear(x, y - 50, 55)) continue;
      ctx.crowdChar(x, y);
    }
    made++;
  }
}

export function queue(ctx: PaintCtx, q: QueueSpec) {
  for (let i = 0; i < q.n; i++) { const u = q.u + q.du * i + (i % 2) * 12, v = q.v + q.dv * i, f = P(u, v); ctx.crowdChar(f.x, f.y, { poses: q.poses ?? ['stand', 'phone'] }); }
}

export function ring(ctx: PaintCtx, rg: RingSpec) {
  const { r, W, H } = ctx;
  for (let placed = 0, guard = 0; placed < rg.count && guard++ < 9000;) {
    const a = r() * Math.PI * 2, rad = rg.rmin + r() * (rg.rmax - rg.rmin), u = rg.centre.u + Math.cos(a) * rad, v = rg.centre.v + Math.sin(a) * rad * 0.9;
    if (u < 120 || v < 120 || !ctx.free(u, v)) continue;
    const f = P(u, v);
    if (!onScreen(f.x, f.y, W, H, 10) || !ctx.clear(f.x, f.y - 50, 55)) continue;
    ctx.crowdChar(f.x, f.y, { poses: rg.poses ?? ['gesture', 'gesture', 'stand'], modes: ['F', 'P'] });
    placed++;
  }
}

/** A tiny 2-4 person scene whose members overlap (offsets in floor units). */
export function story(ctx: PaintCtx, t: StoryTemplate, u: number, v: number) {
  for (const m of t.members) { const f = P(u + m.du, v + m.dv); ctx.crowdChar(f.x, f.y, { poses: [m.pose], modes: m.modes, archetype: m.archetype }); }
  if (t.prop) { const f = P(u, v); ctx.prop(depth(u, v) - 0.5, (g) => t.prop!(g, f.x, f.y)); }
}

export function stories(ctx: PaintCtx, templates: StoryTemplate[], count: number) {
  if (!templates.length) return;
  const { r, W, H } = ctx;
  for (let placed = 0, guard = 0; placed < count && guard++ < count * 25;) {
    const x = 120 + r() * (W - 240), y = 420 + r() * (H - 520), q = unproject(x, y);
    if (q.u < 180 || q.v < 180 || !ctx.free(q.u, q.v) || ctx.nearWalkway(x, y, 80) || !ctx.clear(x, y - 50, 120)) continue;
    story(ctx, templates[placed % templates.length], q.u, q.v);
    placed++;
  }
}

/** Directional walkers along the walkway: half walk away (back view), half toward the viewer. */
export function walkers(ctx: PaintCtx, spec: WalkwaySpec) {
  const { r, W, H } = ctx;
  for (let i = 0; i < spec.walkers; i++) {
    const t = 0.03 + (i / spec.walkers) * 0.94 + (r() - 0.5) * 0.01, p = bezierAt(spec.points, t), p2 = bezierAt(spec.points, Math.min(1, t + 0.01));
    const dx = p2.x - p.x, dy = p2.y - p.y, l = Math.hypot(dx, dy) || 1, off = (r() - 0.5) * 36;
    const x = p.x + (-dy / l) * off, y = p.y + (dx / l) * off, q = unproject(x, y);
    if (!onScreen(x, y, W, H, 10) || !ctx.clear(x, y - 50, 45) || !ctx.free(q.u, q.v)) continue;
    const away = i % 2 === 0;
    ctx.crowdChar(x, y, { poses: [away ? 'walkAway' : 'walk'], modes: away ? ['B'] : ['F', 'P'] });
  }
}

/** 256x256 density guarantee: any sparse sector gets a local micro-cluster so no patch of floor looks empty. */
export function densityPass(ctx: PaintCtx, wall = 180) {
  const { r, H } = ctx, sec = style.density.sector;
  for (let sy = 340; sy < H; sy += sec) for (let sx = 0; sx < ctx.W; sx += sec) {
    const cx = sx + sec / 2, cy = sy + sec / 2, q = unproject(cx, cy);
    if (q.u < wall || q.v < wall || !ctx.free(q.u, q.v) || ctx.nearWalkway(cx, cy, 40)) continue;
    const have = ctx.census.filter((p) => p.x >= sx && p.x < sx + sec && p.y >= sy && p.y < sy + sec).length;
    if (have >= style.density.minPerSector) continue;
    let need = style.density.minPerSector - have + 2;
    for (let guard = 0; need > 0 && guard < need * 50; guard++) {
      const x = sx + 14 + r() * (sec - 28), y = sy + 14 + r() * (sec - 28), w = unproject(x, y);
      if (!ctx.free(w.u, w.v) || !ctx.clear(x, y - 50, 45) || ctx.nearWalkway(x, y, 30)) continue;
      ctx.crowdChar(x, y, { poses: ['stand', 'gesture', 'phone', 'carry'] });
      need--;
    }
  }
}

/**
 * Hard gate (run after densityPass): any walkable sector still under the minimum - side rooms, counters, corners -
 * receives a biome micro-story cluster, then single characters, with relaxed margins. Returns sectors that could not be filled.
 */
export function densityGate(ctx: PaintCtx, templates: StoryTemplate[] = [], wall = 30): number {
  const { r, H } = ctx, sec = style.density.sector;
  let short = 0;
  for (let sy = 340; sy < H; sy += sec) for (let sx = 0; sx < ctx.W; sx += sec) {
    const cx = sx + sec / 2, cy = sy + sec / 2, q = unproject(cx, cy);
    if (q.u < wall || q.v < wall || !ctx.free(q.u, q.v)) continue;
    const count = () => ctx.census.filter((p) => p.x >= sx && p.x < sx + sec && p.y >= sy && p.y < sy + sec).length;
    for (let guard = 0; count() < style.density.minPerSector && guard < 60; guard++) {
      const x = sx + 14 + r() * (sec - 28), y = sy + 14 + r() * (sec - 28), w = unproject(x, y);
      if (!ctx.free(w.u, w.v) || !ctx.clear(x, y - 50, 40)) continue;
      if (templates.length && guard % 3 === 0) story(ctx, templates[Math.floor(r() * templates.length)], w.u, w.v);
      else ctx.crowdChar(x, y, { poses: ['stand', 'gesture', 'phone', 'carry', 'lean'] });
    }
    if (count() < style.density.minPerSector) short++;
  }
  if (import.meta.env.DEV && short) console.warn(`[density] ${short} sectors below minimum`);
  return short;
}
