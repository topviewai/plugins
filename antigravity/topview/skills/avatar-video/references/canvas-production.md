# Making pictures, clips and longer videos on a Canvas

Use this when the work is made in a Canvas (`module-routing.md`), from a single picture to a video of up to 10 minutes. What goes into the conversation and what goes onto the Canvas follows `workspace-view.md`.

## 1. Plan first, free of charge

Work out the script and the clip list before any paid step. Then read the live options with `get_topview_canvas_generation_capabilities`, using the `taskType` you need and `include: []`.

- A model the user named wins when it is available. If it is not offered, say so and propose the nearest one; never switch silently. Otherwise take the entry marked `preferred` under `defaultSelectionPolicy` and copy its `defaults`, except the length and the frame shape: those come from the plan. Always send `duration` yourself, because the default can be the longest length the model makes, and the price follows it. If the options report a preferred setting they cannot provide, tell the user before asking for approval.
- Use `requiredParameters`, `parameterEnums` and `inputRoles` from that entry. Ask for the full schema with `include: ["schema"]` only when the summary is not enough. Send no parameter the entry does not advertise, and no value it does not list.
- Keep the shape, length, resolution and any task mode in `parameters`, never in the prompt. When the entry takes no `aspectRatio`, as `image_to_video` often does, the start frame sets the shape: make that keyframe in the shape the video needs.
- The model notes at the end of section 4 apply once the model is chosen. Settle the model before you decide the split, the references or the prompt.

The call needs a Canvas. For an existing project find it with `list_topview_canvases`, or take the one open beside the conversation. For new work call `create_topview_canvas`, free, named after the work, and keep all of that work in it.

**Show the Canvas as soon as it exists**, also when you only add to an existing one, so the user can follow and change things while you work. Call `open_topview_canvas`: it either displays the Canvas in the app or returns a `webLink`. Open that link beside the conversation before you reply, as `workspace-view.md` describes, the first time through a sign-in link, with the `cua_repl` tool: `await cua.createBrowserTab("iab", signInLink, { visible: true })`. Only when none of your tools is a browser you control, give the link instead. Do not call it again while that view is open. `get_topview_canvas_web_link` returns the website link whenever you need one. Never build a Canvas address yourself.

**For multi-clip video, put the plan on the Canvas.** Write the script and the clip list as text cards with `create_topview_canvas_text_node`: one card titled "Script" with every spoken word, and one card per clip with its time, picture, spoken line and sound, placed in a row from left to right where the clips will go. Read free positions from `get_topview_canvas_state`. Each card holds at most 4,000 characters. Change a card with `update_topview_canvas_node` when the user asks for changes; do not add a second version. This is free.

- **Make the cards readable.** The card shows `content`; `title` is only its label. Start `content` with the heading as well and never leave it empty. Set `backgroundColor: "#1A1A1A"`, `backgroundOpacity: 1` and `color: "#FFFFFF"`, so the text stands out on the dark Canvas.
- **Place cards from the current state.** Read `get_topview_canvas_state` again before each batch of new cards: the user may have moved things, and positions you remember can be stale. Keep one row for each kind of card (text, reference pictures, clips), extend an existing row to the right, and leave about 32 pixels between cards and about 150 between rows. Never stack cards on one spot.

### Split the length

Let `max` and `min` be the selected model's output limits.

- Within `max` and one continuous place: one clip. Several beats or camera angles are not a reason to split. `max` differs by model: 15 seconds on some, 30 or 45 on others.
- A clip longer than about 15 seconds follows `long-clips.md`: what one long generation can hold, how to write its timeline, and how to check it.
- Longer: use the fewest clips, balanced, with no short tail. With a 15-second limit, 16 seconds is 8 + 8, not 15 + 1.
- Also split at a real change of place or time, or where a part must be swappable.
- Split spoken words only between whole sentences. Read the clip cards in order before the first paid step: their lines together must match the Script card word for word, with nothing missing or said twice.
- The limit for a reference video going in is not the limit for footage coming out.

## 2. Plan, then one test

Canvas generation has no binding quote, so check the plan against the balance with an estimate, and test one paid step first. When the request has three or more clips, make the hardest one first, such as speech, two people touching, or the product in a hand:

