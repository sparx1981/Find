import type { EnvironmentMode, PaintCtx, QueueSpec, RingSpec, StoryTemplate, WalkwaySpec } from '../levels/schema';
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
    if (u < wall || v < wall || !ctx.isWalkable(u, v) || ctx.nearWalkway(x, y, style.perspective.walkwayClear) || !ctx.clear(x, y - 50, 60)) continue;
    ctx.crowdChar(x, y, want);
    placed++;
  }
}

/** Loose groups of at most four passers-by. The scene spacing limit also covers adjacent groups. */
export function clusters(ctx: PaintCtx, count: number, per: number, wall = 160) {
  const { r, W, H } = ctx;
  let made = 0, guard = 0;
  while (made < count && guard++ < count * 60) {
    const cx = 120 + r() * (W - 240), cy = 380 + r() * (H - 380), { u, v } = unproject(cx, cy);
    if (u < wall || v < wall || !ctx.isWalkable(u, v) || ctx.nearWalkway(cx, cy, style.perspective.walkwayClear)) continue;
    const n = Math.min(4, Math.max(2, per - 2 + Math.floor(r() * 5)));
    for (let i = 0; i < n; i++) {
      const x = cx + (r() - 0.5) * 255, y = cy + (r() - 0.5) * 166, q = unproject(x, y);
      if (!onScreen(x, y, W, H) || q.u < wall - 60 || q.v < wall - 60 || !ctx.isWalkable(q.u, q.v) || ctx.nearWalkway(x, y, style.perspective.walkwayClear) || !ctx.clear(x, y - 50, 55)) continue;
      ctx.crowdChar(x, y);
    }
    made++;
  }
}

export function queue(ctx: PaintCtx, q: QueueSpec) {
  for (let i = 0; i < q.n; i++) {
    const u = q.u + q.du * i + (i % 2) * 12, v = q.v + q.dv * i, f = P(u, v);
    if (!ctx.isWalkable(u, v) || !ctx.clear(f.x, f.y - 45, 30)) continue;
    ctx.crowdChar(f.x, f.y, { poses: q.poses ?? ['stand', 'phone'] });
  }
}

export function ring(ctx: PaintCtx, rg: RingSpec) {
  const { r, W, H } = ctx;
  for (let placed = 0, guard = 0; placed < rg.count && guard++ < 9000;) {
    const a = r() * Math.PI * 2, rad = rg.rmin + r() * (rg.rmax - rg.rmin), u = rg.centre.u + Math.cos(a) * rad, v = rg.centre.v + Math.sin(a) * rad * 0.9;
    if (u < 120 || v < 120 || !ctx.isWalkable(u, v)) continue;
    const f = P(u, v);
    if (!onScreen(f.x, f.y, W, H, 10) || !ctx.clear(f.x, f.y - 50, 55)) continue;
    ctx.crowdChar(f.x, f.y, { poses: rg.poses ?? ['gesture', 'gesture', 'stand'], modes: ['F', 'P'] });
    placed++;
  }
}

/** A tiny 2-4 person scene whose members overlap (offsets in floor units). */
export function story(ctx: PaintCtx, t: StoryTemplate, u: number, v: number) {
  for (const m of t.members) { const f = P(u + m.du, v + m.dv); ctx.crowdChar(f.x, f.y, { poses: [m.pose], modes: m.modes, archetype: m.archetype, expression: m.expression, gaze: m.gaze, flip: m.flip }); }
  if (t.prop) { const f = P(u, v); ctx.prop(depth(u, v) - 0.5, (g) => t.prop!(g, f.x, f.y)); }
}

export function stories(ctx: PaintCtx, templates: StoryTemplate[], count: number) {
  if (!templates.length) return;
  const { r, W, H } = ctx;
  for (let placed = 0, guard = 0; placed < count && guard++ < count * 25;) {
    const x = 120 + r() * (W - 240), y = 420 + r() * (H - 520), q = unproject(x, y);
    if (q.u < 180 || q.v < 180 || !ctx.isWalkable(q.u, q.v) || ctx.nearWalkway(x, y, 80) || !ctx.clear(x, y - 50, 120)) continue;
    const template = templates[placed % templates.length];
    if (!template.members.every(({ du, dv }) => {
      const u = q.u + du, v = q.v + dv, feet = P(u, v);
      return ctx.isWalkable(u, v) && ctx.clear(feet.x, feet.y - 45, 35);
    })) continue;
    story(ctx, template, q.u, q.v);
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
    if (!onScreen(x, y, W, H, 10) || !ctx.clear(x, y - 50, 45) || !ctx.isWalkable(q.u, q.v)) continue;
    const away = i % 2 === 0;
    ctx.crowdChar(x, y, { poses: [away ? 'walkAway' : 'walk'], modes: away ? ['B'] : ['F', 'P'] });
  }
}

