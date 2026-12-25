import type { ActivityArea } from './activity-plans';
import type { Footprint } from '../engine/spatial';
import type { Container, Graphics } from 'pixi.js';
import type { CharacterExpression, CharacterGaze, CrowdConfig, CharMode, PoseKind, Archetype, CharSpec, CrowdDirector } from '../engine/characters/director';
import type { Rnd, LiveVisuals, Theme } from '../engine/common';
import type { LevelStyleConfig } from '../engine/style';
import type { LevelSchema } from '../types/level';

/** Floor-plan rectangle in isometric floor coordinates (u runs down-right, v runs down-left). */
export interface Rect { u0: number; v0: number; u1: number; v1: number }
export interface Pt { x: number; y: number }
export interface FloorPt { u: number; v: number; z?: number }

/** A colour-blocked patch of floor. The LAST zone in `floorZones` is the fallback (its rect is ignored). */
export interface FloorZone {
  rect?: Rect;
  /** plain | tufts (carpet) | checker (80px sub-tiles) | rug (diamond motif). */
  tile: 'plain' | 'tufts' | 'checker' | 'rug';
  colors: [number, number];
  accent?: number;
  tileSize?: number;
  /** open mode: Bezier-curved boundary instead of a hard rect edge; world-space knots of a closed interpolating cubic spline. */
  shape?: Pt[];
}

/** A back wall. Plane 'A' runs along u at v = `at`; plane 'B' runs along v at u = `at`. Optional for outdoor scenes. */
export interface WallSpec {
  plane: 'A' | 'B';
  at: number; from: number; to: number; height: number;
  face: number; trim?: number; base?: number; cap?: boolean;
  /** Evenly spaced wainscot slats and a top rail. */
  wainscot?: { color: number; height: number };
  /** Pillars protruding into the room at these positions along the wall (position, width, depth). */
  pillars?: { pos: number; w: number; d: number }[];
}

export interface WalkwaySpec {
  /** Cubic Bezier control points in WORLD (screen) coordinates, e.g. bottom-left to top-right. */
  points: [Pt, Pt, Pt, Pt];
  walkers: number;
  decoration: 'footprints' | 'arrows';
  /** Arrow colours when decoration === 'arrows' (e.g. blue / yellow). */
  arrowColors?: [number, number];
  clearance?: number;
}

export interface StoryMember { du: number; dv: number; pose: PoseKind; modes?: CharMode[]; archetype?: Archetype; flip?: boolean; expression?: CharacterExpression; gaze?: CharacterGaze }
/** A tiny two-to-four person scene with overlapping hands/props. */
export interface StoryTemplate { id: string; members: StoryMember[]; /** optional prop painted around the group origin */ prop?: (g: Graphics, x: number, y: number) => void }

export interface QueueSpec { u: number; v: number; du: number; dv: number; n: number; poses?: PoseKind[] }
export interface RingSpec { centre: { u: number; v: number }; count: number; rmin: number; rmax: number; poses?: PoseKind[] }

export interface LandmarkSpec {
  id: string;
  /** Footprint kept clear of desks/crowd. */
  rect: Rect;
  footprint: Footprint;
  /** Draws its fixtures through the floor depth queue. */
  paint(ctx: PaintCtx): void;
}

export interface TargetPlacement {
  primary: FloorPt;
  bonus: Record<string, FloorPt>;
  /** A second group of floor/elevated anchors for the locations beyond the physical cover. */
  alternateSpots?: readonly FloorPt[];
  decoys: Record<string, FloorPt>;
}

/** Everything a painter may use while a scene is being assembled. */
type WindowCharacter = (x: number, y: number, scale: number, want?: Parameters<CrowdDirector['next']>[2]) => void;