1. After creative approval, list the model, resolution, counts and estimated total for the whole request in chat using `cost-and-approval.md`. Include keyframes and reference images. Do not repeat a reviewed storyboard.
2. If the selected entry advertises `draftMode`, offer it as a quick draft for review. Send the advertised 480 resolution value with it, and do not combine it with `extend`. A draft is for review; turning it into a full-quality render is done by the user in the Canvas web page.
3. Confirm the total once before starting unless already covered by the user's budget.
4. **A review named in the plan is a stop.** Show the first keyframe or the test clip itself with the actual charge, say what to look at, and end the turn. Start nothing that depends on it until the user has seen it and answered. Their yes to the plan, even with "you decide the rest", was given before it existed and does not answer it. If they name a fault, redo that one alone and show it again before the rest. If they asked not to be stopped, leave the review out of the plan and make everything in one go.
5. Check the remaining balance. Continue within the agreed total, pausing for a price decision only for an unpriced item or an increase above that total. At the active task limit, queue the remaining work and start each ready item as a slot opens.

## 3. Bring in references

Follow `media-inputs.md`. Wait until a reference has stored media before a paid step depends on it. Pass references as `inputs` entries:

```json
{ "role": "reference_image", "source": { "kind": "canvas_node", "nodeId": "<nodeId>" }, "mention": { "shortCode": "<shortCode>" } }
```

Write `<<@shortCode>>` in the prompt at the point where that reference is used, and say there what it controls: the product, the face, the outfit, the place or the style. Every code in the prompt needs a matching input. Use only codes the tools returned. A card created a moment ago may not have its code yet: read it again shortly; do not create it twice or invent a code.

An asset card passed this way sends only its main pictures, or its own image when none are marked. To send several pictures of one thing, such as the front, back and label of a product, mark them as main pictures with `update_topview_canvas_asset_node` (`primaryReferenceIds`) before the submit, within the input limit of the entry.

If a reference the work depends on cannot be attached, because it is not stored yet or the model does not take it, fix that or choose a model that takes it, with the user's agreement. Never leave the references out and generate from text alone instead, and never present such a result as what was asked for.

| Need | `taskType` | Fixed tool | Inputs |
|-|-|-|-|
| New still | `text_to_image` | `portal_canvas_generate_image` | none |
| Keyframe that contains a real product or person | `image_edit` | `portal_canvas_edit_image` | `reference_image` |
| Clip from text only | `text_to_video` | `portal_canvas_generate_video_from_text` | none |
| Animate one approved frame | `image_to_video` | `portal_canvas_generate_video_from_image` | `start_frame`, optional `end_frame` |
| Clip guided by several images, a video or a voice sample | `video_edit` | `portal_canvas_edit_video` | `reference_image`, `reference_video`, `reference_audio`; at least one image or video |
| Music bed | `music` | `portal_canvas_generate_music` | optional references |
| Sound effects or ambience | `audio_design` | `portal_canvas_generate_sound_effect` | optional references |
| A person from a picture copies the moves of a video | `motion_control` | `portal_canvas_generate_motion_control_video` | exactly one `reference_image` (who moves) and one `reference_video` (the moves); optional `reference_audio` |

**Which tool to call.** Some connections list one fixed tool for each job, others list a single `submit_topview_canvas_generation_task`. Use what this connection lists. The fixed tool already knows its type, so do not send `taskType` or `mediaType` to it; the single tool needs both. Everything else is the same.

**Moves, speech and looks from separate references.** For a scene with planned positions and a recorded line, give each reference one job in a `video_edit` clip: a plain grey 3D video as `reference_video` for where people stand, how they move and what the camera does; the recording as `reference_audio` for the words and the voice; a picture as `reference_image` for the faces, the clothes and the place. Say in the prompt what each one controls, and that the grey look must not come over. Choose a model that takes all three and whose length covers the recording.

## 4. Approve the look, then generate

