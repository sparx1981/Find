/**
 * Biome-agnostic art-direction config (docs/ART_DIRECTION_SPEC.md, docs/STYLE_RULES_FOR_REVIEW.md).
 * Every level theme reuses the same characters / iso / engine code and only supplies its own config + scene painter.
 * `style` is a live object: `applyStyle(cfg)` is called by a theme before it draws.
 */
export interface FloorZoneStyle { colors: [number, number]; accent?: number }

export interface LevelStyleConfig {
  ink: { color: number; outer: number; inner: number };
  /** Flat cel-shading multipliers for lit / left / right faces. */
  shade: { top: number; left: number; right: number };
  character: {
    headRadius: number; neck: number; scaleMin: number; scaleMax: number; tiltDeg: number;
    noveltyHatRate: number; patternRate: number; stripedRate: number; camoOutfitRate: number;
  };
  /** Probabilities of three-quarter front (FL/FR), profile (L/R) and back (BL/BR) facings; must sum to 1. */
  facing: { threeQuarter: number; profile: number; back: number };
  /** Weights for the 8 coherent expression presets (deadpan, laugh, panic, smug, grumpy, cheerful, yawn, focus). */
  expressionWeights: number[];
  density: { sector: number; minPerSector: number; characters: number };
  /** Mascot palette echoed by props/outfits so the hidden target camouflages fairly. */
  mascot: { white: number; red: number; yellow: number };
  perspective: { splayDeg: number; walkwayClear: number };
  zones: { primary: FloorZoneStyle; service: FloorZoneStyle; lounge: FloorZoneStyle };
  /** Extra world px the camera may pan past the top/left edges when zoomed in. */
  panMargin: number;
  /** Generate mipmaps for the baked static background so 1.75px lines stay crisp at fit zoom. */
  mipmaps: boolean;
}

export const OFFICE_STYLE: LevelStyleConfig = {
  ink: { color: 0x26201e, outer: 2.2, inner: 1.25 },
  shade: { top: 1, left: 0.82, right: 0.68 },
  character: { headRadius: 22, neck: 7, scaleMin: 0.85, scaleMax: 1.15, tiltDeg: 12, noveltyHatRate: 0.025, patternRate: 0.25, stripedRate: 0.025, camoOutfitRate: 0.07 },
  facing: { threeQuarter: 0.5, profile: 0.15, back: 0.35 },
  expressionWeights: [14, 10, 12, 14, 16, 24, 5, 5],
  density: { sector: 256, minPerSector: 12, characters: 880 },
  mascot: { white: 0xffffff, red: 0xe63946, yellow: 0xffd166 },
  perspective: { splayDeg: 2.5, walkwayClear: 55 },
  zones: { primary: { colors: [0xe3c987, 0xdcc07b] }, service: { colors: [0xffffff, 0xd8e2e8] }, lounge: { colors: [0xc9684a, 0xbd5c40], accent: 0x2f8f8a } },
  panMargin: 220,
  mipmaps: true,
};

export const style: LevelStyleConfig = { ...OFFICE_STYLE };

export function applyStyle(cfg: LevelStyleConfig) { Object.assign(style, cfg); }

export const darken = (c: number, f: number) => (Math.round(((c >> 16) & 255) * f) << 16) | (Math.round(((c >> 8) & 255) * f) << 8) | Math.round((c & 255) * f);
