export interface Hitbox { x: number; y: number; radius: number }

export interface Target {
  id: string;
  name: string;
  hitbox: Hitbox;
  /** Emoji shown in the find panel. */
  icon?: string;
  /** Optional shared scene and FIND panel illustration for a bonus target. */
  artwork?: string;
  /** World-space illustration width for a themed bonus target. */
  artWidth?: number;
  /** Optional foreground layer id drawn on top of the target. */
  occludedBy?: string;
}

export type DecoyAnimation = 'burst' | 'shake' | 'spray' | 'fly-away' | 'flash';

export interface Decoy {
  id: string;
  hitbox: Hitbox;
  sfx?: 'boing' | 'crash' | 'squawk';
  animation: DecoyAnimation;
  /** Particle / overlay colour, e.g. "#ffffff". */
  fxColor?: string;
  /** Text shown by the animation (floating word, or overlay text for `flash`). */
  fxText?: string;
  message?: string;
}

export interface Layer {
  id: string;
  kind: 'base' | 'ambient' | 'foreground';
  src?: string;
}

export interface RoastZone { x: number; y: number; radius: number; messages: string[] }

export interface LevelSchema {
  id: string;
  name: string;
  /** One-line blurb for the find panel. */
  blurb?: string;
  /** Selects the scene painter and themed sprite pack. */
  theme: string;
  /** World point used when capturing a spoiler-free card image. */
  previewFocus?: readonly [x: number, y: number];
  world: { width: number; height: number };
  parSeconds: number;
  layers: Layer[];
  primary: Target & {
    /** Artwork filename in public/assets/mascots, shared by the scene and FIND panel. */
    artwork: string;
  };
  bonus: Target[];
  decoys: Decoy[];
  roastZones?: RoastZone[];
  roasts: string[];
}
