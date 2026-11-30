# Where's the Flying F*ck? — Hidden Object

Adult-humour hidden-object game (Web + Android via Capacitor). See the product spec for the full plan.

## Status
- **Phase 1 (done):** mascot concepts; Concept A chosen. Lab at `/?mascots`.
- **Phase 2 (done):** PixiJS v8 + pixi-viewport `GameCanvas` (pinch, inertia pan, wheel, WASD, double-tap, tap-vs-drag filter), Capacitor config, haptics service.
- **Phase 3 (done):** playable Level 1 (`src/game/office.ts`, `src/data/levels/level-01.json`): hidden F*ck behind a plant, 3 bonus targets, 5 decoys, +3s miss penalty with roast toasts, Fuck Radar (30s cooldown, narrowing), HUD, victory modal, synthesized SFX.
- Phase 4: main menu, level select, share flow, Android build (not started).

## Run
```
npm install
npm run dev
```
