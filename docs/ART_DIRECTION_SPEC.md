# Visual art direction & rendering spec (from Gemini review)

Supplements `STYLE_GUIDE.md`. Target: scenes that look like a hand-inked, flat-coloured search-and-find
spread (*Where's the Poo?*, *Where's Spidey?*). Our own art and jokes; never copy the books' artwork.

Key trap to avoid: "AI procedural emptiness": clean margins, tidy grids, smooth gradients.

## 1. Camera & perspective
- Steep 45-55 degree axonometric view. Architecture (walls, aisles, desks, lanes) runs along strong
  diagonals (about 25-35 degrees), never strictly horizontal or vertical.
- Strict Y-sorting. Foreground structures partially occlude characters behind them. Crowd figures overlap
  each other by 20-40%.

## 2. Line work
- One uniform dark monoline (`#181818`) around **everything**: characters, props, foliage, floor tiles,
  water ripples, architecture. No lineless shapes.
- Round caps and round joins everywhere.
- Stroke weight: about 1.5-2px at on-screen "fit" zoom. Our world is 4096 wide, so that is about 5-6
  world px (NOT 3), so it keeps its weight when zoomed out.

## 3. Colour & shading
- 100% flat fills: no gradients, no blur, no painterly texture.
- Desaturated warm/cool environment base (slate `#9AA3AB`, ochre `#F2C14E`, pool blue `#6AB8E8`,
  pastel pink `#E8B8B0`) with high-saturation pops on clothing/props.
- Shadows: flat dark ovals under characters/objects (`rgba(0,0,0,0.18)`, no blur). Buildings and
  machinery: one flat lit colour plus one 15-20% darker flat shade for sides.

## 4. Characters
- Head about 35-40% of total height. Eyes either black dots, or white circles with black pupils looking
  in varied directions. C-shaped ears, mitten hands, simple mouths (curve, U, open "D" with pink tongue).
- Chunky silhouettes for variety (afros, buns, spikes, caps, shades, headphones, backpacks, helmets).
- Never static: walking, pointing, waving, eating, taking photos, pushing carts, and 2-3 person micro-stories.

## 5. Density
- 75-85% coverage, crowds in clusters of 5-15 overlapping figures.
- Every visible floor/water/wall patch gets outlined filler: tile lines, cracks, leaves, litter, footprints;
  ripple rings and foam; bricks, product rows, rivets, pipes.
- Props and outfits share the colour palette and rounded silhouette of the Flying F*ck so it camouflages
  fairly.

## 6. Build order for scenes
0. Base ground (flat fill, diagonal zones, outlined texture details)
1. Back architecture and large props (axonometric, hard cel-shading, outlines)
2. Y-sorted entities (crowd, decoys, props, hidden target) sorted by bottom-Y
3. Foreground framing (canopies, roof edges, banners) along the edges for depth
