import { buildCharacter, HAIR_KEYS, POSES } from './bezier';
import { renderSvgCanvas, type ViewBox } from './svgCanvas';
import type { Rnd } from '../common';

export type PoseKind = 'stand' | 'walk' | 'walkAway' | 'gesture' | 'phone' | 'carry' | 'lean' | 'sit';
export type Archetype = 'average' | 'stocky' | 'tall_lanky' | 'elderly' | 'child';
export type CharMode = 'F' | 'P' | 'B';

export type OverlayKind = 'glassHelmet' | 'snorkel' | 'poncho' | 'hardHat' | 'bucketHat' | 'sunglasses' | 'lanyard' | 'wellies';
/** Per-biome wardrobe: palettes, optional custom skin palette, and overlay accessories. */
export interface WardrobeConfig {
  tops: string[]; trousers: string[];
  skins?: string[];
  overlays?: OverlayKind[];
  /** Fraction of the crowd wearing an overlay (default 0.25 when overlays are listed). */
  overlayRate?: number;
}

/** Biome-agnostic crowd description; each level supplies its own wardrobe, archetype mix and held props. */
export interface CrowdConfig {
  /** Relative weights, e.g. { average: 6, stocky: 2, tall_lanky: 1, elderly: 1, child: 0.4 }. */
  archetypeWeights: Partial<Record<Archetype, number>>;
  /** Hex strings used for shirts / jumpers and trousers in this biome. */
  wardrobe: WardrobeConfig;
  /** 'floor_cast' (default) draws a floor-tinted shadow; 'none' for floating / underwater / zero-g scenes. */
  shadowMode?: 'floor_cast' | 'none';
  /** 0-0.65: fraction of the body hidden below a hand-inked waterline (flooded streets, pools). */
  submergedRatio?: number;
  /** Random sprite rotation in degrees [min, max] (floating / zero-g environments). */
  rotationRange?: [number, number];
  /** Carried items that bias pose choice: coffee/phone -> pose 4, carry -> pose 5 (box / flat-pack). */
  heldProps: ('coffee' | 'phone' | 'carry' | 'pint' | 'campChair' | 'backpack')[];
  /** Mascot colour echoes (#FFFFFF / #E63946 / #FFD166). */
  camouflage: { rate: number; colours: ('white' | 'red' | 'yellow')[] };
  /** Line thickening for on-screen readability. */
  inkScale?: number;
  facing?: { F: number; P: number; B: number };
}

const CAMO_TOP = { white: '#FFFFFF', red: '#E63946', yellow: '#FFD166' } as const;

export type CharacterExpression = 'neutral' | 'smile' | 'amused' | 'focused' | 'surprised';
/** Relative to the character’s facing, before sprite mirroring. */
export type CharacterGaze = 'ahead' | 'back' | 'down';

export interface CharSpec {
  seed: number; pose: number; mode: CharMode; archetype: Archetype;
  top: string; trousers: string; hairKey: string; camo?: 'white' | 'red' | 'yellow';
  skin?: string; overlay?: OverlayKind; submerge?: number; rot?: number; noShadow?: boolean;
  expression?: CharacterExpression; gaze?: CharacterGaze;
  held?: 'pint' | 'campChair' | 'backpack';
  seatRise?: number;
  scale: number; flip: boolean; ink: number;
}

/** Library pose indices (see POSES in bezier.ts). */
export const POSE_SETS: Record<PoseKind, readonly number[]> = {
  stand: [1, 3, 6], walk: [0], walkAway: [7], gesture: [6, 4, 10], phone: [4], carry: [5], lean: [2], sit: [9],
};

const CHAR_SCALE = 124 / 240; // world px per SVG unit (a 124px-tall adult)
export const CHAR_VIEWBOX: ViewBox = { x: -125, y: -336, w: 250, h: 350 };

