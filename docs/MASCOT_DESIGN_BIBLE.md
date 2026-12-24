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
| 5 | Black Friday Electronics Stampede | Price Check | He leans into the aisle with a flat, suspicious stare. | `pigeon-black-friday.svg` |
| 6 | Chaotic Family Christmas Dinner | Family Photo | Squared shoulders and a flat stare straight into the camera. | `pigeon-family-photo.png` |
| 7 | Sunday Brunch in Shoreditch | No Substitutions | Low, beak out, with his wing pulled in like a folded menu. | `pigeon-brunch.svg` |
| 8 | Panto Dress Rehearsal Backstage | Behind You | He looks over his shoulder with the crest pushed up in alarm. | `pigeon-panto.svg` |
| 9 | A&E Waiting Room on a Friday Night | Still Waiting | He stands square, eyes half shut, pretending he has all night. | `pigeon-waiting-room.svg` |
| 10 | Tech Conference Afterparty | Hard Pass | One wing stops the pitch before it begins. | `pigeon-tech-party.svg` |
| 11 | Last Spin at the Launderette | Spin Cycle | Hunched, wings braced, with one eye measuring the next spin. | `pigeon-launderette.svg` |
| 12 | Feeding Time at the Aquarium | Dry Side Only | He stretches his neck toward the glass and keeps his feet planted. | `pigeon-aquarium.svg` |
| 13 | Wedding Reception at Table Nine | Seating Objection | He cranes around the table plan and positively refuses to smile. | `pigeon-wedding.svg` |
| 14 | Midnight Supermarket Sweep | Unexpected Item | He plants a foot on the scale and waits for the alarm. | `pigeon-supermarket.svg` |
| 15 | Platform Change, Again | Wrong Platform | He twists back, lifting a wing at the latest platform announcement. | `pigeon-rail.svg` |
| 16 | Private View at the Modern Art Gallery | Conceptual Disapproval | He peers through lowered lids at a plinth and pulls back his head. | `pigeon-gallery.svg` |
| 17 | January at the Gym | Last Rep | He braces with his scarf tucked in and one wing refusing the next rep. | `pigeon-gym.svg` |
| 18 | Car Boot Sale in the Rain | Cash Only | He angles his beak down as if weighing a very poor offer. | `pigeon-car-boot.svg` |
| 19 | Tattoo Convention Regrets | No Regerts | He reads the stencil sideways, drawing one wing back. | `pigeon-tattoo.svg` |
| 20 | Orbital Departures | Ground Control | He banks forward with his scarf streaming and a last, unimpressed glance. | `pigeon-spaceport.svg` |
| 26 | Pub Quiz Night | Final Answer | He leans in with one wing cupped round his beak, whispering the wrong answer. | `pigeon-pub-quiz.svg` |
| 27 | Hen Do on the Pier | Bride’s Maid of Dishonour | He braces against the sea breeze, scarf flapping, wings folded in disgust. | `pigeon-hen-do.svg` |
| 28 | Kebab Shop at 3am | Extra Chilli | He hunches low with his beak open, guarding a chip nobody offered him. | `pigeon-kebab.svg` |
| 29 | Speed Dating Disaster | Not My Type | He has turned his back and is peering over one shoulder, unimpressed. | `pigeon-speed-dating.svg` |
| 30 | Nightclub Toilets | Cubicle Four | He strains with eyes screwed half shut and both feet planted. | `pigeon-club-toilets.svg` |
| 31 | Karaoke Night | Encore, My Arse | He throws his head back and belts out a note only dogs deserve. | `pigeon-karaoke.svg` |
| 32 | Casino on Payday | Poker Face | He sits dead still with eyes narrowed and one wing covering his cards. | `pigeon-casino.svg` |
| 33 | Halloween House Party | Boo, Arseholes | He rears up with both wings spread like the world’s worst ghost. | `pigeon-halloween.svg` |
| 34 | Bingo Hall Riot | Two Fat Pigeons | He puffs himself up as wide as he goes, daring anyone to call his number. | `pigeon-bingo.svg` |
| 35 | Walk of Shame, Sunday 8am | Never Again | He slumps sideways with half-shut eyes and his scarf on backwards. | `pigeon-walk-of-shame.svg` |

## Adding a level

