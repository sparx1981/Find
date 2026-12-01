# Art & humour style guide

Goal: the same *feel* as the reference books (docs/style-reference), but with an adult sense of
humour. Own art, own characters, own jokes. We take the **approach**, never the actual artwork.

## Visual traits to match
1. **Density.** Hundreds of tiny characters per scene. Almost no empty floor: every gap has a
   person, prop, pet, puddle or piece of litter. (Our current Level 1-4 are far too sparse.)
2. **Characters.** Flat cartoon people: big round head (about 40% of body height), simple dot
   eyes, tiny mouth, mitten hands, thick dark outline, varied skin tones / hair / glasses / hats.
   Many poses: waving, carrying, sitting, running, falling, asleep. Never all upright.
3. **Palette.** Saturated, unified per scene (blue pool, orange racetrack, navy space), with
   warm yellow / red / purple accents on characters so they pop off the background.
4. **Camera.** Oblique / isometric top-down angle (see supermarket, Dutch city). Buildings and
   shelves are drawn as 3-D blocks with visible tops and sides, forming lanes.
5. **Landmarks.** 2-4 oversized props per scene (giant lollipop, windmill, rocket, big pie chart)
   so the eye has places to rest and the player can navigate ("it's near the windmill").
6. **Detail rewards zoom.** Windows with tiny scenes inside, shelves with readable products, signs
   with jokes. Zoom 4.5x should always show something funny.
7. **Outline & texture.** Consistent ~3px dark outline, light halftone/hatch texture on large
   fills, small confetti / litter dots on floors.
8. **"Find" panel.** Each level shows a rounded coloured panel with a one-line blurb and icons
   for the targets (our HUD checklist should adopt this look).

## Humour (adult)
- Scenarios are grown-up chaos: Monday office, IKEA arguments, delayed flights, festival loos,
  family Christmas, Black Friday stampede, brunch, A&E on a Friday night, tech afterparty.
- Background gags in every scene: awkward office romances, someone crying in a stairwell,
  passive-aggressive notes, a stag do gone wrong, a man proposing in the wrong queue, etc.
- Keep it satirical / observational, innuendo-level. No nudity, no slurs, nothing targeting
  real people or protected groups, so Google Play content rating stays at "Mature 17+" at worst.
- Written copy (roasts, decoy messages, find-panel blurbs) is where most of the swearing lives. Follow the [background comedy rules](ART_BIBLE.md#3-background-comedy) for discoverable, hand-placed visual gags.
- The Grumpy Pigeon carries the joke through expression and posture. See the [Mascot Design Bible](MASCOT_DESIGN_BIBLE.md).

## Restyle status
- **Level 1 (office): done, now isometric** (`src/game/iso.ts`, `themes/office.ts`; follows `ART_DIRECTION_SPEC.md`). Static background is cached as a texture while zoomed out for speed. Shared character generator (`src/game/characters.ts`), oblique 3-D blocks (`block()` in `common.ts`), 450+ y-sorted characters, litter, landmarks (giant pie chart, birthday cake) and background gags, plus the HUD "find" panel.
- **Levels 2-4: still the old sparse look.** Roll out once Level 1 is approved.

## Round 2 learnings (Level 1)
- Giant landmarks (3-5x a person) fix "too many small desks": stapler, tree, filing tower, water cooler, video wall.
- Cluster the crowd (6-9 overlapping figures), form queues, and add 2-4 person micro-stories.
- One bold base colour scheme (ochre carpet, teal walls, orange desks) with bright accents on people.
- Expressive faces (eyebrows, tongues, varied pupils) and costume hats do more for personality than extra people.

## Isometric scene recipe (used by Level 1, reuse for 2-4)
1. Pick floor axes u (down-right) and v (down-left) via `iso.ts`; place everything in (u, v, z), not screen px.
2. `drawBase`: sky/outside, floor tiles with outlined details, walls, then a y-sorted `items[]` list keyed by `u + v`.
3. Set `absolute: true` on the theme and derive decoy/bonus visuals from their hitbox (`unproject`).
4. Compute level JSON hitboxes by projecting the chosen floor points (same constants as `iso.ts`).

## What to do next (restyle backlog)
1. Redraw people with the shared character generator (bigger heads, more poses, accessories).
2. Raise crowd count from ~110 to 500+ per level and fill empty floor with props/litter.
3. Add oblique 3-D block buildings / shelves instead of flat rectangles.
4. Add 3 landmarks and a "find" panel to every level.
5. Consider pre-rendering each scene to a texture (RenderTexture) for performance at that density.