const wpick = <T extends string>(r: Rnd, w: Partial<Record<T, number>>, fallback: T): T => {
  const e = Object.entries(w) as [T, number][];
  let t = r() * e.reduce((a, [, v]) => a + v, 0);
  for (const [k, v] of e) { t -= v; if (t < 0) return k; }
  return fallback;
};

/**
 * Assigns every character a unique seed and picks traits that differ from its neighbours:
 * prioritises variety in shirt, hairstyle and pose within 150px.
 */
export class CrowdDirector {
  private placed: { x: number; y: number; top: string; hair: string; pose: number }[] = [];
  private seed = 100000;
  constructor(private cfg: CrowdConfig, private r: Rnd) {}

  next(x: number, y: number, want: { poses?: PoseKind[]; modes?: readonly CharMode[]; archetype?: Archetype; scale?: number; expression?: CharacterExpression; gaze?: CharacterGaze; flip?: boolean } = {}): CharSpec {
    const r = this.r, cfg = this.cfg;
    const nb = this.placed.filter((p) => Math.abs(p.x - x) < 150 && Math.abs(p.y - y) < 150);
    const archetype = want.archetype ?? wpick(r, cfg.archetypeWeights, 'average');
    // pose pool
    let kinds: PoseKind[] = want.poses ?? ['stand', 'stand', 'walk', 'gesture', 'lean'];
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
    // colours / hair, different from neighbours
    const tops = cfg.wardrobe.tops;
    let top = tops[Math.floor(r() * tops.length)];
    for (let i = 0; i < 10 && nb.some((p) => p.top === top); i++) top = tops[Math.floor(r() * tops.length)];
    const hairs = HAIR_KEYS.filter((k: string) => k !== 'tufts');
    let hairKey = hairs[Math.floor(r() * hairs.length)];
    for (let i = 0; i < 10 && nb.some((p) => p.hair === hairKey); i++) hairKey = hairs[Math.floor(r() * hairs.length)];
    if (archetype !== 'child' && r() < (archetype === 'elderly' ? 0.2 : 0.035)) hairKey = 'tufts';
    const trousers = cfg.wardrobe.trousers[Math.floor(r() * cfg.wardrobe.trousers.length)];
    let camo = r() < cfg.camouflage.rate ? cfg.camouflage.colours[Math.floor(r() * cfg.camouflage.colours.length)] : undefined;
    const matches = (t: string, h: string, p: number) => nb.some((n) => n.top === t && n.hair === h && n.pose === p);
    const effectiveTop = () => camo ? CAMO_TOP[camo] : top;
    if (matches(effectiveTop(), hairKey, pose)) {
      // A requested pose and a camouflaged shirt can both stay fixed if another hairstyle is free.
      const hair = hairs.find((h) => !matches(effectiveTop(), h, pose));
      if (hair) hairKey = hair;
      else {
        const alternative = tops.find((t) => !matches(t, hairKey, pose));
        if (alternative) { top = alternative; camo = undefined; }
      }
    }
    const wd = cfg.wardrobe;
    const skin = wd.skins?.length ? wd.skins[Math.floor(r() * wd.skins.length)] : undefined;
    const overlay = wd.overlays?.length && r() < (wd.overlayRate ?? 0.25) ? wd.overlays[Math.floor(r() * wd.overlays.length)] : undefined;
    const held = pose === 4 && cfg.heldProps.includes('pint') ? 'pint'
      : pose === 5 && cfg.heldProps.includes('campChair') ? 'campChair'
      : mode === 'B' && cfg.heldProps.includes('backpack') && r() < 0.65 ? 'backpack'
      : undefined;
    const rr = cfg.rotationRange;
    this.placed.push({ x, y, top: effectiveTop(), hair: hairKey, pose });
    const rotation = rr ? rr[0] + r() * (rr[1] - rr[0]) : undefined;
    const scale = want.scale ?? 0.85 + r() * 0.3;
    const randomFlip = r() < 0.5;
    return { skin, overlay, held, expression: want.expression, gaze: want.gaze, submerge: cfg.submergedRatio, rot: rotation, noShadow: cfg.shadowMode === 'none', seed: this.seed++, pose, mode, archetype, top, trousers, hairKey, camo, scale, flip: want.flip ?? randomFlip, ink: cfg.inkScale ?? 1.7 };
  }