1. Make one main keyframe. Check it against the brief and show the picture itself. If no card appeared, embed it in the reply as a Markdown image, not a text link.
2. Derive the other keyframes from the approved one, with the original product or character reference attached as well. Describe what has to look the same in every clip, such as the outfit, the place and the direction of the light, in the same words each time. Before a derived keyframe is used, put it next to the approved one: the same face, the same label, light from the same side. If one has drifted, make it again from the approved frame, not from the drifted one.
3. For repeated cast, places or objects, create one `create_topview_canvas_asset_node` each and generate its image into the card with `parentId`. Then create `create_topview_canvas_scene_node` cards that refer to them (a planned scene `duration` must be whole seconds within `sceneDuration.min`…`sceneDuration.max` from `get_topview_canvas_generation_capabilities`), and generate each clip with that scene's `sceneNodeId`.
   - A storyboard picture is made only when the user asks for one. Once the people and places of a scene have pictures, generate it from the scene card with `portal_canvas_generate_scene_storyboard`; with the single submit tool that is `taskType` `storyboard_to_video`, `generationKind` `scene_storyboard` and the `sceneNodeId`, without a prompt or inputs. It can then be the start frame of that scene's clip.
4. Write each prompt for the selected model with `video-prompt-notes.md`, then submit with the tool from the table above: `canvasId`, `capabilityVersion`, `model`, `prompt`, `parameters`, `inputs` and a new `commandId`. Place top-level results with `layout` at free coordinates read from `get_topview_canvas_state`; leave `layout` out when using `parentId` or `sceneNodeId`.
5. Follow progress with `get_topview_canvas_node_details` for the new cards until each reports success or failure. It only reads, so the user is not asked to confirm each check. Wait as `workspace-view.md` describes for where this conversation runs. Follow several clips together. Use `refresh_topview_canvas_generation_task` only if the card has shown no change for several minutes. Submitted is not finished.
6. **Read every submit result before the next one.** Report refused items as "After" in `cost-and-approval.md` says. A picture that was refused for its size or its content is refused in the other items too: replace it before the next submit.

### Clips that join

- Every prompt stands alone. The model has not seen the clip before, so "same as before" or "continues from the last shot" means nothing to it: name the person, the place and the light again.
- Carry the state across the join: what is in which hand, what is open or closed, wet or dry, and the side the light comes from.
- Two clips of the same subject in a row differ clearly in shot size or angle, so the join reads as a cut and not as a jump. A person who leaves the frame on the right enters the next clip from the left.
- When people must keep their places, every prompt gives the number of people, who stands where from left to right, and who faces whom, with one clean picture of each person alone as reference. For more than about six people, make a still of the whole group first and have the user count them. Real measurements, counted props and a fixed camera hold better with a plain grey 3D video of the scene as `reference_video`, when the user has one.
- Start each clip in the middle of the action, and name the picture it ends on.

If the options expired, read them again and use the new version. If parameters are rejected, fix the named fields. `REFERENCE_SIZE_LIMIT` means that the reference video has too few or too many pixels for this model, and nothing was charged: see "Preparing a file" in `media-inputs.md`. Reuse a `commandId` only to repeat an identical submission whose outcome is unknown. Retry a failed clip at most once after correcting the cause and checking the charge against the approved total. If cards overlap, use `normalize_topview_canvas_layout`, with the `parentId` of the group when the cards are inside one.

### Another try

For a result that came out wrong, and not for one more version beside a good one. Look at the result first, compare it with the request, and name in a few words what is wrong. Change only that: keep the model, the settings and the rest of the prompt as they were. Do not send the same request again unchanged.

Did the user name a second, or is only one part wrong? In a clip of about 8 seconds or more, repair that stretch first; make the whole clip again only when the fault runs through it. "One faulty shot inside a longer clip" below says how.

| What is wrong | What to change |
|-|-|
| A product, garment, prop or place looks different | Attach a close picture of that one thing alone in place of a crowded one, name the two or three parts that were wrong, such as the collar, the handle or the roof, and say they must match it. For a real place or dish, attach a photo of it |
| A person or character looks wrong | Attach a correct picture of them, or a clearer and closer one if a picture was already attached |
| Framing, place or size | State the shot size, where the subject stands, what it faces and how much room is around it. For a wrong size, compare it with something next to it, such as "the box reaches her knee" |
| Movement or acting | Name one action, what the hand or body touches, and the picture it ends on. Say what each person looks at. If it was too slow, write "at normal speed" and remove slow words |
| Style, colour or light | Attach a picture with the right look. If there is none, name the light source, its side and the palette |
| Speech, voice or lips | Name the one person who speaks and say that the others keep their mouths closed. Write a hard name or number the way it sounds. Fewer words if the end was cut off. If only the voice is wrong, replace the voice and keep the picture |
| Something appears, vanishes or passes through something | Say where the object is in the first picture, who holds it, and where it is in the last picture |
| Something the user asked for is missing, or something was added | Give the missing event its own shot or sentence. Add no lines or events that the user did not write |
| It does not join the shot next to it | Attach the nearest frame of that shot and list what must match: clothes, what each hand holds, who stands where, time of day |
| Letters, signs or logos | Put the exact words in quotation marks and say where they stand. For letters nobody asked for, ask for plain clothes and blank signs |

