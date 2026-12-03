import type { Rnd } from '../common';
import { crowdScale } from '../spriteVariants';

export type PoseKind = 'stand' | 'walk' | 'walkAway' | 'gesture' | 'phone' | 'carry' | 'lean' | 'sit';
export type Archetype = 'average' | 'stocky' | 'tall_lanky' | 'elderly' | 'child';
export type CharMode = 'F' | 'P' | 'B';

/** Biome-agnostic placement; wardrobe and props are painted onto sheet artwork. */
export interface CrowdConfig {
  /** Includes authored actors and window vignettes before procedural placements. */
  maxCharacters?: number;
  /** Override the sector minimum when a level has a lower total budget. */
  minPerSector?: number;
  /** Crowd spacing and local group radius relative to standard-height sprites. */
  spacingScale?: number;
  /** Relative weights, e.g. { average: 6, stocky: 2, tall_lanky: 1, elderly: 1, child: 0.4 }. */
  archetypeWeights: Partial<Record<Archetype, number>>;
  /** 'floor_cast' (default) draws a floor-tinted shadow; 'none' for floating / underwater / zero-g scenes. */
  shadowMode?: 'floor_cast' | 'none';
  /** 0-0.65: fraction of the body hidden below a hand-inked waterline (flooded streets, pools). */
  submergedRatio?: number;
  /** Random sprite rotation in degrees [min, max] (floating / zero-g environments). */
  rotationRange?: [number, number];
  /** Carried items that bias pose choice: coffee/phone -> pose 4, carry -> pose 5 (box / flat-pack). */
  heldProps: ('coffee' | 'phone' | 'carry' | 'pint' | 'campChair' | 'backpack')[];
  facing?: { F: number; P: number; B: number };
}

export type CharacterExpression = 'neutral' | 'smile' | 'amused' | 'focused' | 'surprised' | 'stressed' | 'annoyed' | 'detached';
/** Relative to the character’s facing, before sprite mirroring. */
export type CharacterGaze = 'ahead' | 'back' | 'down';

export interface CharSpec {
  seed: number; pose: number; mode: CharMode; archetype: Archetype;
  submerge?: number; rot?: number; noShadow?: boolean;
  expression?: CharacterExpression; gaze?: CharacterGaze;
  held?: 'pint' | 'campChair' | 'backpack';
  supported?: boolean;
  /** Static clothing overlays for the rain-soaked car boot fair. */
  weathering?: 'mud' | 'marshal';
  /** Select an exact sprite from the current biome for a hand-staged action. */
  authoredFilename?: string;
  scale: number; flip?: boolean;
}

/** Stable pose IDs used by authored crowd scenes. */
export const POSE_SETS: Record<PoseKind, readonly number[]> = {
  stand: [1, 3, 6], walk: [0], walkAway: [7], gesture: [6, 4, 10], phone: [4], carry: [5], lean: [2], sit: [9],
};

const wpick = <T extends string>(r: Rnd, w: Partial<Record<T, number>>, fallback: T): T => {
  const e = Object.entries(w) as [T, number][];
  let t = r() * e.reduce((a, [, v]) => a + v, 0);
  for (const [k, v] of e) { t -= v; if (t < 0) return k; }
  return fallback;
};

/** Assign stable appearance seeds and vary poses among nearby people. */
export class CrowdDirector {
  private placed: { x: number; y: number; pose: number }[] = [];
  private seed = 100000;
  constructor(private cfg: CrowdConfig, private r: Rnd) {}

  next(x: number, y: number, want: { poses?: PoseKind[]; modes?: readonly CharMode[]; archetype?: Archetype; scale?: number; expression?: CharacterExpression; gaze?: CharacterGaze; flip?: boolean } = {}): CharSpec {
    const r = this.r, cfg = this.cfg;
    const nb = this.placed.filter((p) => Math.abs(p.x - x) < 150 && Math.abs(p.y - y) < 150);
    const archetype = want.archetype ?? wpick(r, cfg.archetypeWeights, 'average');
    // pose pool
    const kinds: PoseKind[] = want.poses ?? ['stand', 'stand', 'walk', 'gesture', 'lean'];
    const pool: number[] = [];
    for (const k of kinds) pool.push(...POSE_SETS[k]);
    if (!want.poses) { if (cfg.heldProps.includes('coffee') || cfg.heldProps.includes('phone') || cfg.heldProps.includes('pint')) pool.push(4); if (cfg.heldProps.includes('carry') || cfg.heldProps.includes('campChair')) pool.push(5); }
    let pose = pool[Math.floor(r() * pool.length)];
    for (let i = 0; i < 8 && nb.some((p) => p.pose === pose); i++) pose = pool[Math.floor(r() * pool.length)];
    // facing mode
    const fw = cfg.facing ?? { F: 0.5, P: 0.15, B: 0.35 };
    let mode: CharMode = wpick(r, fw, 'F');
    if (want.modes && !want.modes.includes(mode)) mode = want.modes[Math.floor(r() * want.modes.length)];
    if (pose === 7) mode = 'B';
    if (pose === 9 && mode === 'B') mode = 'F';
    const held = pose === 4 && cfg.heldProps.includes('pint') ? 'pint'
      : pose === 5 && cfg.heldProps.includes('campChair') ? 'campChair'
      : mode === 'B' && cfg.heldProps.includes('backpack') && r() < 0.65 ? 'backpack'
      : undefined;
    const rr = cfg.rotationRange;
    this.placed.push({ x, y, pose });
    return {
      held, expression: want.expression, gaze: want.gaze, submerge: cfg.submergedRatio,
      rot: rr ? rr[0] + r() * (rr[1] - rr[0]) : undefined,
      noShadow: cfg.shadowMode === 'none',
      seed: this.seed++, pose, mode, archetype, scale: want.scale ?? crowdScale(r()),
      flip: want.flip,
    };
  }
}

/** Standalone spec for hand-placed live characters. */
export function charSpec(seed: number, pose: number, mode: CharMode, over: Partial<CharSpec> = {}): CharSpec {
  return { seed, pose, mode, archetype: 'average', scale: 1, ...over };
}
