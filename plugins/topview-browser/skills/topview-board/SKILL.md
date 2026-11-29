---
name: topview-board
description: Browse, create and continue work in Topview Boards. Use for folders, Inspirations, documents, Board assets, image creation, image editing, video creation, selected references, task status and returning to manual editing.
---

# Topview Board

Use the authorized Topview connection attached to the current conversation. Keep the target Board and ordered output references from the user's selection with the request, including after the user switches Boards.

1. Resolve the destination with topview_list_boards and req.mode=all and optional boardName. Page through results as needed. Show names, IDs and modification times for ambiguous matches. Check topview_get_board on the chosen ID. Show the destination name before a quote. Only owners and editors can generate.
2. Find assets with topview_list_board_tasks using boardId, optional name and mediaType. Get task details for the chosen boardTaskId. Retain the exact boardOutputId from a manual selection. Across multiple output tasks, each task has its own ID. Within one task, concrete outputs follow originImage, originVideo, originAudio and bgRemovedImage order. Number present outputs from zero. Compressed previews share the original's ID.
3. For a local upload, prepare a scoped upload, PUT the user's binary, then call topview_import_board_asset with its storageKey and the explicit Board ID. An imported task may return the ID in taskId. Recover the same import using its original storageKey.
4. Choose text_to_image, image_edit, text_to_video or image_to_video. Get generation config for the exact task type, use an available models[].submitModel, and use its supported parameters. Call topview_quote_creation with the explicit boardId and ordered inputImages:[{boardOutputId}] where needed. For a start/end-frame model set imageMode=startEndFrame, with first frame followed by optional last frame. Show input targets, model, output count, price and available credits.
5. On authorization, submit the original quote with one stable idempotency key. Retain the same key after transport errors. Query the existing creation to report each output, processing status, failures and refund status. A second edit produces a new quote. A changed quote needs a fresh confirmation.
6. In Codex, open the in-plugin workspace with topview_open_library({req:{boardId,boardTaskId}}) for the exact returned task. When focusing a particular output of a historical task, also pass its exact boardOutputId from the authorized gallery. Omit boardTaskId to open the Board. When a host only supports ordinary MCP, provide the authorized Board URL returned by the service.

## Explore and organize a Board

- Call `topview_list_board_folders` on the selected Board. Build the tree using `groupId` and `parentGroupId`. Counts refer to direct contents. To browse a folder, call `topview_list_board_folder_tasks` with its ID, the desired descendant scope, and the returned cursor for subsequent pages. A task can belong to several folders. Preserve its task and output IDs when returning to an image.
- For folder edits, call `topview_change_board_folder` for the requested operation only. Use the current folder version for rename or moveFolder. For moving tasks, identify source and destination. Reuse the request ID on retry and check `topview_get_board_folder_operation` for pending or partial results. Removing membership leaves the original Board task available.
- Inspirations are published templates for the selected image or video tool. Use `topview_list_board_inspiration_collections`, `topview_list_board_inspirations` and `topview_get_board_inspiration`. Show the chosen template and its supported preset before applying it to a new draft. For generation use the ordinary Board quote and confirmation flow.
- Board Documents are scoped to the authorized user and Board. Owners and editors can call `topview_list_board_documents` and `topview_get_board_document`. Return a text preview when supported, indicate truncation, and distinguish restricted access, service errors and empty results.
