/**
 * Biome-agnostic art-direction config. Every level supplies its own values; nothing here is level-specific.
 * `style` is a live object: the scene builder calls `applyStyle(blueprint.style)` before painting.
 */
export interface LevelStyleConfig {
  ink: { color: number; outer: number; inner: number };
  /** Flat cel-shading multipliers for lit / left / right faces. */
  shade: { top: number; left: number; right: number };
  density: { sector: number; minPerSector: number };
  /** Mascot palette echoed by props/outfits so the hidden target camouflages fairly. */
  mascot: { white: number; red: number; yellow: number };
  perspective: { splayDeg: number; walkwayClear: number };
  /** Extra world px the camera may pan past the top/left edges when zoomed in. */
  panMargin: number;
  /** Generate mipmaps for baked static tiles so thin ink lines stay crisp when zoomed out. */
  mipmaps: boolean;
}

export const DEFAULT_STYLE: LevelStyleConfig = {
  ink: { color: 0x26201e, outer: 2.2, inner: 1.25 },
  shade: { top: 1, left: 0.82, right: 0.68 },
  density: { sector: 256, minPerSector: 12 },
  mascot: { white: 0xffffff, red: 0xe63946, yellow: 0xffd166 },
  perspective: { splayDeg: 2.5, walkwayClear: 55 },
  panMargin: 220,
  mipmaps: true,
};

export const style: LevelStyleConfig = { ...DEFAULT_STYLE };

export function applyStyle(cfg: Partial<LevelStyleConfig>) { Object.assign(style, cfg); }

export const darken = (c: number, f: number) => (Math.round(((c >> 16) & 255) * f) << 16) | (Math.round(((c >> 8) & 255) * f) << 8) | Math.round((c & 255) * f);
