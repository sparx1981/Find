# Engine / level architecture

```
src/engine/          generic, biome-agnostic (no level strings, colours or props)
  style.ts           LevelStyleConfig + live `style`
  ink.ts, iso.ts     hand-drawn ink helpers (inkLineTo...), isometric projection, boxes, walls, shadows
  zones.ts           floor-zone tiler, wall renderer, walkway spline (footprints / arrows)
  crowd.ts           scatter, clusters, queues, rings, micro-stories, walkers, 256x256 density packer
  characters/        Bezier character library (generated), SVG->canvas renderer, CrowdDirector (uniqueness)
  bake.ts            4x3 grid of 1024x1024 mipmapped tile textures
  scene.ts           buildScene(blueprint): assemble -> y-sort -> unique characters -> bake -> live layers
src/levels/
  schema.ts          SceneBlueprint (the contract)
  level1-office.ts   Office blueprint   |  level2-ikea.ts  IKEA blueprint (proves the engine generalises)
  legacy/            old-style themes (airport, portaloo) wrapped as blueprints until converted
  data/*.json        gameplay data (names, roasts, par); hitboxes are derived from blueprint.targetPlacement
```

**Pipeline.** `buildScene` runs the blueprint in order: backdrop -> floor zones -> walls -> walkway -> decor -> landmarks -> props ->
rings/queues/walkers/stories/clusters/strays -> 256x256 density pass -> foreground. Every character is a UNIQUE seed
(`CrowdDirector`: no neighbour within ~150px shares a shirt colour, hairstyle or pose), rendered straight to a canvas (Path2D) and
placed y-sorted by `u + v`. The whole static world is then baked into 12 mipmapped tiles and all per-character textures are freed;
only decoys, the mascot, ambient FX and the radar stay live.

**Archetypes** (`average`, `stocky`, `tall_lanky`, `elderly` with cane + grey hair, `child` 0.65x) and modular **eyewear / facial hair / headwear**
come from the checked-in Bézier library in `src/engine/characters/bezier.ts`. The D–I candidate is isolated in `public/character-workbench.html` for review at 240 px, 124 px, and 30% fit. The regeneration script protects the shipped library while the candidate awaits approval.

**New level checklist:** write a `SceneBlueprint` (zones, walls?, walkway, landmarks, props, `crowd` wardrobe/archetypes/held props, queues, rings,
micro-stories, `targetPlacement`, live `visuals`), add JSON gameplay data and register it in `src/levels/index.ts`.

## Permanent art spec (see ART_BIBLE.md)
`worldRenderer.ts` owns the static pipeline (moved out of `scene.ts`) and the quality gates: `densityPass` + `densityGate`, `injectCamouflage`, tile baking. `isoBox` adds interior detail automatically. New levels must pass the self-audit in `ART_BIBLE.md`.
