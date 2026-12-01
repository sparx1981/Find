# Grumpy Pigeon design bible

The Flying F*ck is a city pigeon with a red neckerchief and very little patience. Each level gives it a distinct reaction to the scene. The expression and posture carry the joke.

## Character anchors

- Keep the squat white body (`#FFFFFF`), two-lobed crest, broad yellow beak and feet (`#FFD166`), and red triangular neckerchief with a side knot (`#E63946`).
- Use a warm dark outline (`#26201E`), flat fills and a few clear interior marks. At small sizes, the crest, beak and scarf should establish the identity before the pupils and fold lines are visible.
- Keep the humour dry. Vary the eyelids, gaze, beak angle, wing gesture and body lean. A new mood should change the outline as well as the face. Perching, hunching and short flight poses all work.

## Campaign variants

| Slot | Level | Variant | Direction | Artwork |
| --- | --- | --- | --- | --- |
| 1 | Office | Fed Up | Upright deadpan stare, flat beak, one grudgingly raised wing. | `pigeon-fed-up.svg` |
| 2 | IKEA | Sulking | Low hunch, tucked wings and a frown after a long showroom lap. | `pigeon-sulking.svg` |
| 3 | Portaloo Festival | Zero Fucks | Mid-air shrug, one wing extended and eyes already looking elsewhere. | `pigeon-zero-fucks.svg` |
| 4 | Airport | Over It | Weary side-eye, slack wing and a crooked beak after the delay. | `pigeon-over-it.svg` |
| 5 | Original Portaloo Queue | Last Straw | Forward flight, heavy brows and scarf streaming in the wake. | `pigeon-last-straw.svg` |

## Adding a level

1. Choose one reaction to the level’s situation. Sketch a pose that reads alongside the existing variants and keep the three signature colours.
2. Export standalone SVG artwork on the transparent `0 0 128 112` viewBox to `public/assets/mascots/`. Keep the usable art close to the bounds so the world’s 84 px sprite width stays comparable across variants.
3. Set `primary.artwork` in the level’s JSON. The scene and FIND panel resolve the same filename. Add the variant to the table and the `?mascots` lab.
4. Check the art in the FIND panel and in its actual scene at fit and at search zoom. Use the scene’s existing palette echoes and an occluder that leaves a recognisable portion of the pigeon. Keep a visible part within the primary hitbox and verify that a tap registers a win.

## Bonus finds

Give each level three objects the pigeon might carry, steal or leave behind. Use props specific to the scene and give each one a distinct silhouette. The FIND panel uses the same illustration as the scene.

| Level | Bonus finds |
| --- | --- |
| Office | Cold coffee, stolen biscuit, resignation note |
| IKEA | Flat-pack nest kit, perch assembly tool, pocket meatball |
| Portaloo Festival | Muddy welly, backstage pass, spare earplugs |
| Airport | Luggage tag, emergency crumbs, rejected boarding pass |
| Original Portaloo Queue | Queue ticket, emergency roll, moulted feather |

Save the SVG in `public/assets/bonus/` and set `artwork` and `artWidth` on the bonus target in the level JSON. Match its target ID in the blueprint placement when the level uses one. Check the silhouette in the FIND panel and tap it in the scene to verify the hitbox.
