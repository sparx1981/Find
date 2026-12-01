# Art Bible: Permanent Art Engine Specification

Governs every level of *Where's the Flying F\*ck?* (in-game text uncensored; title / store text "F\*ck").
The [Mascot Design Bible](MASCOT_DESIGN_BIBLE.md) defines the Grumpy Pigeon and its per-level variations.

Reference photos: `docs/style-reference/`. Look: hand-inked *Where's the Poo? / Where's Spidey?*.

## 1. Universal hooks (`src/engine/`, set per level in the `SceneBlueprint`)
- `environmentMode`: `'walled'` (0/1/2 optional isometric walls, 20px caps, pillars, cutaway interiors), `'open'` (curved Bezier zone boundaries via `FloorZone.shape`), `'floating'` (no floor/ground shadows, `crowd.rotationRange: [minDeg, maxDeg]`, arbitrary backdrops).
- Crowd modifiers (`crowd` / `CrowdConfig`): `shadowMode` (`'floor_cast' | 'none'`), `submergedRatio` (0-0.65 bottom clip + inked waterline ripple), `archetypeWeights` (average / stocky / tall_lanky / elderly / child), `wardrobe` (`tops`, `trousers`, `skins`, `overlays`, `overlayRate`; overlays: `glassHelmet`, `snorkel`, `poncho`, `hardHat`), `heldProps`, `camouflage`.
- Blueprint knobs: `camouflageCount` (default 40; 0 if the level paints its own), `densityWall` (margin where the density pass starts; lower for side rooms).

## 2. Hard invariants (enforced in `src/engine/worldRenderer.ts`)
1. **Zero-clone baking.** Every character has a unique seed; `CrowdDirector` prevents identical neighbours (shirt + hair + pose within 150px). Whole world baked to 4x3 mipmapped 1024x1024 tiles.
2. **256x256 density guarantee.** `densityPass` then `densityGate`: any walkable sector with fewer than 12 characters gets a biome micro-story cluster (side rooms, counters, corners included).
3. **No blank surface > 40px.** Large primitives use `inkLineTo` / `inkPath` (#26201E, 2.2px outer, 1.25px inner); `isoBox` adds inset panel + seam lines automatically on faces > 40px.
4. **Camouflage echoes.** 35-45 biome props/outfits in #FFFFFF / #E63946 / #FFD166 with a rounded-wing silhouette (`engine/camouflage.ts` plus crowd camo outfits).
5. **HUD pan margin.** `style.panMargin` >= 220px top/left when zoomed in.

## 3. Mandatory self-audit before any level is "done"
- [ ] Every walkable room / side room / corner is populated (screenshot the corners; no Level-2-style empty showrooms).
- [ ] `blocked` rects cover furniture footprints only, never whole rooms.
- [ ] Held props scaled naturally against the body.
- [ ] Every large counter, table and landmark has 1.25px interior ink and micro-props.
- [ ] Characters come from the Bezier library: tiny dot eyes / arcs, warm legible skin, two-layer hair, skin hands, angled white-soled shoes.
- [ ] Console shows no `[density] ... below minimum` warning.
- [ ] `tsc`, `vite build`, and a playthrough pass.