If the user only says that they do not like it, look at the result, name two or three things that may be wrong, and ask which one it is before making anything.

**One faulty shot inside a longer clip.** Do not make the whole clip again. Where the live options list `video_clip_edit`, send the whole clip as `source_video`, `clipStartSec` and `clipEndSec` around the faulty shot, the same reference pictures as `reference_image`, and a prompt for that stretch only. The full clip comes back with only that stretch changed. Put both edges on a cut. If the shot is shorter than the shortest stretch, take a model with a shorter minimum before you widen the range. Only the stretch is charged, not the whole clip: price it with `topview_estimate_task_credits`, `canvasTaskType` `video_clip_edit` and the length of the stretch as `duration`, and do not work the price out yourself. If a repair broke something else, keep the repaired stretch, take the rest from the old clip on the timeline, free of charge, and generate again only what is wrong in every version.

A new try that replaces a faulty clip goes on a new card beside the old one, so the user can compare. It needs the user's yes, or an agreed total that already covers it. After two tries with the same fault, stop and offer another way, such as a different reference, a simpler scene or another model. For a product or a face, change the reference picture or make a correct still first and animate that. For speech, replace the voice. For movement, split it into two shots.

### Notes for Seedance 2.5

Use these only when the selected model is Seedance 2.5.

**Task mode.** If the entry advertises `omniReferenceTaskType`, put it under `parameters` with the advertised spelling:

- `auto`: new footage. A reference video may guide style, motion, pace or structure; that alone does not make it an edit.
- `edit`: a change inside existing footage. The source must be attached as `reference_video`.
- `extend`: new footage right before or after a source that stays unchanged. The source must be attached as `reference_video`.

The mode stays the same for every retry and every part of a split. "The next part" or "continue with part 2" is not `extend` when that part has its own footage to change. If the entry does not advertise the setting, leave it out: a new clip can go ahead, but an edit or an extension cannot. Offer a model that has the setting and switch only with the user's agreement; otherwise say which part cannot be made. Never send a paid task to find out what is accepted.

**Prompts.** Write them with `video-prompt-notes.md`. For `extend`, also describe the last moment of the source, what happens next and the closing picture. Every person and object appears once across the join. The length is the new footage only.

### Notes for Topview T1

Use these when the user names Topview T1 or the selected model is `topview-t1`. Send its `model` value unchanged.

- T1 has no draft mode, no 480 resolution, no `omniReferenceTaskType` and no `internetSearch`. Do not carry them over from a Seedance plan unless the entry lists them.
- A reference video does not make a T1 task an edit or an extension. For a change inside footage, use its `video_edit` with the source as `reference_video`.
- For `image_to_video`, send no `aspectRatio`; the start frame sets the shape.
- A `duration` of `-1`, where listed, lets the model choose the length. It is always charged normally, even when free T1 generations are left.

### Improve a finished item

Read the options for the type first, pass the item through `inputs`, and treat each as a new paid step. These make a new card and keep the original.

