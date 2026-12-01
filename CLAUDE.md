# Where's the Flying F*ck? - project rules

Hidden-object game (React 19 + TS + Vite + PixiJS v8 + pixi-viewport + Tailwind + Zustand + Capacitor). Engine in `src/engine/`, level data + painters in `src/levels/`.

## Permanent art engine specification (binding for ALL levels)
The full text lives in `docs/ART_BIBLE.md`. Summary:
- Use the blueprint hooks: `environmentMode`, `shadowMode`, `submergedRatio`, `rotationRange`, `wardrobe` overlays/skins, `archetypeWeights`.
- `worldRenderer.ts` enforces: unique-seed zero-clone baking into 4x3 mipmapped 1024 tiles; 256x256 sectors with >= 12 characters; no blank surface > 40px (ink 2.2 / 1.25px, #26201E); 35-45 white/red/yellow wing-silhouette camouflage echoes; 220px HUD pan margin.
- Before finishing any level run the self-audit checklist in `docs/ART_BIBLE.md` (populate every room, natural prop scale, detail on big counters/landmarks, Bezier-library characters).
- Character look source of truth: `public/character-workbench.html` -> `python3 scripts/gen-bezier-chars.py` regenerates `src/engine/characters/bezier.ts`.

## Background comedy
Every new level includes at least three distinct, hand-placed adult-comedy vignettes spread across the map. Keep them small and discoverable during the hunt. Stage bawdy gags with fully clothed adults and a clear visual punchline. Follow the staging and playtest checks in `docs/ART_BIBLE.md`.

## Main search target
Follow `docs/MASCOT_DESIGN_BIBLE.md` for the Grumpy Pigeon. Each playable level supplies its own artwork for the scene and FIND panel.

## Workflow
Push to the session branch, PR into `main`. Check with `npx tsc --noEmit -p .` and `npx vite build`.