1. Choose one reaction to the level’s situation. Sketch a pose that reads alongside the existing variants and keep the three signature colours.
2. Export a transparent 8:7 canvas as an SVG or PNG to `public/assets/mascots/`. Keep the usable art close to the bounds so the world’s 84 px sprite width stays comparable across variants.
3. Set `primary.artwork` in the level data. The scene and FIND panel resolve the same filename. Add the variant to the table and the `?mascots` lab.
4. Check the art in the FIND panel and in its actual scene at fit and at search zoom. Use the scene’s existing palette echoes and an occluder that leaves a recognisable portion of the pigeon. Keep a visible part within the primary hitbox and verify that a tap registers a win.

## Bonus birds

Give each level three supporting birds unique to that level. Choose distinct outlines and attitudes within each trio so players can distinguish them in the FIND panel and at search zoom. Reserve the red neckerchief for the main Grumpy Pigeon.

| Level | Bonus birds |
| --- | --- |
| Office | Commuter Pigeon, Furious Robin, Comic Grump |
| IKEA | One-Footed Sulker, Puffed-Up Fancier, Geometric Heckler |
| Portaloo Festival | Dismissive Wing-Waver, Snooty Parakeet, Violet Show-Off |
| Airport | Shouting Gull, Suspicious Magpie, Scruffy Eye-Roller |
| Black Friday Electronics Stampede | Refund Robin, Doorbuster Crow, Warranty Wren |
| Chaotic Family Christmas Dinner | Paper-Crown Jackdaw, Judgemental Woodpigeon, Pudding-Watching Starling |
| Sunday Brunch in Shoreditch | Flat-White Finch, Toast Inspector, Tip-Jar Jay |
| Panto Dress Rehearsal Backstage | Cue-Sheet Chough, Dame’s Dove, Trapdoor Thrush |
| A&E Waiting Room on a Friday Night | Triage Tern, Clipboard Crow, Waiting-Room Wagtail |
| Tech Conference Afterparty | Pivot Pipit, Keynote Kestrel, Networking Nuthatch |
| Last Spin at the Launderette | Missing-Sock Sparrow, Lint-Trap Linnet, Delicates Dove |
| Feeding Time at the Aquarium | Kelp Curlew, Bubble-Count Bittern, Glass-Tapping Gannet |
| Wedding Reception at Table Nine | Best-Man Blackbird, Cake-Cutting Cuckoo, Bouquet Bunting |
| Midnight Supermarket Sweep | Reduced-Price Robin, Freezer Frigatebird, Bagging-Area Bluetit |
| Platform Change, Again | Platform Plover, Railcard Redpoll, Signalman’s Swift |
| Private View at the Modern Art Gallery | Curator’s Corvid, Plinth Pipit, Minimalist Munia |
| January at the Gym | Dumbbell Dipper, Spin-Class Siskin, Towel-Rack Tit |
| Car Boot Sale in the Rain | Haggler Harrier, Teapot Tit, Loose-Change Lapwing |
| Tattoo Convention Regrets | Stencil Sparrow, Flash-Sheet Falcon, Needle-Nose Nuthatch |
| Orbital Departures | Orbit Oriole, Docking-Arm Dove, Moon-Rock Macaw |

Use the approved concept art as the production reference. Preserve its pose, plumage, expression and silhouette when preparing transparent cutouts. Compare the crop against the approved design at FIND panel size. Use closed, warm ink contours, expressive species-specific anatomy, detailed plumage and selective cel shading. Keep small accessories tied to the bird’s pose. Save the transparent work in `public/assets/bonus/` and set `artwork` and `artWidth` on the bonus target in the level JSON. Match the target ID in the blueprint placement when the level uses one. Check the silhouette in the FIND panel and tap the bird in the scene to verify the hitbox.

Use a subtle level tint with a small adjustment for the local surface colour on each in-world search sprite. Choose a vetted route for a fresh hunt, then change route and assignment on a replay. Use the visible ink for tap detection with a small, bounded touch allowance. Keep physical occluders anchored to the scenery and measure the coverage against the exact sprite, including after a swap. Keep original reference artwork in the FIND panel. The recurring pigeon and three bonus birds are the only interactive search targets.


## Search visibility

Every primary and bonus bird must have at least 70% of its painted silhouette visible inside the playable world. Measure artwork opacity and the actual hiding-prop mask. Transparent margins do not count. Keep props in their authored positions and preserve the bird's authored position when it meets the rule. Use surrounding colours and clutter to tune search difficulty. The threshold lives in `MIN_BIRD_VISIBILITY` in `src/engine/birdVisibility.ts` so playtesting can compare alternatives.