export interface PaintCtx {
  W: number; H: number; r: Rnd;
  /** Static, baked layers (z-ordered): backdrop -> floor/walls -> decor. */
  backdrop: Container; ground: Container;
  /** Overlay for text labels / signs (added above the sorted scene, baked into the tiles). */
  overlay: Container;
  director: CrowdDirector;
  census: Pt[];
  /** Available capacity and space between floor actors, measured in world-screen pixels. */
  canPlaceCrowd(x: number, y: number): boolean;
  /** Polygon and obstacle test. Extra clearance can never lower the 28px minimum. */
  isWalkable(u: number, v: number, padding?: number): boolean;
  obstacle(footprint: Footprint): void;
  /** Protect authored scenes from procedural clutter and passers-by. */
  reserveCrowdSpace(footprint: Footprint): void;
  /** True when a screen point is within `d` px of the walkway spline (false when the level has none). */
  nearWalkway(x: number, y: number, d: number): boolean;
  /** True when a screen point is far enough from every target and decoy. */
  clear(x: number, y: number, pad?: number): boolean;
  /** Keep floor-standing people from covering, or hiding behind, a sign face (screen coordinates). */
  keepInView(board: readonly Pt[]): void;
  /** Add a y-sorted detail with no independent floor contact, such as a shadow or a tabletop item. */
  prop(k: number, draw: (g: Graphics) => void): void;
  /** Mount lettering or other display objects at a depth inside the sorted scene. */
  mounted(k: number, mount: (parent: Container) => void): void;
  /** Register and sort an authored fixture at the front edge of its floor footprint. */
  fixture(shape: Rect | Footprint, draw: (g: Graphics) => void): void;
  /** Place a procedural fixture only when its entire footprint clears existing fixtures. */
  floorProp(shape: Rect | Footprint, draw: (g: Graphics) => void): boolean;
  /** Register and draw a long structure in local depth order. */
  structure(rect: Rect, axis: 'u' | 'v', draw: (g: Graphics, section: { from: number; to: number; index: number; count: number }) => void): void;
  /** Add a character anchored to authored furniture or a raised platform. */
  supportedChar(x: number, y: number, spec: CharSpec, depth: number): void;
  /** Add a y-sorted character at screen (x, y); `spec` may be a CharSpec or a request. */
  char(x: number, y: number, spec: CharSpec, k?: number): void;
  /** Convenience: director-assigned character with wants. */
  crowdChar(x: number, y: number, want?: Parameters<CrowdDirector['next']>[2], k?: number): void;
  /** Paint distant, shadowless characters inside the exact window mask. */
  windowVignette(parent: Container, window: readonly Pt[], paint: (contents: Container, miniChar: WindowCharacter) => void): void;
  /** Run after the sorted scene is added (text labels etc.). */
  late(fn: () => void): void;
}

/** The complete, engine-readable description of a level's look and population. */
/** walled: 0/1/2 optional isometric walls (20px caps, pillars, cutaway interiors); open: curved Bezier zone boundaries; floating: no floor/ground shadows, rotated sprites. */
export type EnvironmentMode = 'walled' | 'open' | 'floating';

export interface SceneBlueprint {
  id: string;
  environmentMode?: EnvironmentMode;
  /** Number of engine-injected white/red/yellow wing-silhouette camouflage props (35-45). 0 when the level paints its own. */
  camouflageCount?: number;
  /** Margin (floor units) from the u/v origin where the density pass starts; lower it for levels with side rooms. */
  densityWall?: number;
  style: Partial<LevelStyleConfig>;
  world: { width: number; height: number };
  walkablePolygon: Footprint;
  /** Floor colour under a screen point, used to tint cast shadows. */
  shadowTint(x: number, y: number): number;
  /** Subtle in-scene colour grade for search sprites. Reference art remains canonical. */
  targetTint?: number;
  /** The original mascot art width in world pixels. Early stages can use a larger clue. */
  pigeonWidth?: number;

  backdrop?(ctx: PaintCtx): void | Promise<void>;
  /** Floor tile origin and size in floor units (tiles start at the walls). */
  floorOrigin?: number;
  floorZones: FloorZone[];
  walls?: WallSpec[];
  walkwaySpline?: WalkwaySpec;
  /** Extra static decoration after floor and walls (litter, windows, vignettes, ...). */
  decor?(ctx: PaintCtx): void;

  landmarks: LandmarkSpec[];
  /** Static furniture and set dressing painters, run before the crowd is placed. */
  props: ((ctx: PaintCtx) => void)[];
  /** Authored groups of furniture and accessories with a clear side of approach. */
  activityAreas?: ActivityArea[];

  /** Asset pack under sprites/characters. Missing packs use everyday. */
  biome?: string;
  crowdConfig: CrowdConfig;
  /** Multiplier for discretionary walkers, groups, queues and passers-by. Zero for authored casts. */
  crowdIntensity?: number;
  queues: QueueSpec[];
  rings: RingSpec[];
  microStories: StoryTemplate[];
  microStoryCount: number;
  clusters: { count: number; per: number };
  strays: number;
  /** Optional foreground framing painted last. */
  foreground?(ctx: PaintCtx): void;

  targetPlacement: TargetPlacement;
  /** A solid mascot hiding prop can be baked at its physical depth and used as a live inverse mask. */
  bakedOccluder?: { footprint: Footprint; depth: number; paintShadow?: (g: Graphics) => void };
  /** Live (non-baked) visuals: decoys, bonus items, occluder and ambient FX. */
  visuals: LiveVisuals;
  /** Old-style painter used by levels not yet converted (draws into the static layer itself). */
  legacy?: Theme;
}

export type { LevelSchema };
