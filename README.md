# Where's the Flying F*ck? — Hidden Object

Adult-humour hidden-object game (Web + Android via Capacitor). See the product spec for the full plan.

## Status
- **Phase 1 (done):** mascot concepts; Concept A chosen. Lab at `/?mascots`.
- **Phase 2 (done):** PixiJS v8 + pixi-viewport `GameCanvas` (pinch, inertia pan, wheel, WASD, double-tap, tap-vs-drag filter), Capacitor config, haptics service.
- **Phase 3 (done):** playable Level 1 (`src/game/office.ts`, `src/data/levels/level-01.json`): hidden F*ck behind a plant, 3 bonus targets, 5 decoys, +3s miss penalty with roast toasts, Fuck Radar (unlocks after 3 minutes of active searching, 30s cooldown, narrowing), HUD, victory modal, synthesized SFX.
- **Campaign:** 25 playable levels with spoiler-free scene previews and best times, stars, and individual bonus-bird progress saved on the device. Each replay changes the bird locations among vetted hiding spots. The five newest levels also alternate between two groups of locations.
- **Next:** restyle all scenes to match the reference books (see `docs/STYLE_GUIDE.md`, `docs/style-reference/`).

## Run
```
npm install
npm run dev
```

Open `/?test` to jump into any playable level without earning campaign stars first.

## Android
```
npm run android:sync   # build web + copy into android/
npm run android:open   # open in Android Studio (needs Android Studio + JDK 21)
npm run android:run    # run on a connected device / emulator
```
Set `VITE_PLAY_LINK` at build time to change the link in the share text.
