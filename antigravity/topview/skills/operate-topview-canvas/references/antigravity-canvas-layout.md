# Canvas layout protocol

Part of the `operate-topview-canvas` skill. Read this file before placing or arranging nodes.

## Layout protocol

Before any `create_*` that takes `x`/`y`, read [`references/node-layout.md`](node-layout.md) and compute positions from the latest state. For grouping related nodes (briefs, reference packs, version clusters, storyboard paragraphs, etc.), also read [`references/node-groups.md`](node-groups.md) and use it with the layout rules — Groups are a general composition pattern, not Scene-only. Summary:

| Rule | Value / behavior |
| --- | --- |
| Gap | **32px** between top-level bboxes |
| Collision buffer | Expand rects by **24px** before overlap tests |
| Row gap | **150px** (`BATCH_ROW_GAP`) between one kind row and the next — a group frame and its floating title need this much clearance. `node-layout.md` §2 owns the value |
| Default image/video card | **480×270** (16:9); text **320×240**; audio **480×160**; file **360×120** |
| Asset card size | **No assumable size** — `height` is not accepted, the server computes it and it varies by `assetKind`. Create serially and read `w`/`h` back from each response before placing the next node. |
| Default SceneCard | **480×350**; use the returned state geometry for the next placement |
| Single source / selection | Place **below** source (`y = bottom + 32`) or **right** of multi-select bbox |
| Row key | Asset cards row by **`assetKind`** (character / object / environment / style / custom / product); other nodes row by node `type`. `get_topview_canvas_state` omits `assetKind` — read it with `get_topview_canvas_node_details` before placing next to existing asset cards |
| No source | Extend that row key's row rightward (rightmost same-kind node + 32, same `y`); a kind new to the canvas starts a row at `minX`, `maxBottom + BATCH_ROW_GAP`; empty canvas `(0,0)` |
| Batch of N | **One row per kind, never wrapped** — eight character cards are one row of eight. On collision keep stepping right, never down, never fall back to a free slot |
| Forbidden | Stacking every node at `(0,0)` or one shared coordinate |

**Paid generation placement tiers:**

- **Tier A (default, top-level)**: omit `nodeId` on submit (server placeholder). Prefer `layout: { x, y, width?, height? }` with non-overlapping coords from one state snapshot. `layout` is **forbidden** together with `nodeId` / `parentId` / `sceneNodeId`. Omitting `layout` keeps `(0,0)` compat; there is **no** BFF auto-avoidance — repair overlap with `move` / `transform` if needed.
- **Tier B (strict grid)**: create a draft generation card with computed `x`/`y`/`size`, then submit **with that `nodeId`** (no `layout` on submit).
- **Tier C (into an asset card)**: image generation for a character / environment / object / product / style Asset. Omit `nodeId` and `layout`; pass `parentId = <asset nodeId>`; the server mounts the placeholder inside the card's 16:9 slot at `{ x: 12, y: 80 }` (Asset Tier C auto layout unchanged). Prefer `parameters.aspectRatio = "16:9"` to fill that slot. Any existing image child is ejected below the card, not deleted — treat that strip as occupied when placing later nodes. The ejected take keeps its place under the Asset even when the board below is full: the server pushes whatever stood there clear, moving that row as a row. So a retry can change the coordinates of nodes you never touched — re-read state before your next placement. Never fall back to "generate at top level, then `set_topview_canvas_node_parent` after success" for asset media.
- **Scene-anchored**: submit with `sceneNodeId` uses Scene column auto layout (unchanged); do **not** send `layout`.

After creates, let the user inspect the new nodes in the already-open browser Canvas. If overlap already exists, repair it with `normalize_topview_canvas_layout` before more creates — pass `parentId` for one group's children, omit it for the top level. It only writes when something is actually broken, it is the only tool that also refits the group frame, and `dryRun: true` previews the fix. Fall back to explicit `transform_topview_canvas_nodes` coordinates when you need a layout it will not produce; do not use `arrange_topview_canvas_nodes`, whose `align_*` modes stack nodes rather than separate them. Repair overlap by moving nodes, not by shrinking asset cards — `transform` will not accept an asset card height either.

---
