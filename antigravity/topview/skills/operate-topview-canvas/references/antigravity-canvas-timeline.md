# Canvas timeline

Part of the `operate-topview-canvas` skill. Read this file before reading, editing, or exporting a Canvas timeline.

## Timeline

1. `get_topview_canvas_timeline` → complete `draft` + strong `timelineEtag`. For a conditional poll, pass the exact prior ETag as `ifNoneMatch`; `notModified=true` deliberately omits `draft` and `mediaUrls`.
2. Before writing, inspect both visual and audio clips. Append only when the draft is empty. If it already exactly matches the requested video sequence, do not append again; export it unchanged. If it contains any other clip, audio, or order, stop and ask the user to organize it in the web editor or provide an empty Canvas. The plugin cannot safely replace or clear a draft in this version.
3. `edit_topview_canvas_timeline` currently accepts only `append_clip`. Send the exact `expectedTimelineEtag`, one stable `commandId`, and 1-50 append operations in the requested order. Each operation contains only `op`, `operationId`, persisted `sourceNodeId`, `startMs`, and optional matching track ID. Do not call split, trim, move, remove, duplicate, detach/reattach, clip/track settings, or full-draft replacement.
4. Append video nodes that already have durable media on the authorized Canvas. If a node came from generation, first wait for terminal success. Never send caller media paths or a guessed duration. Read new IDs only from `operationResults[].createdClipIds`.
5. On `MEDIA_INFO_PENDING`, wait `retryAfterMs`, then retry with the **identical** ETag, commandId, and operations. Pending does not write the Timeline. On ETag conflict (`REVISION_CONFLICT`), re-read and re-evaluate the empty/exact-match safety check before retrying.
6. Export with `submit_topview_canvas_timeline_export` (`exportType`: `full_video` | `all_segments`, plus `removeWatermark`; optional `range {startMs,endMs}`; optional `hiddenVisualTrackIds[]` only for `full_video`) and poll `get_topview_canvas_timeline_export` until `success` or `fail`. A submitted task is not a completed deliverable.
7. Timeline ETag locking is separate from node `revision` CAS. The plugin Timeline UI is temporarily hidden; use the browser editor for any manual or non-append editing.

---