| Need | `taskType` | Fixed tool |
|-|-|-|
| Higher resolution | `image_upscale`, `video_upscale` | `portal_canvas_upscale_image`, `portal_canvas_upscale_video` |
| Same still from another camera angle | `change_camera` | `portal_canvas_change_camera_angle` |
| New light on a still | `relight` | `portal_canvas_relight_image` |
| Clearer, better-looking faces in a portrait | `enhance_portrait` | `portal_canvas_enhance_portrait` |
| Another facial expression, same person | `expression_adjust` | `portal_canvas_adjust_expression` |
| A still split into a background and separate layers that stay editable in one card | `layer_separation` | `portal_canvas_separate_image_layers`. See "Change one part of a still with layers" |
| Another frame shape for a clip | `crop_video` | `portal_canvas_crop_video` |
| Burned-in subtitles, captions or a logo removed from a clip | `video_remove_watermark` | `portal_canvas_remove_video_watermark`. `parameters.mode` is `auto`, `inside_region` or `outside_region`; the last two also need `regionX`, `regionY`, `regionWidth` and `regionHeight` (0-1 of the frame). `auto` clears the whole frame and can remove subtitles. Use `inside_region` around a mark to keep other subtitles, or `outside_region` to keep the boxed area |
| A time range of a clip, or one frame as a still | `extract_video_clip`, `capture_video_frame` | Only where this connection lists one, or the live options return the type |
| A depth-map video, for compositing or 3D work | `video_depth` | Only where this connection lists one, or the live options return the type |
| Vocals and background sound of a clip as separate tracks | `audio_separation` | Only where this connection lists one, or the live options return the type |

Cropping changes the picture area, not the length.

#### Change one part of a still with layers

Use this to move, resize, hide, swap or redraw one element, such as a logo or a product, while the rest stays as it is. It needs the image layer tools: when `get_topview_canvas_image_layers` is not listed, make the change with `image_edit` instead, or split the still and let the user edit the card on the website.

1. **Split.** Name the elements to separate in `prompt`. The price is per returned picture, background included: 0.2 credits each at 1K, 0.3 at 2K. 4 credits (1K) or 6 (2K) are held at the start and the rest comes back, so the balance must cover that. The result is one image layer card.
2. **Read** the card with `get_topview_canvas_image_layers` until `status` is `ready`. Look at the previews before choosing a layer; names can be wrong. If only a background came back, say so and split again only with a clearer prompt and the user's yes.
3. **Edit** with `edit_topview_canvas_image_layers`: put all changes in one call with the latest `layersUpdatedAt`. If the card changed meanwhile, nothing was written; read it again and repeat what is still wanted. To swap in another picture, it must be an image card on this Canvas with a transparent background. For a white-background picture: upload it for a file ID (`media-inputs.md`), run `topview_remove_background`, call `topview_query_task` with `needCloudFrontUrl: false` and `shortenUrls: false`, then pass `bgRemovedImagePath` to `create_topview_canvas_media_node`. The default link expires and cannot be used as a layer. Hide a layer rather than delete it; `delete_topview_canvas_image_layers` cannot be undone and is only for when the user asks to delete.
4. **Redraw** a layer only when moving or swapping cannot do it. `inpaint_topview_canvas_image_layer` is a new paid step (it uses a free GPT Image 2.5 generation from `topview_get_mcp_free_quota` while any are left, then 0.3 credits each time), so it needs the user's yes. The new version sits above the original, which is hidden and can be shown again.
5. **Merge** with `merge_topview_canvas_image_layers`, free of charge. Open the merged picture and check edges, position and text before showing it. After more edits, pass the earlier merged card as `mergedNodeId` so the same card is updated.

A layer card made from a video frame can be read and edited, but not redrawn or merged here; the user finishes it on the website.

These are all task types of `submit_topview_canvas_generation_task`; call one unsupported only after the live options leave it out. Operations on a video (`video_upscale`, `video_depth`, `video_remove_watermark`, `extract_video_clip`, `capture_video_frame`) measure the clip first. If one fails with `SOURCE_NOT_READY` or `REFERENCE_MEDIA_UNAVAILABLE`, wait 8 to 10 seconds and retry with the same `commandId`; if it fails again, upload the file to the Canvas again and use the new card. `video_depth` takes clips up to 15 seconds on the free path and up to 60 seconds on paid accounts.

## 5. Sound

