---
name: sketch-and-3d-scenes
description: Plan pictures and shots visually on a Topview Canvas. Draw notes, boxes and arrows on a whiteboard, turn a picture into an explorable 3D world, or stage people, props and cameras in 3D. Use for "sketch the layout", annotated references and camera blocking. Not for a finished image (use quick-image-or-clip).
---

# Sketch and 3D scenes

Before choosing a format or presenting a plan, follow [interactive cards](references/interactive-cards.md). Keep specific instructions intact and skip unnecessary choices.

Help the user plan a picture or a shot with the Canvas whiteboard and 3D tools, then use what comes out as a reference for images and video. What the user asks for outranks the defaults in this skill.

When the Topview tool accepts attribution, include `topviewSkill: "sketch-and-3d-scenes"` at the top level of the tool arguments for usage statistics.

## Keep the conversation short

The conversation holds a few sentences and pictures. The work is shown in Topview beside it ([where things are shown](references/workspace-view.md)):

- Show the project beside the conversation before your first reply about it, also when you only add to a project that already exists. You can do this whenever your tools include a browser you control; the `cua_repl` tool is one, and its browser `iab` is the in-app browser. Get the project's address (a Canvas once created, a Board after the first submission, `boardUrl`), pass it to `topview_create_sign_in_link` when it is offered, then load the `signInLink` it returns, so the page opens signed in: `await cua.createBrowserTab("iab", signInLink, { visible: true })`. Keep it open and load later addresses into the same tab.
- Embed every picture the user should look at as a Markdown image in the reply, never only as a link.
- Long text, such as a full script or a scene list, goes onto the Canvas when there is one.

## Send elsewhere

- Making the finished image or clip from the plan: `$quick-image-or-clip`
- A whole video planned scene by scene: `$script-to-video`, which can use the pictures made here

## Start

Everything here is a card on a Canvas ([module routing](references/module-routing.md)). Open or create the Canvas with [Canvas production](references/canvas-production.md) and show it beside the conversation. Find the cards with `get_topview_canvas_state`: a whiteboard has the type `whiteboard`, a 3D world `world_3d`, a 3D stage `director_stage`.

Some steps happen only on the Topview website, where the user does them. Say exactly which button or card, and continue when the user replies "done".

## Whiteboard

For a layout sketch, notes on a picture, or a simple diagram. Drawing costs nothing.

1. **Get a whiteboard card.** Only the website adds one: the user clicks Whiteboard in the Canvas toolbar. A picture from the Canvas can be placed on it from the whiteboard's own asset drawer.
2. **The whiteboard must be closed on the website** while you draw, because an open whiteboard saves over your change when it closes. Say so when you ask.
3. **Read it** with `get_topview_canvas_whiteboard`: its size (1600 by 900 by default), the `whiteboardEtag`, and each object with its index.
4. **Plan the drawing**: everything inside the board with a margin, labels about 40 to 60 in size, one color per meaning, arrows for movement and camera direction, and a label on every box.
5. **Draw** with `edit_topview_canvas_whiteboard`: the `whiteboardEtag` as `expectedEtag`, and up to 50 `operations`. Each operation is one flat object with an `action`:
   - `add` with a `kind`: `text` needs `left`, `top` and `text`; `rect` and `ellipse` need `left`, `top`, `width` and `height`; `arrow` needs `x1`, `y1`, `x2` and `y2`. Optional: `color` as `#RRGGBB`, `strokeWidth`, `fontSize`, `opacity`, and `textStyle` (`solid`, `background` or `outline`).
   - `update` or `delete` with the object's `index` from the read, each index once per call.

   For example `{"action": "add", "kind": "text", "left": 80, "top": 40, "text": "Sofa", "fontSize": 48, "color": "#1F2937"}`. Pictures and brush strokes can only be moved or deleted. If the whiteboard changed in the meantime, nothing is written: read it again and redo the call.
6. **Read it back** and say in one sentence what is now on it. The card's picture on the Canvas refreshes only after the next export on the website.
7. **To use it as a reference**, the user opens the whiteboard and chooses Export and exit: a picture card appears under it. Pass that card as a `reference_image` and say in the prompt what it controls, such as the layout or where each person stands.

## 3D world

Turns one picture into an explorable 3D World (Atlas) on the website, so several shots come from one consistent place.

1. **Start from one picture card** on the Canvas ([media inputs](references/media-inputs.md)). Text-only and video inputs are not supported: if the user only describes a place in text, generate an image first. Wide interior or outdoor views with clear spatial depth work best; tight close-ups on plain backdrops lack room context.
2. **Read live options and pricing** with `get_topview_canvas_generation_capabilities` for `world_3d`. Default to `atlas-draft`; pick `atlas-refined` only when the user asks for higher quality. If `world_3d` is not in the capability list, direct the user to create the scene in 3D World (Atlas) on the Topview website.
3. **Quote the total once and confirm**: the listed price covers both automatic multi-view capture and 3D reconstruction. Show the plan and total credits and wait for one yes, as [cost and approval](references/cost-and-approval.md) describes.
4. **Generate and keep polling**: call `portal_canvas_generate_3d_world` with the picture card as `reference_image` and an optional `prompt`. Keep calling `refresh_topview_canvas_generation_task` with the same `nodeId` and `taskId` until status is `success` or `fail` (each refresh advances the multi-step pipeline automatically). Never submit a second task to check progress, and tell the user that `atlas-refined` takes longer than `atlas-draft`.
5. **Share the Canvas link**: the user opens the 3D World (Atlas) card on the website to walk around, capture additional angles, and send screenshots back to the Canvas as picture cards. You cannot move inside the world or take screenshots yourself, so suggest which views the planned shots need.
6. **Use those pictures** as start frames or place references for clips.

## 3D stage

A 3D stage holds people, props and cameras for blocking a shot. The user adds the stage and its objects on the website; a stage that was never opened there has no scene yet.

1. **Read it** with `get_topview_canvas_3d_scene`: each object's name, position, rotation, scale and `entityVersion`, the cameras' field of view and look-at point, and the `sceneSequence`.
2. **Move things** with `edit_topview_canvas_3d_scene`: a new `requestId`, the `sceneSequence`, and up to 20 operations, each with an `action`, the object's ID as `targetId` and its `expectedEntityVersion`. `update_node` changes the name, visibility, position, rotation in degrees and scale, and for a camera also `fov` and `lookAt`. Locked objects cannot change. Deleting the active camera, a parent or an animated object is refused. On a version conflict nothing changed: read again and send the edit again with a new `requestId`.
3. **Read it back** and describe the result in plain words, such as "the presenter stands left of the table, the camera at eye height looks at her".
4. **Adding objects, rendering and video export happen on the website.** When the user renders a frame, use that picture as a reference, like a whiteboard export.

**When the user accepts, turns down or just goes on with a picture or video**, such as "perfect", "use 2 and 4", "animate this one" or "the logo is wrong, leave it", call `topview_review_results` once with everything they judged. Going on with a result counts as accepting it; silence alone or a yes to a price does not. Where a tool takes `labels`, add `skill: sketch-and-3d-scenes`.

## Do not

- Draw on a whiteboard that is open on the website.
- Say that a whiteboard or a stage changed without reading it back.
- Promise a rendered picture or an exported video from the 3D stage; only the website makes them.