  /** Spec for a hand-placed character (landmarks, gags) with explicit traits; still gets a unique seed. */
  fixed(pose: number, mode: CharMode, over: Partial<CharSpec> = {}): CharSpec {
    const r = this.r;
    return { seed: this.seed++, pose, mode, archetype: 'average', top: this.cfg.wardrobe.tops[Math.floor(r() * this.cfg.wardrobe.tops.length)], trousers: this.cfg.wardrobe.trousers[0], hairKey: 'sidePart', scale: 1, flip: false, ink: this.cfg.inkScale ?? 1.7, ...over };
  }
}

/** Rasterise a spec at world scale; returns the canvas plus the feet anchor inside it. */
export function renderCharacter(spec: CharSpec): { canvas: HTMLCanvasElement; ax: number; ay: number } {
  const ch = buildCharacter(spec.seed, spec.pose, spec.mode, {
    archetype: spec.archetype, top: spec.top, trousers: spec.trousers, hairKey: spec.hairKey, camo: spec.camo,
    noShadow: true, noChair: true, ink: spec.ink, skin: spec.skin, overlay: spec.overlay, held: spec.held,
    expression: spec.expression, gaze: spec.gaze, seatRise: spec.seatRise,
  });
  const scale = CHAR_SCALE * spec.scale;
  // Taller seats can place the soles below the standing rig's floor anchor.
  const view = spec.seatRise === undefined ? CHAR_VIEWBOX : { ...CHAR_VIEWBOX, h: CHAR_VIEWBOX.h + 78 };
  const canvas = renderSvgCanvas(ch.svg, view, scale, spec.flip);
  if (spec.submerge && spec.submerge > 0) {
    const ctx = canvas.getContext('2d')!, ay = -CHAR_VIEWBOX.y * scale, cut = ay - 300 * scale * Math.min(0.65, spec.submerge) * 0.98;
    ctx.clearRect(0, cut, canvas.width, canvas.height - cut);
    ctx.strokeStyle = '#26201E'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.fillStyle = 'rgba(140,200,220,0.35)';
    const cx = canvas.width / 2, w = 34 * spec.scale;
    ctx.beginPath(); ctx.ellipse(cx, cut, w, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 1.25; ctx.beginPath(); ctx.ellipse(cx, cut + 2, w + 10, 8, 0, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  return { canvas, ax: (spec.flip ? (CHAR_VIEWBOX.x + CHAR_VIEWBOX.w) : -CHAR_VIEWBOX.x) * scale, ay: -CHAR_VIEWBOX.y * scale };
}

/** World-space hip offset for the seated rig, including its body proportions and mirror. */
export function seatedContact(spec: CharSpec, height: number) {
  const [hipX, hipY] = POSES[spec.pose].P;
  const scale = CHAR_SCALE * spec.scale;
  const bodyX = spec.archetype === 'tall_lanky' ? 0.97 : spec.archetype === 'child' ? 0.64 : 1;
  const bodyY = spec.archetype === 'tall_lanky' ? 1.15 : spec.archetype === 'child' ? 0.64 : 1;
  return { x: hipX * scale * bodyX * (spec.flip ? -1 : 1), y: hipY * scale * bodyY, seatRise: height / (scale * bodyY) };
}

/** Standalone spec for hand-placed live characters (decoys, bonus items). */
export function charSpec(seed: number, pose: number, mode: CharMode, over: Partial<CharSpec> = {}): CharSpec {
  return { seed, pose, mode, archetype: 'average', top: '#4F6D8F', trousers: '#3B3F4A', hairKey: 'sidePart', scale: 1, flip: false, ink: 1.7, ...over };
}
