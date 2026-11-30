export interface Hitbox { x: number; y: number; radius: number }

export interface Target {
  id: string;
  name: string;
  hitbox: Hitbox;
  /** Optional foreground layer id drawn on top of the target. */
  occludedBy?: string;
}

export interface Decoy {
  id: string;
  hitbox: Hitbox;
  sfx?: 'boing' | 'crash' | 'squawk';
  animation: string;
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
  world: { width: number; height: number };
  parSeconds: number;
  layers: Layer[];
  primary: Target;
  bonus: Target[];
  decoys: Decoy[];
  roastZones?: RoastZone[];
  roasts: string[];
}