- **Speech and sound inside a shot** come from the video model. Where `nativeAudio` is offered, turn it on for speaking shots, put the exact line in that clip's prompt, and say who speaks.
- **Music inside clips.** Music made by the video model changes at every cut. For clips that will be joined, describe each clip's sound (the voice, the room, the action) and end that line with "no music"; one track goes over the whole video.
- **A music track made here** (`music`): send `instrumental: true` for a bed without singing, or the words in `lyrics` to have them sung. Where the entry lists `duration`, send the length the user needs; the track can be a second or two off. Where it does not, the model decides the length: say so in the plan and cut the finished track on the timeline. When the user gives a recording to follow, attach it as `reference_audio` and say in the prompt what it controls. Do not only describe it in words. `duration` does not work together with a recording, and a recording can bring singing in even with `instrumental: true`.
- **A speaker across several clips** can drift. Keep one voice description word for word in every clip, naming age, gender, accent, pace and energy. If a clean voice sample is already on the Canvas and the model accepts `reference_audio`, attach it to each speaking clip. Without one, take 2 to 5 seconds of the first approved speaking clip in which only that person talks, as `media-inputs.md` describes under "Preparing a file"; if the voices overlap, do not cut a sample.
- **One narrator across the whole video** is a separate track. `topview_list_voices` and `topview_generate_voice` make it as one file; `topview_query_task` with `shortenUrls: false` returns the address that `create_topview_canvas_media_node` can add to the Canvas. Offer this, or voice-over written into each clip, and state the trade-off. With a separate narration, the picture follows the voice: once the narration exists, read its real length and set the clip lengths from it, rather than fitting the narration to clips already made.
- **Music or narration under the picture:** put it on the timeline yourself. After the picture clips, use `append_clip` with the audio card as `sourceNodeId`, an `audioTrackId` such as `audio-track-1` and its `startMs`. Trim it to the picture with `trim_clip`. With `set_clip_properties`, set `volumeDb` (music about -14 under speech, 0 without speech) and end music with `audioFadeOutSec`. When each sentence belongs to a shot, make one narration card per sentence and start it with its shot. Mute the sound of a clip that has unwanted sound with `set_clip_muted`. All of this is free. Read the timeline back to check it. If the export then fails, export once more without the added sound, deliver that file, and say what is missing.
- `voice_design` creates a sample of a new voice. It does not read a script.

## 6. Join and export

1. Read `get_topview_canvas_timeline`. If it is empty, use it. If it already holds exactly these clips in this order, export it as it is. If it holds anything else, leave it alone and make a new one with `change_topview_canvas_timeline` (`action: "create"` and a clear `name`); pass its `timelineId` in every later call. `list_topview_canvas_timelines` shows what exists.
2. Read each clip's real length from `get_topview_canvas_node_details`. Add the finished clips in order with `edit_topview_canvas_timeline`: `append_clip` operations with a `startMs` worked out from the real lengths, the exact `expectedTimelineEtag`, one `commandId` and 1 to 50 operations. If media details are still being read, wait the stated time and repeat the identical call. If the timeline changed in the meantime, read it again and repeat the check in step 1 before adding anything.
3. Read the timeline back. Before exporting, ask whether to remove the watermark unless the user already chose. Set `removeWatermark` to their choice. For `full_video`, `false` stamps PREVIEW ONLY across the whole picture, suitable for review only. Use `true` for clean output. Report any plan restriction or charge the export returns. Call `submit_topview_canvas_timeline_export` with `exportType: "full_video"` or `"all_segments"` for separate files. Follow `get_topview_canvas_timeline_export` until it finishes, waiting the same way. `list_topview_canvas_exports` finds earlier exports.
4. Compare the length of the export with the plan before calling it finished.
5. Put the finished film on the Canvas: `create_topview_canvas_media_node` with `mediaType: "video"`, the export's `outputUrl` as `url`, and a title that says finished film and its version. An export does not appear among the cards, so without this step users see only loose clips.

Clips on the timeline can be trimmed (`trim_clip`), split (`split_clip`), moved, removed, sped up, muted and set in volume with `edit_topview_canvas_timeline`, free of charge. Captions and transitions are not available through these tools. Say so in the plan and leave the caption text with its times on a text card.

**A set of clips is not the finished video.** When the user asked for one video, or for shots that follow one another, joining them is part of the job. Say so in the plan and settle the watermark choice there, so that the export can follow as soon as the last clip is ready. Lead the reply with that one file. After a redo, put the new clip in the place of the old one and export again. If one shot is still missing, export the rest in order, name the gap, and say what fills it.

## 7. Deliver

Give the finished file first, then the Canvas link for changes. Use `download_topview_canvas_nodes` when the user wants individual clips. If a media link opens an error page, see whether `utm_source=...` was added to the address: removing that added part has fixed it before. The Canvas link is the fallback.