/** 256x256 density guarantee: any sparse sector gets a local micro-cluster so no patch of floor looks empty. */
export function densityPass(ctx: PaintCtx, wall = 180) {
  const { r, H } = ctx, sec = style.density.sector;
  for (let sy = 340; sy < H; sy += sec) for (let sx = 0; sx < ctx.W; sx += sec) {
    const cx = sx + sec / 2, cy = sy + sec / 2, q = unproject(cx, cy);
    if (q.u < wall || q.v < wall || !ctx.isWalkable(q.u, q.v) || ctx.nearWalkway(cx, cy, 40)) continue;
    const have = ctx.census.filter((p) => p.x >= sx && p.x < sx + sec && p.y >= sy && p.y < sy + sec).length;
    if (have >= style.density.minPerSector) continue;
    let need = style.density.minPerSector - have + 2;
    for (let guard = 0; need > 0 && guard < 100; guard++) {
      const x = sx + 14 + r() * (Math.min(sec, ctx.W - sx) - 28), y = sy + 14 + r() * (Math.min(sec, H - sy) - 28), w = unproject(x, y);
      if (w.u < wall || w.v < wall || !ctx.isWalkable(w.u, w.v) || !ctx.clear(x, y - 50, 45) || ctx.nearWalkway(x, y, 30)) continue;
      const before = ctx.census.length;
      ctx.crowdChar(x, y, { poses: ['stand', 'gesture', 'phone', 'carry'] });
      if (ctx.census.length > before) need--;
    }
  }
}

/**
 * Hard gate (run after densityPass): any walkable sector still under the minimum - side rooms, counters, corners -
 * receives a biome micro-story cluster, then single characters, with relaxed margins. Returns sectors that could not be filled.
 */
export function densityGate(ctx: PaintCtx, templates: StoryTemplate[], mode: EnvironmentMode, wall = 30, minPerSector = style.density.minPerSector): number {
  const { r, W, H } = ctx;
  const { sector } = style.density;
  const short: { x: number; y: number; have: number }[] = [];
  for (let sy = mode === 'walled' ? 340 : 0; sy < H; sy += sector) for (let sx = 0; sx < W; sx += sector) {
    const right = Math.min(sx + sector, W), bottom = Math.min(sy + sector, H);
    const inside = (x: number, y: number) => x >= sx && x < right && y >= sy && y < bottom;
    const walkable = (x: number, y: number) => {
      const { u, v } = unproject(x, y);
      return (mode !== 'walled' || (u >= wall && v >= wall)) && ctx.isWalkable(u, v);
    };
    let have = ctx.census.filter(({ x, y }) => inside(x, y)).length;
    if (have >= minPerSector) continue;
    const spots: { x: number; y: number }[] = [];
    let hasFloor = false;
    const sample = (step: number, inset: number) => {
      for (let y = Math.max(sy + inset, mode === 'open' ? 110 : 0); y < bottom; y += step) {
        for (let x = sx + inset; x < right; x += step) {
          if (!walkable(x, y)) continue;
          hasFloor = true;
          if (ctx.clear(x, y - 50, 40) && ctx.canPlaceCrowd(x, y)) spots.push({ x, y });
        }
      }
    };
    sample(12, 8);
    if (spots.length < minPerSector - have) {
      spots.length = 0;
      sample(3, 1);
    }
    if (!hasFloor) continue;
    const valid = (x: number, y: number) => inside(x, y) && walkable(x, y) && ctx.clear(x, y - 50, 40) && ctx.canPlaceCrowd(x, y);
    const template = templates.length ? templates[Math.floor(r() * templates.length)] : undefined;
    if (template && minPerSector - have >= template.members.length) {
      const anchor = spots.find(({ x, y }) => {
        const { u, v } = unproject(x, y);
        return template.members.every(({ du, dv }) => { const p = P(u + du, v + dv); return valid(p.x, p.y); });
      });
      if (anchor) {
        const { u, v } = unproject(anchor.x, anchor.y);
        const previous = ctx.census.length;
        story(ctx, template, u, v);
        have += ctx.census.length - previous;
      }
    }
    while (have < minPerSector && spots.length) {
      // Spread the top-up through the available space, especially around props and search targets.
      let best = -1, bestDistance = -1;
      const nearby = ctx.census.filter(({ x, y }) => inside(x, y));
      for (let i = 0; i < spots.length; i++) {
        const { x, y } = spots[i];
        if (!ctx.canPlaceCrowd(x, y)) continue;
        const distance = nearby.reduce((d, p) => Math.min(d, (p.x - x) ** 2 + (p.y - y) ** 2), Infinity);
        if (distance > bestDistance) { best = i; bestDistance = distance; }
      }
      if (best === -1) break;
      const [{ x, y }] = spots.splice(best, 1);
      const previous = ctx.census.length;
      ctx.crowdChar(x, y, { poses: ['stand', 'gesture', 'phone', 'carry', 'lean'] });
      if (ctx.census.length === previous) break;
      have++;
    }
    if (have < minPerSector) short.push({ x: sx, y: sy, have });
  }
  if (import.meta.env.DEV && short.length) console.warn(`[density] sectors below minimum: ${JSON.stringify(short)}`);
  return short.length;
}
