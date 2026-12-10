# Canvas generation submit flow

Part of the `operate-topview-canvas` skill. Read this file before any Canvas generation submit, after the approval mode is settled.

### Capability-bound submit flows

```text
get_topview_canvas_generation_capabilities
        # prefer taskType / taskTypes / models + include=[] (summary)
        # include=["schema"] only when summary is insufficient
        → capabilityVersion + capabilities[]
          (+ requiredParameters/defaults/parameterEnums/inputRoles)
get_topview_canvas_state   # only when geometry / identity confirmation needed
        # fields/nodeIds/types truly project/crop; revision observational; no sinceRevision
        → geometry (+ observational revision)
paid generation approval mode gate
        # first paid submit in this task: ask confirm_each_submit vs autonomous
        # confirm_each_submit → show param summary and wait for approval of that submit/wave
safe parallel wave (when Safe Parallel Policy holds) OR serial:
  submit_topview_canvas_generation_task   # all paid image/video/audio/storyboard V2
        # top-level: prefer layout:{x,y,width?,height?}; forbidden with nodeId/parentId/sceneNodeId
        # do not send expectedRevision
        → nodeId, taskId, commandId (+ observational revision)
wait-all → next turn / dependent stage (projection barrier when needed)
loop (independent refreshes OK under Safe Parallel Policy):
  refresh_topview_canvas_generation_task(default slim — omit or include=[])
        # diagnostics only: include=["state"]; do not send expectedRevision
        → until success | fail  (success includes mediaRef; revision observational)
```

Prefer capabilities with `taskType` (or `taskTypes`) and optional `models`, and `include=[]` first for a compact index. Read role/cardinality from summary `inputRoles`. Use `include=["schema"]` only when you need full `parametersSchema` / `additionalProperties` / constraints detail that the summary lacks — do not hard-require `parametersSchema` every time. Omitting `include` returns full payload (compat). Lock `requiredParameters` / `defaults` / `parameterEnums` / `inputRoles` into the plan before any paid submit.

When the user does not specify a model or setting, follow the Gateway-owned `defaultSelectionPolicy`, select the compatible capability marked `preferred`, and copy its `defaults` into the submit plan. Do not hardcode model names or parameter defaults in this Skill. Use only exact values exposed by the selected live capability; explicit user choices take priority.

Do **not** call `topview_get_generation_config`, `topview_generate_image`, `topview_generate_video`, `topview_generate_audio`, or any Legacy hyphen `toolType` / `sourceNodeIds` submit shape for a Canvas-owned result. There is no dedicated Scene submit tool and no `submissionTool` capability fork — every paid Canvas generation uses `submit_topview_canvas_generation_task`. The single exception is cross-shot narration, which has no Canvas capability at all; see "Audio routing" below.

### V2 submit requirements

For ordinary V2 submissions, required: `canvasId`, `mediaType`, `prompt`, `capabilityVersion`, `taskType` (snake_case from capabilities), `model` (exact capability entry), `commandId` (1…256). Do **not** send `expectedRevision`. For `scene_storyboard`, replace caller `prompt`/`inputs` with required `sceneNodeId`.

