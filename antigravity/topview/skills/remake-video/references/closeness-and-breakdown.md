# Closeness and breakdown

## Two levels

| | Same style | Close remake |
|-|-|-|
| Look, light, camera language | Keep | Keep |
| Content and story | New | Keep, except listed replacements |
| Shot order and framing | New | Keep |
| Pace | Adapt | Keep |
| Words | New for this brief | Same meaning and timing, with the new product and language. Words on screen stay as they are, except those that belong to the other business |

"Use this look for my tea shop" is same style. "Same shots, my product" is a close remake. If the user asks for a close remake and also a different story, explain the conflict and ask which matters more.

## Breakdown table

| Time | Shot and camera | Action | Exact words and speaker | Job (hook, proof, close) | Keep or replace |
|-|-|-|-|-|-|

Add one line each for the visual style, the cutting pace, and the sound: on-camera speech, voice-over or none. If words are unclear, ask for them; do not invent a transcript.

- **Action:** what people do and how their faces change (looks down, frowns, smiles), not emotion words. When an action passes through three or more states, write it as start → turn → end; a close remake keeps that arc.
- **Opening:** its type, such as problem or result first.
- **On-screen text:** word for word, with time and position. Mark each one kept or replaced.
- **Pace:** the number of cuts per 10 seconds, and the number of spoken words a second. The new version keeps both.
- **Where each part of the picture comes from:** filmed or generated footage, text or a logo laid on top, a still background, a screen recording. Prompts cover the footage and the words on screen (next section). A logo or a screen recording is added in an editor.
- **Platform elements** in the source, such as a username, a progress bar or the platform's own captions: mark them "not kept".

## Words on screen

Many people watch without sound. In an ad, write these into the clip prompt, even when the source has none, unless the user wants no text:

| When | What |
|-|-|
| Opening | A headline of two to six words |
| Middle | One short line for each selling point, while the shot shows it |
| Close | Product name, price or offer, and what to do next, on screen for at least 2.5 seconds |

- In a close remake, keep the source's words on screen letter for letter, such as "Before" and "After" or a title that names nobody. Replace only what belongs to the other business: its brand, products, services, claims, prices, offers and places. Change the language for another market, and leave out platform marks such as a username. Make no small edits beyond that: a title one or two words away from the source's can come out as a mix of both.
- In a same-style video, write new titles.
- Give each text word for word, with its position and seconds, and list them in the plan so the user can correct them. Keep them out of the bottom fifth and the right edge, where the platform's buttons sit. Use a price, an offer or an address only as the user gave it.
- For words that must be exact, such as an address, a web link or a close with several lines, first make a still with the words with `image_edit` and read it. Then make that shot from the still with `image_to_video`, or attach it as a `reference_image`.
- Read every letter and number in the result. When one is wrong, make only that clip again.

## Which reference each clip uses

**Words, sound and places in the source.** The model sees the whole picture of a reference video, the words on it included, and hears its music. Decide what to do about each block of text by what you attach:

| What you attach | The words on it |
|-|-|
| The source as `reference_video`, and its words stay the same, or the new video has none or completely different ones | Leave them. Write the ones that stay into the prompt exactly as they are |
| The source as `reference_video`, and part of a block of text changes, such as the shop name, the service or the price under a title that stays | Clear that block from the source first, or make that shot as its own clip without the reference video. Otherwise the old lines can come over with the title |
| A still from the source, as a `reference_image`, with a Seedance model | Clear its words first with `image_edit`. Compare the result with the still, and do it again if anything but the words changed, because the clip copies that too. Seedance 2.5 can copy the whole title even when the prompt says that the words are not part of the shot |
| The same still, with another model | No separate step. Say in the clip prompt what the still gives, such as the framing and the light, and that the words on it are not part of the shot |
| A still from the source, as the start frame | Only when all its words stay or have been cleared, because the clip opens on that exact picture. Otherwise attach it as a `reference_image` |

- To clear a block of text from the source video, use `video_remove_watermark` with `inside_region` around it ("Improve a finished item" in Canvas production). The box applies to the whole length of the clip. When another shot has something you need in the same place, make the shot with the text as its own clip instead. Put this step, or the `image_edit` for a still, in the estimate.
- Sound: `audio_separation` with `mode` `split-audio-video`, where the live options return it; it is free. The silent video appears after `refresh_topview_canvas_generation_task` on the card it makes. Use the silent video as the reference.
- A real shop, house or street: describe another specific place in the prompt. When a shot shows the other business's own room or its sign, make that shot as its own clip without the reference video. The room and the sign can come over even when the prompt and a picture name the new place.

**Parts that move.** When a selling point is something that opens, presses, pours or folds, the model invents the part it has not seen. Ask for a photo of that state. When there is none, make a still of it with `image_edit`, have the user confirm that it is right, and attach it to that shot.

Read the selected model's live input roles and limits before deciding the split.

1. **The model accepts a reference video.** Use a `video_edit` generation (the reference-guided clip in Canvas production) with the source as `reference_video`, and product or person images as `reference_image`. Give the source the jobs of style, motion and pace. Give each image one identity job.
   - If the model advertises `omniReferenceTaskType`, use `auto` for the first clip. The source is guidance here, not footage to edit.
   - Longer than one clip: make the first, wait for the real result, then continue from that result with `extend` if advertised. The length of an extension is only the new footage. Do these in order, not in parallel. If `extend` is not advertised, make the video with route 2 instead and tell the user it follows the source less closely.
   - Each image keeps only its own job. It must not take over motion, camera, pace, framing or background from the source unless the user gave it that job.
2. **The model does not accept it.** Make one keyframe in the agreed style with the user's product, get it approved, derive the others, and generate from those frames. The prompt then has to carry the structure itself: for a close remake, one block per shot with its time range from the breakdown (on Seedance 2.0, its shot number instead), the framing, one camera move and one event, and the cut between blocks named. Tell the user this follows the structure less closely.

If the source is longer than the model accepts, a shorter excerpt has to be prepared first, for the first clip only: later clips continue from the generated result. The Topview tools cannot cut it; see "Preparing a file" in media inputs, or ask the user. Do not submit a paid test to find out whether an input is accepted.
