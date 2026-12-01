# "Where's the Flying F*ck?": current art rules (as implemented)

Purpose: hand this to a reviewer (e.g. Gemini) to suggest improvements. It describes what the code does
TODAY for Level 1 (the isometric office), the only level restyled so far. Target look: dense, flat-colour,
ink-outlined search-and-find book spreads (*Where's the Poo?*, *Where's Spidey?*) but with adult humour.
All art is procedural vector drawn in code (PixiJS v8 `Graphics`); there are no image assets except the mascot SVG.

## Tech constraints that shape the art
- World canvas is 4096 x 2732 px. On a phone the whole world is shown at about 0.3x ("fit"), and the player
  can pinch-zoom up to 4.5x fit. So detail must read at both scales.
- Everything is flat vector. Anything drawn per-frame must stay cheap; the static background is cached as a
  single texture while zoomed out, and drawn as live vectors when zoomed in.
- Hidden target: "The Flying F*ck", a small (about 84 px wide) white-winged mascot with red "F*CK" lettering,
  a yellow halo and sunglasses, partly hidden behind a plant. Bonus items are tiny props (a sad scrap of cloth,
  a tiny dumpster fire, a person reading a long scroll).

## 1. Projection and layout
- Axonometric: floor axes u (down-right) and v (down-left), each at 30 degrees from horizontal.
  screen_x = 2048 + (u - v) * 0.866 ; screen_y = -134 + (u + v) * 0.5 - z.
- Everything is placed in (u, v, z) floor coordinates and projected, so architecture runs on diagonals.
- Two back walls meet at a corner at the top centre: wall A runs down-right, wall B down-left. Outside the
  walls is a flat sky with an outlined skyline. The floor bleeds off the other screen edges.
