import { Container, Graphics, Text } from 'pixi.js';
import type { CharSpec } from './characters/director';
import type { Footprint } from './spatial';
import type { Hitbox, LevelSchema } from '../types/level';

export type Rnd = () => number;

/** Themes register how to find the floor colour under a screen point, so shadows are floor-tinted (no grey halos). */
let tintFn: (x: number, y: number) => number = () => 0x8d8366;
export const setShadowTint = (fn: (x: number, y: number) => number) => { tintFn = fn; };
export const shadowTint = (x: number, y: number) => tintFn(x, y);

export function seeded(seed: number): Rnd {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
}
export const pick = <T,>(r: Rnd, a: readonly T[]): T => a[Math.floor(r() * a.length)];


/** Everything a theme needs to paint its level. */
export interface ThemeCtx {
  world: Container;
  W: number;
  H: number;
  r: Rnd;
  level: LevelSchema;
  /** True when (x, y) is at least `pad` px away from every target and decoy. */
  clear: (x: number, y: number, pad?: number) => boolean;
}

export interface LegacyTerrainCtx extends ThemeCtx {
  overlay: Container;
  isWalkable(u: number, v: number): boolean;
  fixture(footprint: Footprint, draw: (g: Graphics) => void): void;
  floorProp(footprint: Footprint, draw: (g: Graphics) => void): boolean;
  crowdChar(x: number, feetY: number, scale: number): void;
}

export type LiveActor = (spec: CharSpec, x: number, y: number) => Container;

export interface Theme {
  drawBase(c: LegacyTerrainCtx): void;
  /** Draw a bonus target around local (0,0) (or at `hit` in absolute coords when `absolute`). */
  drawBonus(id: string, g: Graphics, r: Rnd, hit: Hitbox): void;
  /** Draw a decoy around local (0,0) (or at `hit` in absolute coords when `absolute`). */
  drawDecoy(id: string, g: Graphics, r: Rnd, hit: Hitbox): void;
  /** When true, drawBonus/drawDecoy (and `extra`) draw in absolute world coordinates (needed for isometric scenes). */
  absolute?: boolean;
  /** Optional sprite layer (e.g. a baked character) for a decoy / bonus id, in the same coordinate space as its draw call. */
  extra?(id: string, r: Rnd, hit: Hitbox, actor: LiveActor): Container | null;
  /** Draw whatever hides the mascot; (x,y) is a good anchor just left of it. */
  drawOccluder(g: Graphics, x: number, y: number): void;
  /** Optional ambient animation; returns a per-frame updater. */
  ambient?(c: ThemeCtx & { fxLayer: Container }): ((dt: number, now: number) => void) | void;
}

/** The live (not baked) parts of a level: decoys, bonus items, the occluder and ambient FX. */
export type LiveVisuals = Omit<Theme, 'drawBase'>;

export function label(text: string, x: number, y: number, size = 40, color = 0x57534e, parent?: Container) {
  const t = new Text({ text, style: { fontFamily: 'Arial Black, Impact, sans-serif', fontSize: size, fill: color, fontWeight: '900' }, resolution: 3 });
  t.anchor.set(0.5);
  t.position.set(x, y);
  parent?.addChild(t);
  return t;
}

