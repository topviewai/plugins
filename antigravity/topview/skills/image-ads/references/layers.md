# Layers: change one part of an approved ad

Splitting an ad into layers gives a background with the gaps already filled, and each element on its own transparent layer: every block of words, the price, the logo, the product, each prop. A layer can then be moved, resized, hidden, swapped for another picture or redrawn, and the visible layers merged into a new picture. Everything you do not touch stays exactly as it was, so the approved words and product are not drawn again.

The steps and prices are in "Change one part of a still with layers" in [Canvas production](canvas-production.md). This file says when an ad needs layers and what to ask for.

Checked on 2026-12-24 in this connection: a 15-layer split of a coffee poster was read with `get_topview_canvas_image_layers`; hiding a chalkboard with words nobody asked for and moving the mug in one `edit_topview_canvas_image_layers` call, then `merge_topview_canvas_image_layers`, gave a clean picture at the original 1774 × 2365, with the gap behind the chalkboard filled.

## When an ad needs layers

| The user wants | Do |
|-|-|
| The words or the product moved out of a placement's keep-free area, for example for a story version | Move or scale those layers, merge, measure |
| Words appeared that nobody asked for: a sign, a label, a stray caption | Hide that layer |
| An old price, a badge or a strip of small print gone | Hide that layer |
| The product came out changed while the rest of the ad is right | Swap the product layer for the real product photo with its background removed (Canvas production says how), then check the edges and shadow |
| Several prices, headlines or languages on exactly the same picture | Redraw the word layer once per version and merge each version into its own card; pass `mergedNodeId` only to update the same version |
| The background without words, for a design editor or for translation | Hide every word layer and merge; give the hidden layers' words and positions as a list |
| A new shape for the whole picture, new light or a new style | Not layers: crop, or make it again from the approved ad (see [image placements](image-placements.md)) |
| One word wrong in an ad made on the Board, and nothing else needs to change | Text replacement in [Board functions](board-functions.md): one step, no Canvas |

## Asking for the split

- Split the approved ad only, never a draft that may still change.
- Put it on the Canvas of this set. An ad made in a Board goes onto a Canvas only after the user agrees, with `create_topview_canvas_media_node` and its address.
- Name the ad's parts in the prompt, so each becomes its own layer: "headline text, second line of text, price tag, logo, product, button, small print, background". Set `layerNameLanguage` to `en` unless the user reads another language better.
- Give the price before the split: per returned picture, background included, and the amount held at the start ([cost and approval](cost-and-approval.md)). Moving, hiding, swapping and merging are free. Redrawing a word layer is a new paid step that needs a yes.

## Redrawing words on a layer

Say what changes and what must stay: "Change the price to $4.90. Keep the same font, colour, size and the dashes." The new layer sits above the old one, which is hidden. Read every letter of the merged picture.

Word layers are pictures, not editable text. When the brand's own font must be exact, hand the background and the list of words to a design editor.

## After the merge

Run "Review each picture" in [ad image craft](ad-image-craft.md). Measure the merged picture before calling it ready for a placement; a merge keeps the size of the picture that was split. Name each merged version with its variant, as in the [ad record](ad-record.md).

When `get_topview_canvas_image_layers` is not listed in this connection, the user splits and edits on the website: select the picture on the Canvas, Layer Separation, then the Layer editor on the new card, and Merge. Read the merged card with `get_topview_canvas_node_details`.
