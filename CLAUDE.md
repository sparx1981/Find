# Where's the Flying F*ck? - project rules

Hidden-object game (React 19 + TS + Vite + PixiJS v8 + pixi-viewport + Tailwind + Zustand + Capacitor). Engine in `src/engine/`, level data + painters in `src/levels/`.

## Permanent art engine specification (binding for ALL levels)
The full text lives in `docs/ART_BIBLE.md`. Summary:
- Use the blueprint hooks: `environmentMode`, `shadowMode`, `submergedRatio`, `rotationRange`, `biome`, `crowdConfig.archetypeWeights`.
- `worldRenderer.ts` enforces: seeded clothing variants baked into 4x3 mipmapped 1024 tiles; 256×256 sectors with optional crowd targets (typically 3 indoors or 4 outdoors). Keep clear approaches between authored activity areas. Place landmark-scale structures, medium groups and small objects on their actual supports before filling the crowd. A tightly authored cast may skip procedural actors; no blank surface > 40px (ink 2.2 / 1.25px, #26201E); 35-45 white/red/yellow wing-silhouette camouflage echoes; 220px HUD pan margin.
- Before finishing any level run the self-audit checklist in `docs/ART_BIBLE.md` (populate every room, natural prop scale, detail on big counters/landmarks, sprite cutouts and palette variety).
- Character art comes from the 3×2 sheets in `public/assets/raw-sheets/<biome>/`. Run `node scripts/slice-characters.mjs` to generate transparent WebPs at a shared 256 px standing-adult height, manifests, and shared palette code for the workbench. Review at 124 px in `/character-workbench.html`.
- Load `everyday` alongside `SceneBlueprint.biome`. Keep the manifest foot anchor at `(0.5, 0.96)` and use `pose: 'seated'`, a hip anchor, and a chairless cutout for authored seat slots. Apply hue shifts during baking, preserve ink and skin, and release the variant textures after the tiles are ready.

## Spatial and perspective integrity

- Every `SceneBlueprint` declares its walkable floor polygon in `(u, v)`. Every landmark and solid floor fixture declares its actual footprint polygon before procedural placement. Use `rectangleFootprint` for rectangular fixtures. The engine adds 28 px of clearance to registered footprints. Use `fixture` or `floorProp` to sort each floor prop at its front-bottom base, with local slices for wider silhouettes. Crowd, 256×256 sector fill, and procedural floor props use `isWalkable` or `floorProp` and must never lower that clearance. Authored seating and stage performers use explicit support anchors. Solid mascot hiding props are baked in depth order and mask the live mascot independently.
- Use the engine's segmented depth queue for structures over 140 px, including counters, shelving, sofas, and interior partitions. Axis-aligned sections may be at most 120 px long. Broad rounded structures use locally sorted silhouette sections. Backdrop walls behind the walkable floor may remain in the background layer.
- Build solid world props with `isoBox` or `isoCylinder`. Draw wall signs, posters, decals, and monitor graphics in their host plane using the shared exact 30° `wallPlane` transform.
- Window vignette figures must be clipped to their exact pane via `windowVignette`, with shadows disabled. Held accessories stay within 45% of their character's height. Ground room plants at the pot base and use the shared room-plant scale. Oversized landmark plants require their own registered footprint.
- Audit each level at search zoom. Check both ends of long structures, landmarks and floor contact, panes and wall art, prop silhouettes, and seated contact.

## Background comedy
Every new level includes at least three distinct, hand-placed adult-comedy vignettes spread across the map. Keep them small and discoverable during the hunt. Stage bawdy gags with fully clothed adults and a clear visual punchline. Follow the staging and playtest checks in `docs/ART_BIBLE.md`.

## Main search target
Follow `docs/MASCOT_DESIGN_BIBLE.md` for the Grumpy Pigeon. Each playable level supplies its own artwork for the scene and FIND panel. Every primary and bonus bird must keep at least 70% of its painted silhouette visible. Place birds at vetted anchors, vary their assignment between hunts, and sample concealment against the actual masking prop. Apply the location tint only in the scene. Score taps on visible ink with a bounded touch allowance. Keep ordinary miss copy independent of the bird’s location. See the search-and-find study for first-play timing benchmarks.

## Workflow
Push to the session branch, PR into `main`. Check with `npx tsc --noEmit -p .` and `npx vite build`.
