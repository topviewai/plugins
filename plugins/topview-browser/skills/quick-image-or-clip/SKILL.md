---
name: quick-image-or-clip
description: Make or edit one image, animate a photo, turn text into one short clip, or have a person in a picture copy a video's dance. Use for "animate this photo", posters, photo edits and photo face swaps. Not for product photos (use product-photos), several clips (use script-to-video) or video edits (use edit-existing-video).
---

# Quick image or clip

For a direct image or clip request follow [interactive cards](references/interactive-cards.md). Keep the supplied instructions and skip creative review.

Deliver one good result quickly, saved to the user's Board, or to a Canvas for copied moves. What the user asks for outranks the defaults in this skill.

When the Topview tool accepts attribution, include `topviewSkill: "quick-image-or-clip"` at the top level of the tool arguments for usage statistics.

## Keep the conversation short

The conversation holds a few sentences and pictures. The work is shown in Topview beside it ([where things are shown](references/workspace-view.md)):

- When this app can show web pages beside the conversation, such as an in-app browser, open the project there, visible to the user, as soon as it exists and before you reply: a Canvas once created, a Board after the first submission (`boardUrl`). Keep it open and load later addresses into the same tab.
- Embed every picture the user should look at as a Markdown image in the reply, never only as a link.
- Long text, such as a full script or a scene list, goes onto the Canvas when there is one.

## Send elsewhere

- A real product must stay accurate: `$product-photos` for stills, `$product-video-ads` for ads
- Changing, extending or adding speech to a finished video: `$edit-existing-video`
- Several scenes, or longer than one generation: `$script-to-video`
- A scene from a drama series: `$topview-drama-studio`
- A presenter speaking a whole script to camera: `$talking-avatar-video`
- A whiteboard sketch, a 3D world or a 3D stage: `$sketch-and-3d-scenes`
- Music, a voice-over or a sound effect: `$music-and-voiceover`

Check [module routing](references/module-routing.md) when the size of the job is unclear.

## Steps

1. **Settle the deliverable**: image or clip, ratio, length, and any picture to start from ([media inputs](references/media-inputs.md)). Do not interview the user for a simple request; choose sensible values and state them.
2. **Write the prompt.** If the user supplied a final prompt, use it unchanged. Otherwise describe the subject, setting, light, framing and style; for a clip add one clear action and one camera move, and the sound. Write what the camera would record: what the body does and where the light comes from, not a mood word, and leave out words that only praise the picture, such as "stunning" or "4K". For speech, write the exact line, and the delivery next to it. A clip with several shots gets one block per shot, with its framing, one camera move and one event, and the cut named; on Seedance 2.0 number the shots and leave out the seconds, which it does not follow. A clip longer than about 15 seconds needs a timeline of shots: follow [long clips](references/long-clips.md).
3. **Confirm the settings and price.** A single operation only needs [generation approval](references/cost-and-approval.md). If the user asked for "the cheapest", compare estimates, name one, and quote only that one.
4. **Make and show it** with [Board production](references/board-production.md).
5. **Offer one next step**, such as animating the finished image. It can be used directly, without an upload.

## Ready-made looks

When the user wants a template or a proven look, list them with `topview_list_board_inspiration_collections` and `topview_list_board_inspirations`, free of charge, and offer two or three that fit. Read the chosen one with `topview_get_board_inspiration`, show it with its preset settings, and then quote it like any other generation. For only a style, camera move, light or composition, `topview_list_creative_presets` lists official presets whose prompt text can be added to the user's prompt.

## Editing a picture

Most edits are an `image_edit` with a sentence that says what stays and what changes. Use [Board functions](references/board-functions.md) when the request is exactly one of its jobs: replace words in the picture, repaint one area, swap only a face, another camera angle, new light, crop, or a higher resolution. They change less of the rest. Turning a picture, cutting it into tiles, joining pictures into a grid and reading its main colors are free there. A cut-out with a transparent background is a separate task, described there with the product functions. On a Canvas, [Canvas production](references/canvas-production.md) also offers clearer faces, another facial expression and splitting a still into layers.

## Animating a photo

- Keep the person, product and composition; describe only what moves and how the camera behaves.
- Write the motion in three layers: what the subject does, what the surroundings do (hair, cloth, steam, water, light), and what the camera does. One action and one camera move, each with a speed word such as "slow" or "gentle".
- Say what stays still: the face, the shape of the product, any text in the picture. Name the last moment, such as a hold on the final pose.
- For a portrait or a product, small motion looks more real than large: a blink, a breath, a slow move in.
- For a loop, ask for motion that repeats, such as water, steam or a sway, and use the photo as the last frame too when the model accepts one.
- Use a second picture as the last frame only when the chosen model's options accept it.
- A very short request may be below the model's minimum length. Say so, use the minimum, and place the action in the seconds the user asked for.

## Copying moves from a video

When a person or character from a picture should do the moves of a video, such as a dance, a gesture or a walk:

1. Make it on a Canvas with motion control ([Canvas production](references/canvas-production.md)): the picture as the only `reference_image`, the video as the only `reference_video`. Read the longest source video and the price from the live options for `motion_control`.
2. Frame the picture like the video: the whole body for a dance, the upper body for a gesture. The prompt describes the setting and style; the moves come from the video.
3. Show one plan, and submit with `portal_canvas_generate_motion_control_video` after the yes.

## Several at once

Different pictures or clips can be made together after the user approved the list. Variations of one prompt are an output count. Neither is a way to compare model prices.
