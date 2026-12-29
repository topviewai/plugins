# Building and assembling a hook set

## Make the openings really different

Change the reason to stop, not only the wording: the picture, the on-screen text and the spoken line change together. Swapping the caption over the same shot is not a new opening. Pick different rows.

| Type | First frame | Line pattern |
|-|-|-|
| Problem | The annoyance happening | Names the exact moment the buyer recognises |
| Result first | The finished effect | Shows the outcome, then "here is how" |
| Comparison | Old and new way together | States the visible difference |
| Curiosity | An unexpected use or detail | Opens a question that the body answers |
| Challenge | A test about to start | Says what would count as failure |
| Confession | Face close to camera | Admits a habit or a mistake the viewer shares |
| Reaction | A face before the cause is seen | Almost no words |

For each opening write: type, exact line and speaker, on-screen text, first frame, action, sound, last frame, and one sentence on what it tests. The spoken line, the on-screen text and the first frame each work on their own; one does not repeat another. Keep the length equal across versions, within the selected model's minimum.

Reject an opening when the body does not answer it, when it needs a claim the user did not give, when two openings would attract the same person for the same reason, or when it starts with the brand name, a greeting or an "Introducing…" line.

## Keep everything else the same

Write the shared part once: presenter, product, place, light, voice. Repeat it word for word in every version's prompt, so only the one change differs. Make every version with the same model and shape. When checking, compare the versions side by side: if anything besides the planned change differs, such as the face, the light or the product, report it with that version, because the test can no longer say what caused the difference.

## Planning the join

A clip can be trimmed on the timeline for free (`trim_clip`), but its full generated length is paid. Plan the cut first:

- Read the shortest clip the model can make. If it is 4 seconds, a 15-second ad is a 4-second opening and an 11-second body. For a 3-second opening, make 4 seconds with the line finished by second 3, and trim the rest. If the body is already made, keep it: trim a part without speech or accept a longer total.
- End every opening on a short, steady moment, and start the body on a new shot size or angle.
- Use the same presenter still, product photo, light and voice description in the openings and the body.
- Do not put background music inside the clips; it would jump at the join.

## One export per version

Give every version its own timeline, so the user can open and change each one.

1. Read each clip's real length from `get_topview_canvas_node_details`.
2. For each version call `change_topview_canvas_timeline` with `action: "create"` and the version name, such as "A - problem". Keep the returned `timelineId`.
3. With `edit_topview_canvas_timeline` and that `timelineId`, append the opening at 0, then the body at the opening's real length, or its trimmed length. The same body clip is the source every time.
4. Read each timeline back. Every version must hold two clips in the right order.
5. Call `submit_topview_canvas_timeline_export` once per version with its `timelineId` and `exportType: "full_video"`. Poll each with `get_topview_canvas_timeline_export`.

If this connection cannot create timelines, use one empty timeline: append opening A, body, opening B, body and so on, then export each version with `range` set to its start and end.

If the timeline refuses the repeated body clip, do not generate the body again. Export what can be assembled, deliver the body and the remaining openings as separate files with `download_topview_canvas_nodes`, and tell the user the last join has to be done in the Canvas web editor.
