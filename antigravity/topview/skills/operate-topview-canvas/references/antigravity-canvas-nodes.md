# Open, read, and mutate Canvas nodes

Part of the `operate-topview-canvas` skill. Read this file before reading, creating, editing, moving, or deleting Canvas nodes.

## Open, read, and mutate nodes

1. When the user asks to see the Canvas, open it exactly once: use only `open_topview_canvas_workspace` when the requested workspace is known, otherwise use only `open_topview_canvas`. Then navigate the returned `webLink` with the host Browser when available; otherwise present that exact link as the fallback. Do not call both MCP open tools. If the Canvas is already open and the user only asks for data mutations, do not reopen it.
2. After **Use in chat**, treat every ID in `topviewCanvasSelection.selectedNodeIds` as the intended target. Do not substitute nearby nodes.
3. Call `get_topview_canvas_state` when you need geometry for layout or to confirm attached node IDs still exist — not to fetch a write cursor. Optional filters truly project/crop the response: `fields` / `nodeIds` / `types`. Allowed `fields`: `nodes.basic`, `nodes.geometry`, `nodes.identity`, `nodes.generation`, `nodes.hierarchy`. The root always keeps `canvasId` plus observational `revision` (not a `fields` value). Do **not** request `fields=["environment"]` — deploy-environment markers are not Agent projection fields; if a full state response still includes `environment`, ignore it and do not report it to the user. Prefer minimal projections; do not re-fetch full state solely between writes/refreshes.
4. Use `get_topview_canvas_node_details` only for known IDs when type-specific fields, `mediaRef`, draft settings, or mention tokens are required.
5. Choose the narrowest create tool:
   - `create_topview_canvas_text_node`
   - `prepare_topview_canvas_media_upload` → HTTP PUT → `create_topview_canvas_media_node` for local JPG/JPEG/PNG, MP4/MOV/WebM, or MP3/WAV/M4A; create media directly only for an existing durable URL/S3 key
   - `create_topview_canvas_generation_card` (**draft only**, no paid submit)
   - `create_topview_canvas_scene_node` (persisted SceneCard only; no storyboard/image/video submit)
   - `create_topview_canvas_file_node`
   - `create_topview_canvas_asset_node`
   - `create_topview_canvas_group_node` (empty group; group existing nodes with `group_topview_canvas_nodes`)
6. Updates: `update_topview_canvas_node`, `update_topview_canvas_asset_node`, `set_topview_canvas_node_parent` (destination coordinates), `set_topview_canvas_nodes_state` (hide/lock).
7. Organization: `move_topview_canvas_node`, `transform_topview_canvas_nodes`, `arrange_topview_canvas_nodes`, `normalize_topview_canvas_layout`, `set_topview_canvas_node_layer`, `duplicate_topview_canvas_nodes`, `group_topview_canvas_nodes`, `ungroup_topview_canvas_nodes`. Arrange requires the same parent space; normalize is the overlap/group-frame repair.
8. The Browser plugin intentionally does not expose iframe-only helpers such as `focus_topview_canvas_nodes` or `open_topview_canvas_node_tool`. Keep using Canvas data tools for mutations and let the user inspect or finish UI-only forms in the open web Canvas. `download_topview_canvas_nodes` remains usable when the user explicitly requests downloads because it returns artifacts rather than rendering the Canvas.
9. Delete nodes only on explicit request. Ungroup deletes group containers but keeps children.
10. After each write, lead the user-facing update with the Canvas name and the created or changed node names (SceneCard summary, asset title, media/title, or TextNode first line). Retain `canvasId`, `nodeId`, `shortCode`, `mentionToken`, and observational `revision` in working state for follow-up tools, but do not lead a user-facing update with raw IDs. Only include a compact “technical references” tail when it helps the user troubleshoot or identify an item. Honor `consistencyStatus` when present: `pending_projection` means DO committed but asset index is retrying—do not repeat the write or invent a `shortCode`; wait for `projected` when the next step needs that mention. Report `projection_failed` as an indexing failure even though the Canvas write committed. Do not chase or require `assetId`.

### TextNode visibility contract

- `title` is node metadata and mention identity; the visible card body is `content`. Never create a title-only TextNode. Put the heading in the first line of `content` as well as in `title` when a heading is needed.
- `content` must be meaningful and non-empty. After a create or content update, use node details when needed to verify that `data.content` is present before claiming the note was written.
- For Agent-created notes, use the safe visual payload unless the user asks for a design: `backgroundColor: "#1A1A1A"`, `backgroundOpacity: 1`, `color: "#FFFFFF"`. Use valid hex colors and choose foreground/background contrast deliberately.
- In the browser Canvas, persisted TextNode `backgroundColor` and `backgroundOpacity` are rendered. If a populated note is still not visible, keep the content, restore the safe visual payload, and ask the user to inspect the card in the open Canvas rather than recreating it blindly.

---
