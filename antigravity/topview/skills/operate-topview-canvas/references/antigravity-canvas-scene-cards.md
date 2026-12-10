# SceneCards

Part of the `operate-topview-canvas` skill. Read this file before creating, editing, or generating from a SceneCard.

## Create a SceneCard

Use `create_topview_canvas_scene_node` when the user asks to add a scene/shot card. This is a persistence-only operation: it creates the `story_scene` node and its backend scene record, then stops. It never submits storyboard, image, or video generation and does not authorize a paid call.

1. For the first SceneCard (or when geometry is stale / placement uncertain), read state (prefer `fields` including geometry) and compute layout (`x`/`y`, optional `width`/`height`) with the layout protocol. Use `480×350` for collision planning when size is omitted. Do **not** call `get_state` before every subsequent card solely to chase revision.
2. Use `commandId`, `sceneNumber`, `sceneSummary`, `sceneText`, optional `referenceNodeIds` (at most 32 live Asset nodes), optional planned `duration` (whole seconds within `sceneDuration.min`…`sceneDuration.max` from `get_topview_canvas_generation_capabilities`; never a hard-coded range), optional `aspectRatio`, and layout. Do **not** send `environmentText`, `plotText`, `storyboardPrompt`, or `videoPrompt`. Do **not** send `expectedRevision`.
3. Put positioned asset references in `sceneText` as `<<@shortCode>>` tokens. `referenceNodeIds` declares the complete asset relation: the server preserves existing tokens, injects a token at an exact unambiguous title/mention match, or visibly appends an unpositioned reference warning. Assets must already be **projected** (`consistencyStatus=projected` / usable `shortCode`); never invent shortCodes.
4. Prefer **safe parallel** Scene creates when coords are preplanned from one snapshot and non-overlapping; wait-all before the next turn. If the next card needs a previous returned height/stack, create **serially** and chain geometry from responses.
5. On an uncertain or retryable result, reuse the same scene fields and `commandId`; otherwise a changed card gets a new `commandId`. Recompute placement from fresh geometry when layout is stale — do not recover via Canvas `expectedRevision` / `REVISION_CONFLICT` chaining.
6. Success returns `status=created|recovered`, `nodeId`, `sceneId`, observational `revision`, final `sceneText`, `referenceBindings`, and `warnings`. `REFERENCE_MEDIA_PENDING` permits a draft but blocks paid storyboard generation until the asset has a durable image.

Only enter the paid generation workflow below when the user separately asks to generate media.

### Editing a SceneCard

**Content edits go through `update_topview_canvas_scene_node`.** Pass `nodeId` plus at least one of `sceneText`, `sceneSummary`, `environmentText`, `duration`, `aspectRatio`, `videoPrompt`. It writes the backend scene record and the canvas card in one call, so a later storyboard / video submit off the same `sceneNodeId` picks up the new text. No `commandId`, no payment.

Do not reach for `update_topview_canvas_node` — its patch whitelist has no scene fields and it rejects a `story_scene` node outright.

**Two fields are create-only end to end**, because the backend's update contract cannot carry them and the web editor cannot change them either:

- `sceneNumber`
- the asset relation (`referenceNodeIds`)

Sending either to the update tool is rejected rather than silently dropped. Changing them means a **new card with a new `commandId`**, because `create_topview_canvas_scene_node` is create-only in three ways:

- `nodeId` is **derived** from `canvasId` + `commandId`; you cannot target an existing node.
- Same `commandId` with **changed** fields fails with `Scene node does not belong to this command` — the content is hashed into the command identity.
- Same `commandId` with identical fields returns `status=recovered` and changes nothing.

When re-creating to replace a whole set:

1. Create the new cards, placed with the layout protocol so they do not collide with the old ones.
2. Retire the old `story_scene` nodes with `delete_topview_canvas_nodes`. It now removes the backend scene record alongside the Canvas node and reports `sceneCleanup`; if a record could not be retired the response says so in a warning and names the orphan. Prefer `set_topview_canvas_nodes_state` (hide + lock) when the user may still want the old version back.
3. Point later storyboard / video submits at the new `sceneNodeId`s. Superseding a Scene never requires a paid call by itself.
4. Tell the user whether the old cards were deleted or only hidden.

---

### SceneCard generation

Storyboard and Scene video both use the unified `submit_topview_canvas_generation_task`; only storyboard is derived from the persistent Scene snapshot.

- **Storyboard IMAGE**: first ensure every referenced visual Asset has a durable primary/cover image. Select the live capability with `mediaType=image`, `taskType=storyboard_to_video`, and `generationKind=scene_storyboard`; submit that triple plus `sceneNodeId`, parameters, and `commandId`. Use the compatible model returned and preferred by that capability; do not substitute a generic image-edit model. Do **not** send `prompt`, non-empty `inputs`, or `parentId`: the server compiles persisted Scene mention tokens in place (shortCodes such as `<<<char_1>>>`) and derives ordered images.
- **Scene VIDEO**: ordinary video submit — pick a live video capability such as `video_edit` or `image_to_video` (there is no `scene_video` taskType / `generationKind`). Pass `prompt` + typed `inputs` as for any other video task, plus `sceneNodeId` so the card lands in that Scene's column instead of floating free.
- Use a new `commandId` for every paid task. Reuse it only for an uncertain retry of identical arguments; otherwise fetch state and use a new command.
- Refresh the returned `nodeId`/`taskId` with `refresh_topview_canvas_generation_task` until `success` or `fail`.

Intent mapping:

| User intent | Sequence |
| --- | --- |
| Create a SceneCard | `create_topview_canvas_scene_node` only; stop without a paid task |
| Generate storyboard | readiness barrier → submit(`image` + `storyboard_to_video` + `generationKind=scene_storyboard` + `sceneNodeId`) → refresh* |
| Generate Scene video | submit ordinary video (`video_edit` / `image_to_video` / … + `sceneNodeId` + prompt/inputs) → refresh* |
| Complete generation | Create SceneCard → Scene video submit → refresh*; do not insert storyboard by default |
| Generate storyboard and video | Two paid intents with separate commandIds; storyboard→video on the same scene stays **serial**; independent scenes may parallel under Safe Parallel Policy |
| Generate video based on storyboard | Storyboard submit → refresh to success → `image_to_video` with the storyboard IMAGE as `start_frame` and the same `sceneNodeId` → refresh* |
