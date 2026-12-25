# Art Bible: Permanent Art Engine Specification

Governs every level of *Where's the Flying F\*ck?* (in-game text uncensored; title / store text "F\*ck").
The [Mascot Design Bible](MASCOT_DESIGN_BIBLE.md) defines the Grumpy Pigeon and its per-level variations.

Reference photos: `docs/style-reference/`. Look: hand-inked *Where's the Poo? / Where's Spidey?*.

## 1. Universal hooks (`src/engine/`, set per level in the `SceneBlueprint`)
- `environmentMode`: `'walled'` (0/1/2 optional isometric walls, 20px caps, pillars, cutaway interiors), `'open'` (curved Bezier zone boundaries via `FloorZone.shape`), `'floating'` (no floor/ground shadows, `crowdConfig.rotationRange: [minDeg, maxDeg]`, arbitrary backdrops).
- Crowd modifiers (`crowdConfig`): `shadowMode`, `submergedRatio`, `rotationRange`, `archetypeWeights`, and `heldProps` guide placement. `biome` selects the painted wardrobe and props. The everyday pack fills gaps in themed packs.
- Blueprint knobs: `camouflageCount` (default 40; 0 if the level paints its own), `densityWall` (margin where the density pass starts; lower for side rooms).

## 2. Hard invariants (enforced in `src/engine/worldRenderer.ts`)
1. **Seeded sprite baking.** Give each character a unique seed and bake the scene into 4×3 mipmapped 1024×1024 tiles. Cycle through the combined eligible packs evenly. Keep repeat silhouettes at least 260 px apart, or 160 px apart with opposite mirroring when no silhouette clears 260 px. Dark ink and skin are preserved during clothing recolouring. Each biome has its own tops and bottoms in `WARDROBES` (`spriteVariants.ts`), so garments take separate theme colours; uniforms opt out with `preservePalette`.
2. **256×256 crowd coverage.** Walkable sectors have optional crowd targets after set dressing. A typical campaign venue targets two indoors or three outdoors. Busy venues may use a higher crowd budget than a room at home. The Office targets two per sector and caps its cast at 360. Use staging, clear aisles and prop clusters to control the rhythm of the scene.
3. **No blank surface > 40px.** Large primitives use `inkLineTo` / `inkPath` (#26201E, 2.2px outer, 1.25px inner); `isoBox` adds inset panel + seam lines automatically on faces > 40px.
4. **Camouflage echoes.** 35-45 biome props/outfits in #FFFFFF / #E63946 / #FFD166 with a rounded-wing silhouette (`engine/camouflage.ts` plus crowd camo outfits).
5. **HUD pan margin.** `style.panMargin` >= 220px top/left when zoomed in.

Keep regular floor actors at least 62 world-screen pixels apart. An intentionally staged pair may use 26 px. Every floor actor has at most three neighbours within 110 px. Give furniture and small objects space and leave walkways clear. Spacing and target clearance take priority over sector counts.

## 3. Background comedy

- Author at least three distinct vignettes in different search areas. Give each a setup, an action and a reaction players can read from the characters' poses, gazes and props. Hand-place each scene once. The engine's repeated crowd micro-stories provide background activity.
- Use adult observational humour that belongs to the setting. Think petty bureaucracy, awkward relationships, rip-off prices, late-night regrets and mild innuendo. Show the joke visually first. A short sign or receipt can add a second beat at search zoom.
- Bawdy gags can show fully clothed adults flirting, kissing or getting caught in an intimate moment. No nudity. Use a clear visual beat such as a door opening, a guilty scramble or a witness trying very hard to look elsewhere. The setup and reaction should explain the joke at search zoom.
- Adult toys such as dildos, vibrators and novelty handcuffs can occasionally feature as props in a fully clothed gag. Build the punchline around a surprise reveal, a mix-up or a deadpan reaction. For example, an open suitcase at airport security reveals fuzzy handcuffs and the traveller immediately points at their partner.
- Keep the action at crowd scale. At map fit, it should sit naturally among the people and clutter. At search zoom, the gag should read without tapping. Save the brightest accents and strongest silhouettes for the level's landmarks and search cues. Leave breathing room around targets and their hitboxes.
- Mark standalone jokes that read on a single standing sprite with `backgroundGag: true` in the sheet sidecar. Each tagged design is used at most once per scene, with at most one gag per map area. Use the original painted colours for their visual clues.
- Give the humans their own range of stressed, irritated and checked-out expressions. Use tired, impatient or detached faces for everyday background action, with occasional surprise or amusement where the joke calls for it. Keep Grumpy Pigeon's costume and expressions recognisable.
- Stage each vignette with the shared sprite cast, depth-sorted props and natural prop scale. Pick locations players are likely to pass while searching, including quieter corners.

Examples for tone and staging

| Setting | What the player stumbles upon |
| --- | --- |
| Office | A manager presents a chart titled “Mandatory Fun” to two people quietly inching their chairs toward the door. |
| IKEA | Two adults argue over a flat-pack manual while one uses the unfinished chair as a drinks table. |
| Festival | Someone drops a £9 pint. Their mate holds a moment of silence while a third person takes a photo. |
| Festival campsite | Two adults emerge from the same single-person tent and theatrically pretend to meet for the first time. Their friend holds up the boots they left outside. |
| Office supply cupboard | A colleague opens the door on two fully clothed adults kissing. All three immediately reach for the same ream of paper. |
| Airport | A traveller puts on three jumpers at the bag sizer while their partner holds the empty case with both hands. |
| Portaloo queue | Someone guards the front of the queue while their mate has vanished. A person three places back is taking minutes. |

## 4. Character likeness and scene readability

Use the D–I reference and the biome sheets to check props, gestures, silhouettes and skin tones at native size and phone zoom. Review palette shifts and cutout edges in the character workbench. Keep 5% of seeded outfit variations available for mascot palette echoes.

Check legibility and layer placement on the actual baked level. Mount signs on opaque, contrasting surfaces and align their baseline to the projected edge of the surface. Keep prop footprints consistent with their art. Spot-check tents, benches, doors and tile seams at search zoom for severed or floating silhouettes. Use the seat-placement helper to anchor hips on the cushion, align knees to the open side and keep shoes at floor height.

Plan the scene in three scales: large landmarks and usable rooms or routes, medium groups with a reason to stop there, and small objects belonging to those groups. Put furniture and its surface contents down before raising the crowd budget. Place queues and spectators at the feature they use, and keep visible approaches between them. Review the [campaign layout audit](SCENE_LAYOUT_AUDIT.md) for the reference comparison and level examples.

The [search-and-find study](SEARCH_DESIGN_RESEARCH.md) sets campaign benchmarks for camouflage, touch accuracy and blind timing. A fresh layout must keep at least 70% of each bird visible and give the same identifying artwork in the clue panel. Wrong-tap jokes must never signal proximity.

## 5. Mandatory self-audit before any level is "done"
- [ ] Every walkable room / side room / corner is populated (screenshot the corners; no Level-2-style empty showrooms).
- [ ] `blocked` rects cover occupied footprints and narrow edge clearances. Leave walkable room areas available to the crowd.
- [ ] At least three distinct comedy vignettes are visible in different areas. In a search-zoom playtest, each reads without a tap and leaves nearby targets clear.
- [ ] Held props scaled naturally against the body.
- [ ] Every large counter, table and landmark has 1.25px interior ink and micro-props.
- [ ] Characters come from a biome sprite pack or everyday fallback. Verify ink and skin survive recolouring, with floor anchors and authored seats aligned.
- [ ] Crowd density fits the setting, props tell the story of each activity, and clear walkways connect them.
- [ ] `tsc`, `vite build`, and a playthrough pass.

## Cutaway venue kit

Build rooms, seating, counters, stalls and streets from `venue-kit.ts` and `venue-props.ts`. Full-height walls go on the two back planes, `lowWall` on the near sides. Mount lettering with `plaque` or `ctx.mounted` so it sorts with its host. Dress every room, then the ground outside the building to the edge of the map.

### Dressing quiet areas

`dress` in `src/levels/venue-dressing.ts` fills the gaps of an existing scene with tables, picnics, stalls, joke signs and small stunts. Positions are percentages of the picture. It only places a group where the whole group fits on walkable floor and clear of every hiding spot. Use `only` to stay on one storey, and `outside` with `keep` for ground beyond the walkable polygon. Readers stand at the ends of a sign, never in front of it.

## Painted scenery (no flat stand-ins)

Vehicles, furniture, creatures, people-like gags, trees, windows, doors and other things a player reads as an object are painted sprites, in the same inked style as the characters. Plain vector drawing is for architecture, floors, counters, signs and tiny details.

- Add the picture to a sheet in `art/props-raw/`, register it in `scripts/prop-sheets.json`, and run `python3 -I scripts/slice-props.py`.
- Draw it with `drawProp`, or `drawFacing` for flat windows and doors on a wall.
- Iso-aligned objects are painted over a blocked-out reference sheet so their angle and footprint match the scene.
- Check each new sprite at search zoom, including that it does not cover sign lettering.