- Y-sorting (painter's algorithm) by depth = u + v for all entities: desks, seated workers, standing crowd,
  props, landmarks. Foreground big plants and a cut-off desk are drawn last along the bottom edge.

## 2. Line work
- One monoline ink colour #181818 around everything (people, props, tiles, walls, foliage).
- Stroke width 5 world px (about 1.5 px on screen at fit zoom). Smaller details use 2.5-3.
- Round joins and round caps everywhere. No lineless shapes (except the faint carpet speckle).

## 3. Colour and shading
- 100% flat fills. No gradients, no blur, no textures except flat outlined patterns.
- Scene palette: ochre carpet (#E3C987 / #D6BB76 checker with outlined diamond motif), teal walls
  (#8FD3C9 lit, 20% darker on the shaded wall), bold orange desks (#F5A54E top / #DF7F2A / #B35F1C),
  purple sofa, green and blue bins, red giant stapler, pastel sky (#BFE3F5).
- Boxes use three flat shades: top (lightest), left face (about 82%), right face (about 68%).
- Shadows: flat black ellipses at 18% alpha under every character and large prop. Glass is 22% alpha pale blue.
- Clothing palette: white, pale blue, pink, mint, yellow, lilac, dark navy, slate, peach, orange plus bright accents.

## 4. Characters (all drawn by one generator)
- About 124 px tall at scale 1 (crowd uses scale 0.78-1.3, slightly bigger lower on screen for depth).
- Head radius 29 px (about 47% of body height). Round head, C-shaped ears, thick outline.
- Eyes: either two black dots, or white circles with black pupils looking in random directions (55% of people).
- Eyebrows (5 types: none / angry / worried / suspicious / raised), mouths (open with pink tongue, smile, flat, smirk), pink cheeks 45%.
- 8 hair styles (short cap, long, afro, bald, bun, curly tufts, mohawk) in natural colours; 8% wild colours (green, pink, blue, purple).
- Skin: 6 tones. Outfits: shirt, suit with tie, dress, hoodie, hi-vis, lab coat, striped jumper. Optional lanyard + badge.
- Accessories (random): round glasses, shades, cap, headphones, party hat, chef hat, pirate bandana, bowler,
  moustache, beard, clown nose + wig. Props held: coffee cup, paper, box, megaphone, cake.
- Poses: stand, walk, wave, cheer, carry, phone, point, sit, sleep, cry. Limbs are thick round-capped strokes with mitten hands.
- Special: a superhero with a red cape; a crying man in a suit; sleeping workers at desks.

## 5. Crowd composition
- About 600+ characters. Seated workers at jittered diagonal desk rows; the rest are:
  - 70 clusters of 6-9 overlapping people (overlap about 20-40%),
  - queues of 4-6 (coffee machine, printer, water cooler),
  - about 26 micro-stories of 2-4 people (high-five, gossip, boss watching someone carry boxes, conga line, couple,
    argument, hangover with party hat, superhero + clown),
  - rings of cheering people around landmarks (birthday cake, stapler, tree, etc.),
  - 90 uniformly scattered strays.
- Desks are NOT on a perfect grid: positions are jittered +-25 px and alternate rows are offset.

## 6. Landmarks (oversized props, 3-5x a person)
- Giant red stapler, giant potted tree with fruit, giant filing-cabinet tower, giant water cooler with glowing jug,
  four-panel colourful video wall, plus a birthday cake with candles ("HAPPY BIRTHDAY KAREN (nobody knows who Karen is)").
- Architecture: glass-walled meeting room with oval table and attendees, kitchenette with counter/fridge/cabinets,
  lounge with sofa, ping-pong table, vending machine, recycling bins, wall TV showing a bar chart.

## 7. Density and micro-detail
- Floor: 160 px tiles with 35%-alpha outlines, alternating colour, outlined diamond motif on half the tiles, small cracks.
- About 500 pieces of litter: paper balls, cups, coffee spills, confetti, cables, footprints.
- Walls: wainscot slats, rail, ceiling pipe with brackets, posters, bookshelf with coloured spines, windows with blinds and pigeons.
- Skyline: outlined buildings with lit windows and tiny waving people.
- Ambient animation: toaster smoke, pigeons flapping, mascot gently bobbing.

## 8. Gameplay-driven rules
- The hidden target must be findable but not obvious: it sits partly behind a plant in the meeting room; only a wing and a bit of red lettering show.
- Decoys (5) are tappable gags that do not penalise: coffee machine foam, laptop-guy shake, printer paper spray, pigeon flying off, TV blue screen.
- Wrong taps cost +3s and show a sarcastic roast. A "find panel" (red rounded box with icons for the mascot and 3 bonus items) sits top-left.

## 9. Humour layer
- Adult office/everyday chaos. Satirical, innuendo-level, no nudity or slurs. Signs and background gags carry jokes
  (e.g. "WHO STOLE MY YOGHURT??", "RECYCLING (LOL)", a man crying by the window, a couple by the printer).

## What I (the implementer) think is still missing, for the reviewer to challenge
1. Camouflage fairness: props and clothing do not yet deliberately echo the mascot's colours (white, red, yellow) or its rounded winged silhouette.
2. Windows/facades with tiny story vignettes inside (the Dutch-city page) are absent; walls are still plain flat panels.
3. Large surfaces (carpet, walls) could carry more hand-drawn pattern variety so no 200 px patch looks empty.
4. People are mostly front-facing billboards. Books show many angles (backs, profiles, bird's-eye heads).
5. Little visual hierarchy: nothing tells the eye where to look first (books use a winding path, colour zones, one hero landmark).
6. Head size and limb proportions may be too uniform; books vary character scale and silhouette more.
7. Levels 2-4 (IKEA, airport, portaloo festival) are still in an older, sparser, non-isometric style.

## Request to the reviewer
Please suggest concrete, implementable changes (parameters, ratios, palettes, composition rules or new element types) that
would move the output closer to a hand-inked commercial search-and-find spread. Prefer rules that can be applied
procedurally in code, and call out anything that conflicts with the flat-vector, performance-limited setup above.

---
## Changelog: Gemini round 2 directives applied (supersedes numbers above where they differ)
1. **Two-tier ink:** silhouettes 3.5 px, interior detail 1.75 px (`INK_OUTER`/`INK_INNER` in `characters.ts`, `LW`/`INNER` in `iso.ts`). Colour `#181818`, round caps/joins.
2. **Character generator:** 5 asymmetric head shapes (oval, pear, square-jaw, round-cheek, tall-bean) + random tilt +-12 deg;
   facing FL/FR/BL/BR with features offset 6 px toward the facing side; 38% of the crowd faces away (full back-of-head hair,
   backpacks or jacket vents, no face). Tapered polygon sleeves/trousers with bent elbows/knees; 3 builds (slim 0.85 / regular 1 / stocky 1.22 width).
   Novelty hats (party, chef, pirate) now 2.5% total; everyday accessories: glasses 20%, shades 7%, cap 9%, headphones 7%, moustache 6%, beard 5%.
   Rolled sleeves (40% of shirts), blazers, striped shirts (red/white, 10%), held props: cup, paper, clipboard, laptop, box.
3. **Organic primitives:** boxes/walls drawn with rounded corners and edges bowed by a deterministic +-2 px (shared edges stay consistent);
   plants and the giant tree are scalloped overlapping leaf clusters with vein lines.
4. **Zoned floors and density:** ochre bullpen (carpet tufts), teal/cream checkerboard kitchen + print area, terracotta/teal diamond lounge rug.
   About 900 characters (105 clusters x ~8 at 30% tighter spacing, 120 strays, queues, stories) plus 150 mid-size clutter items
   (swivel chairs, open boxes, paper stacks, floor plants, cable tangles).
5. **Camouflage + vignettes:** 42 props echoing the mascot (white paper airplanes, some airborne with shadows; red/white mugs; yellow sticky-note bursts;
   plus striped shirts). Five wide windows (4 on wall B, 1 on wall A; wall A has little visible length) with tiny 40 px vignettes
   (waving neighbours, watering a plant, slow dance, cat + owner, tiny meeting), baked into the cached background.

---
## Changelog: Gemini round 3 ("V5 bible") applied to Level 1
Config: all tunables now live in `src/game/style.ts` (`LevelStyleConfig`, `OFFICE_STYLE`); `characters.ts`, `iso.ts` and `engine.ts` read it,
so Levels 2-4 can reuse the engine with their own config + scene painter (their themes are NOT migrated yet).
- **Ink:** 3.5 px silhouettes / 1.75 px interior, `#181818`, round caps/joins. Mipmaps requested on the baked static texture
  (`autoGenerateMipmaps`) via `generateTexture`; the texture is swapped for live vectors when zoomed past 1.9x fit.
- **Projection:** 30 degree axonometric plus a 2.5 degree outward splay on vertical edges (`P(u,v,z)` in `iso.ts`); a cubic Bezier S-curve walkway
  (bottom-left to top-right) is kept clear of crowd/desks (55 px), with 44 directional walkers, footprints and dropped papers.
- **Floors:** ochre bullpen with tufts/scuffs, teal/cream checkerboard kitchen + print hub, terracotta/teal diamond rug in the lounge.
- **Characters:** head radius 22 (35%), 7 px neck, collars/lapels/ties/belts/pockets, 3 builds, scale 0.82-1.18, tilt +-12, hair as a separate larger outer mass
  (1.15-1.35x) with fringe and strand lines. 6 facings (FL/FR 50%, L/R profile 15% with protruding nose, BL/BR 35%); 3/4 eyes/ears 18% low, outlined 3/4 nose
  (4 types). 8 coherent expression presets (eyes 68% dots / 20% line / 12% sclera). Clothing patterns (pinstripe/plaid/dots) on 25% of shirts and hoodies,
  asymmetric arm angles, novelty hats 2.5%.
- **Shadows:** flat directional shadow swept down-right, filled with a darkened tint of the floor zone colour (no grey alpha); crisp shoe soles.
- **Comic marks:** `))` motion arcs by waving hands, sweat drops + `!` on panicked faces, steam over cups, `!` / `?` in the meeting room argument.
- **Architecture:** extruded 20 px wall caps, pillars between windows, 4 ceiling banners, 5 windows with 40 px vignettes, open-cutaway glass meeting room
  (small oval table, sleeping + arguing attendees), woodgrain/drawer seams/handles/coffee rings on every desk with dual monitors, keyboard, mug, folders;
  sofa seams, tower labels + sticking-out papers, cooler vents + warning sticker, 6-tile video-call wall, stitched beanbags + cluttered coffee table.
- **Foliage:** double-layer scalloped canopy (silhouette outline pass, 3 flat greens, U-shaped interior arcs).
- **Hero arena:** glass meeting room + cake + giant stapler ringed by 130 spectators; ping-pong table with 25 spectators.
- **Density:** about 1000+ characters; after placement every 256x256 sector with fewer than 12 characters is topped up with a micro-cluster.
- **Camouflage:** striped shirts 2.5%; red blazers, yellow sweaters and white hoodies with red print about 7%; 44 echo props.
- **HUD:** FIND panel and Radar button use a 4 px white sticker border with a 3 px ink outline. Camera may pan +220 px past the top/left edges when zoomed in (>0.4x).
- **Not done / deviations:** desk rows themselves are not curved (only kept off the walkway); paper-airplane motion lines; kitchen checker uses teal/cream
  (not the #FFFFFF/#D8E2E8 pair); pattern rate applies to shirts/hoodies only.

---
## Changelog: Gemini round 6 ("human-drawn" gap)
- **Ink:** warm charcoal `#26201E`; silhouettes 2.2 px, interior detail 1.25 px (was `#181818`, 3.5 / 1.75), so dense overlaps stay crisp.
- **`inkLineTo` / `inkLine` (iso.ts):** straight edges are subdivided every ~22 px with a seeded perpendicular wobble (+-1.2 px, endpoint-deterministic so shared edges match).
  Used by all iso boxes/walls/windows/signs (via `inkPath`) and by decoration lines on desks, cabinets, vents, seams. Not applied to the 160 px floor-tile outlines (performance).
- **Anatomy:** skin-toned mitten hands with a thumb and notch emerging from distinct cuffs; angled sneakers with sole line and laces; torsos are curved
  S-bend polygons with up to +-8 deg lean, shoulder tilt, varied hips and waist; hair has a back layer wrapping the skull, temple locks and stray flicks;
  facial features tightened around the nose bridge (eyes +-6.5, mouth 12.5).
- **Meeting room / props:** 14 seated workers in swivel chairs around the oval table, laptops, mugs, bar-chart handouts and papers on the table,
  a presenter at a free-standing whiteboard; giant stapler with metal staples, brand stamp and a paper jam; purple sofa with seams, wrinkles, throw pillows
  and someone napping across it; the floating text labels are now outlined cardboard/wooden signs on sticks, stands or ceiling cords.

---
## Round 7: character reset (workbench first)
`public/character-workbench.html` is a standalone page (open the file directly, or `/character-workbench.html` under `npm run dev`) that draws 24 characters at
240 px with a modular cubic-Bezier SVG path library (no circles/rects for body parts): 6 head templates, 6 two-layer hair styles (back layer behind the body,
front layer wrapping the forehead; curls are a scalloped cloud), tapered smooth limbs with skin mitten hands + thumb, tailored torsos (sweater, shirt,
jacket, dress, scarf), angled sneakers/loafers/boots with white soles, and 10 pose rigs (walk mid-stride, hands in pockets, leaning, arms crossed, coffee,
carrying a box, chatting, walking away, over the shoulder, seated/slumped). Ink `#231F20`, stroke = head width / 30 (interior = 2/3 of that),
eyes 80% tiny dots (4.5% of head width) / 20% arcs, eye+nose line 57.5% down the head, face cluster offset 15% toward the facing side.
Not yet integrated into the PixiJS engine.

### Workbench pass 2
Profile heads now use a dedicated Bezier contour (protruding button/hook nose, mouth notch, one dot eye near the bridge, ear slightly behind centre);
dot eyes 5.8% of head width; arc-eyed faces have no brows and +15% feature spacing; bolder/wider mouths incl. open D-smile with tongue and toothy grin;
darkest skin `#8D5836`; leaning pose head max 8 deg with visible neck; crossed-arm elbows pushed ~15% past the torso edge; back views get a backpack (35%),
draped hood (25%), collar flaps + seam (25%) or low ponytail / hair clip (15%); wavy hair front has an asymmetric side-part dip and loose strands past the cheek.

---
## Round 7b: Bezier character library ported into the game (Level 1)
- Old `src/game/characters.ts` retired. `src/game/bezierChars.ts` is GENERATED from `public/character-workbench.html` by `scripts/gen-bezier-chars.py`
  (the workbench stays the source of truth for the look).
- `src/game/charSprites.ts`: at level load, 72 deterministic variants (all 10 poses; 3/4 ~50%, profile ~15%, back ~35%; 8 camouflage-echo outfits in
  `#FFFFFF` / `#E63946` / `#FFD166`) are rasterised once into ONE 3500x1632 atlas (250x272 cells, `autoGenerateMipmaps`). The crowd is plain Sprites
  (`scale.x = -1` mirroring, 0.85-1.15 scale jitter, y-sorted by `u + v`) plus a tinted directional shadow sprite (darkened floor-zone colour, ~35 deg down-right).
  Game sprites are baked with 1.9x thicker ink than the workbench so lines survive on small screens.
- Backpack on back views is drawn after torso AND arms. Meeting Room 3 has 12 swivel chairs with the seated/slumped rig; the sofa napper is now a normal 124 px
  slumped character with 3 seated characters on the cushions.

---
## Round 8: zero-repetition crowd + engine/level split
- The 72-sprite pool is gone. Every static character is generated from its own seed (1,300-1,500 per level), rendered via SVG->canvas, y-sorted
  and baked with the rest of the static world into a 4x3 grid of 1024x1024 mipmapped tiles (tiles are 1 texel per world px, so 4.5x zoom is a little soft).
- Archetypes: average / stocky / tall_lanky (1.15x) / elderly (hunch, grey/white hair, cane) / child (0.65x, bigger head); accessories: round / thick / sun
  eyewear, beard / moustache / goatee, beanie / cap / headscarf / bald-with-tufts. Neighbours never share shirt colour, hairstyle or pose.
- `src/engine/` is generic; `src/levels/` holds `SceneBlueprint`s. Level 1 (office) is a blueprint; Level 2 (IKEA) was rebuilt on the same engine.
