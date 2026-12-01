# Engine / level architecture

```
src/engine/          generic, biome-agnostic (no level strings, colours or props)
  style.ts           LevelStyleConfig + live `style`
  ink.ts, iso.ts     hand-drawn ink helpers (inkLineTo...), isometric projection, boxes, walls, shadows
  zones.ts           floor-zone tiler, wall renderer, walkway spline (footprints / arrows)
  crowd.ts           scatter, clusters, queues, rings, micro-stories, walkers, 256x256 density packer
  characters/        sprite manifests, bake cache, CrowdDirector (seeded placement)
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
come from the `everyday` manifest and, when available, `SceneBlueprint.biome`. Put a 3×2 PNG or JPG in
`public/assets/raw-sheets/<biome>/` and run `node scripts/slice-characters.mjs`. The script rebuilds the
WebPs and `manifest.json` in each pack. Manifests record the six exports per input sheet. Standing
adults have 256 px of painted art, which maps to 124 px in the world before crowd jitter of 0.95–1.05×.
Seated and explicitly child-tagged sprites keep their proportions relative to the median of the
sheet’s three tallest standing adults. Optional JSON sidecars use the raw sheet's filename stem
and a six-entry array in reading order. Tag `pose`, `mode`, and `facing` to guide the director. Use `pose: 'seated'` for artwork that includes a chair or stool. For a
seated pose on authored furniture, supply a `hip` point and `omitForSeat` polygons in source pixels
so the slicer can export a chairless version. Untagged sprites are available for ordinary crowd placement.

Static scenes share seeded palette textures for one bake. The renderer keeps the floor anchor,
depth, floor-tinted shadow, waterline, and rotation separate from the bitmap. It releases variant
textures after generating the mipmapped tiles. Review base cuts, 24 variants, and the 30-person
strip at `/character-workbench.html`. Rerun the slicer after editing the shared palette code.

**New level checklist:** write a `SceneBlueprint` (zones, walls?, walkway, landmarks, props, `biome` artwork and `crowdConfig` archetypes/held props, queues, rings,
micro-stories, `targetPlacement`, live `visuals`), add JSON gameplay data and register it in `src/levels/index.ts`.

## Permanent art spec (see ART_BIBLE.md)
`worldRenderer.ts` owns the static pipeline (moved out of `scene.ts`) and the quality gates: `densityPass` + `densityGate`, `injectCamouflage`, tile baking. `isoBox` adds interior detail automatically. New levels must pass the self-audit in `ART_BIBLE.md`.