- **`generationKind`**: optional; required for Scene storyboard — pass `scene_storyboard` when the selected capability exposes that value with `mediaType=image` + `taskType=storyboard_to_video`. Ordinary image/video/audio submits omit it.
- **`sceneNodeId`**: required for `scene_storyboard`, optional for `mediaType=video`, rejected otherwise. It must be a persisted `story_scene`. For `scene_storyboard` the server also rejects caller `prompt`, non-empty `inputs`, and `parentId`; for video it only anchors the output to that Scene's column and leaves prompt/inputs to the caller.
- **`nodeId`**: omit for Tier A (recommended). Include only for an existing output draft card (Tier B or user-selected draft).
- **`parentId`**: Tier C only — an asset card `nodeId` that receives the image placeholder at submit time. Image-only; reject-on-conflict with `nodeId`. An existing image child of that card is ejected to the Canvas root, not deleted.
- **`layout`**: optional `{ x, y, width?, height? }` for **top-level** Tier A placeholders. Prefer it so cards land on a preplanned grid. **Forbidden** with `nodeId` / `parentId` / `sceneNodeId`. Omit → `(0,0)` compat; no BFF auto-avoidance. Asset Tier C and Scene auto layout stay server-owned.
- **`parameters`**: keys/types must match the selected capability. Prefer summary `requiredParameters` / `defaults` / `parameterEnums`; pull `parametersSchema` (`additionalProperties: false`) via `include=["schema"]` only when the summary is insufficient. Prefer `parameters.resolution` / `parameters.duration` over flat legacy fields; pass number vs string exactly as the capability states.
- **Seedance 2.5 task intent**: when and only when the selected capability advertises `omniReferenceTaskType`, pass exactly one live enum under `parameters`: `auto` for ordinary or omni-reference generation, `edit` for in-place source modification, or `extend` for standalone new footage adjoining an unchanged source. `edit` and `extend` require a real `reference_video`. Omit the field for every capability that does not expose it; never add an unadvertised key or communicate the mode by appending keywords to the prompt. Read [`references/seedance-2.5.md`](seedance-2.5.md) for workflow invariants and fallback behavior.
- **Topview T1**: when the user names Topview T1, or the selected capability model is `topview-t1`, submit that exact capability. Read [`references/topview-t1.md`](topview-t1.md). Do not send `draftMode`, resolution `480`, `internetSearch`, or `omniReferenceTaskType` unless that capability advertises the key. Image-to-video omits `aspectRatio`.
- **`inputs`**: typed `{ role, source: { kind, … }, mention? }`. Roles and cardinalities come from capability summary `inputRoles` (or schema `inputs[]` when needed). Use `source.kind = canvas_node` with the Asset / media `nodeId` for all Canvas references, or `task_result` for an eligible task result. Gateway may still expose deprecated wire `canvas_asset` + `assetId` for compatibility — **Agent must not use them**; Asset refs are always `canvas_node.nodeId`. `upload_file` is not a Canvas source. Never invent roles or pass presigned URLs / local paths as durable sources.
- **Mentions**: prompt uses `<<@shortCode>>` (or returned `mentionToken`); matching input must set `mention.shortCode` to the same value. Do not write backend wire tokens such as `<<<Image1>>>`.

### commandId

- New user intent → new `commandId`.
- Ambiguous / timed-out submit → retry **same** arguments and **same** `commandId` (no revision cursor).
- Confirmed create failure with no `nodeId` → **new** `commandId`.

### Refresh and mediaRef

Poll `refresh_topview_canvas_generation_task` with `nodeId` + `taskId` until `success` or `fail`. Do **not** send `expectedRevision`. Default refresh is **slim** (no full nodes): for normal polling **omit `include` or pass `include=[]`**. Use `include=["state"]` only for diagnostics. Do not insert `get_state` solely between polls. Independent task refreshes may run in the same turn under Safe Parallel Policy (distinct `nodeId`/`taskId`, wait-all). Same-target or dependency-unsafe refreshes stay serial. Success text/structuredContent includes durable `mediaRef` (`storage: s3`, `objectKey`, …). That same generation node holds draft → running → result. **Never** call `create_topview_canvas_media_node` for the result and never create a second result node. For a short-lived download URL use `download_topview_canvas_nodes`. Do not write task status or media keys via `update_topview_canvas_node`.

### Common taskType map (from capabilities; do not invent)

| taskType | Typical inputs |
| --- | --- |
| `text_to_image` | none |
| `image_edit` | `reference_image` 1…16 |
| `text_to_video` | none |
| `image_to_video` | `start_frame` 1, optional `end_frame` |
| `video_edit` | at least one of `reference_video` / `reference_image` |
| `storyboard_to_video` | Scene storyboard IMAGE; submit with `generationKind=scene_storyboard` + `sceneNodeId`; server derives prompt and reference images |
| `motion_control` | `reference_image` + `reference_video` required |
| `music` / `audio_design` / `voice_design` | per capability inputs — read the semantics below before picking one |

For N results, submit N times (one card / one task / one result each). Apply the layout protocol so cards do not overlap.

### Example submit (image → video)

```json
{
  "canvasId": "<canvasId>",
  "capabilityVersion": "sha256:…",
  "mediaType": "video",
  "taskType": "image_to_video",
  "model": "<capabilities[i].model>",
  "prompt": "Animate <<@img_1>> with a gentle camera push-in.",
  "parameters": { "resolution": 480, "duration": 5 },
  "inputs": [{
    "role": "start_frame",
    "source": { "kind": "canvas_node", "nodeId": "node_gen_…" },
    "mention": { "shortCode": "img_1" }
  }],
  "commandId": "cmd_i2v_<unique>"
}
```

`nativeAudio` is left out on purpose. When the capability exposes it, decide it per shot — copying a fixed value from an example is how in-shot dialogue and action sound go missing. See `references/generation-planning.md`.

---
