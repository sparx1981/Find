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
| 6 | Chaotic Family Christmas Dinner | Family Photo | Squared shoulders and a flat stare straight into the camera. | `pigeon-family-photo.png` |

## Adding a level

1. Choose one reaction to the level’s situation. Sketch a pose that reads alongside the existing variants and keep the three signature colours.
2. Export a transparent 8:7 canvas as an SVG or PNG to `public/assets/mascots/`. Keep the usable art close to the bounds so the world’s 84 px sprite width stays comparable across variants.
3. Set `primary.artwork` in the level’s JSON. The scene and FIND panel resolve the same filename. Add the variant to the table and the `?mascots` lab.
4. Check the art in the FIND panel and in its actual scene at fit and at search zoom. Use the scene’s existing palette echoes and an occluder that leaves a recognisable portion of the pigeon. Keep a visible part within the primary hitbox and verify that a tap registers a win.

## Bonus birds

Give each level three supporting birds unique to that level. Choose distinct outlines and attitudes within each trio so players can distinguish them in the FIND panel and at search zoom. Reserve the red neckerchief for the main Grumpy Pigeon.

| Level | Bonus birds |
| --- | --- |
| Office | Commuter Pigeon, Furious Robin, Comic Grump |
| IKEA | One-Footed Sulker, Puffed-Up Fancier, Geometric Heckler |
| Portaloo Festival | Dismissive Wing-Waver, Snooty Parakeet, Violet Show-Off |
| Airport | Shouting Gull, Suspicious Magpie, Scruffy Eye-Roller |
| Original Portaloo Queue | Brooding Crow, Glaring Goose, Cut-Paper Protester |
| Chaotic Family Christmas Dinner | Paper-Crown Jackdaw, Judgemental Woodpigeon, Pudding-Watching Starling |

Use the approved concept art as the production reference. Preserve its pose, plumage, expression and silhouette when preparing transparent cutouts. Compare the crop against the approved design at FIND panel size. Save the SVG or PNG in `public/assets/bonus/` and set `artwork` and `artWidth` on the bonus target in the level JSON. Match the target ID in the blueprint placement when the level uses one. Check the silhouette in the FIND panel and tap the bird in the scene to verify the hitbox.

Use a subtle, level-specific tint on the four in-world search sprites. Keep original reference artwork in the FIND panel. The recurring pigeon and three bonus birds are the only interactive search targets.


## Search visibility

Every primary and bonus bird must have at least 70% of its painted silhouette visible inside the playable world. Measure artwork opacity and the actual hiding-prop mask. Transparent margins do not count. Keep props in their authored positions and preserve the bird's authored position when it meets the rule. Use surrounding colours and clutter to tune search difficulty. The threshold lives in `MIN_BIRD_VISIBILITY` in `src/engine/birdVisibility.ts` so playtesting can compare alternatives.
