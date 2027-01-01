---
name: edit-existing-image
description: Change a picture the user has and keep the rest. Add, remove or replace things, retouch faces, swap clothes, fix or translate words, change background, color, light or style, restore, sharpen, crop or cut out. For new pictures or animation use quick-image-or-clip. For product scenes or try-ons use product-photos.
---

# Edit an existing image

Deliver the same picture with only the named change. What the user asks for outranks the defaults in this skill.

When the Topview tool accepts attribution, include `topviewSkill: "edit-existing-image"` at the top level of the tool arguments for usage statistics.

A precise edit needs no template or creative review ([interactive cards](references/interactive-cards.md)).

## Keep the conversation short

The conversation holds a few sentences and pictures. The work is shown in Topview beside it ([where things are shown](references/workspace-view.md)):

- Show the project beside the conversation before your first reply about it, also when you only add to a project that already exists. You can do this whenever your tools include a browser you control; the `cua_repl` tool is one, and its browser `iab` is the in-app browser. Get the project's address (a Canvas once created, a Board after the first submission, `boardUrl`), pass it to `topview_create_sign_in_link` when it is offered, then load the `signInLink` it returns, so the page opens signed in: `await cua.createBrowserTab("iab", signInLink, { visible: true })`. Keep it open and load later addresses into the same tab.
- Embed every picture the user should look at as a Markdown image in the reply, never only as a link.
- Long text, such as a full script or a scene list, goes onto the Canvas when there is one.

## Send elsewhere

- A new picture from words, or a photo that should move: `$quick-image-or-clip`
- The user's product in a new scene or on a model: `$product-photos`; a set for a product page: `$product-listing-kit`
- A new still ad, or a finished one in other placements, headlines or offers: `$image-ads`
- A change inside a video: `$edit-existing-video`

## Steps

1. **Look at the original** ([media inputs](references/media-inputs.md)). Note its width, height and shape, then write two short lists: what changes, and what must not. Everything the user did not name belongs in the second list. Ask only when the target is unclear, such as which of two people.
   - Closed eyes, a face swap or a face too small to recognise: ask once whether there is another clear photo of the same person. Without one, say that the new part of the face is a guess.
2. **Choose the route** from the table below. Do all the changes in one edit when one instruction can hold them; every further round redraws the picture a little. If one of them needs a box, make them all with `image_inpaint` and a box for each.
3. **Write the edit** and pick the model from the table in [Board functions](references/board-functions.md); it comes before the preferred model of the live options. Then show the settings and price and get the yes ([cost and approval](references/cost-and-approval.md)).
4. **Make one picture** in the place that [module routing](references/module-routing.md) gives: with [Board production](references/board-production.md), or with [Canvas production](references/canvas-production.md). For a batch, get the first one approved before the rest.
5. **Compare it with the original** before calling it done:
   - the change is there, and it is on the right person or thing;
   - faces, hands, logos, small print and colors are the same, except where the user asked for a change;
   - nothing was cropped, added or lost near the edges and beside the changed area.

   Give one line: what changed, and anything that differs. If it is wrong, start again from the original, not from the wrong result, and in a Board follow "Another try" in Board production. If the change is right and only one small thing is off, such as a hand left behind, or the user wants a further change, edit the good result: pass its exact `boardOutputId`, or its card on a Canvas, name only the new change, and list again what stays. A slight color shift carries over into the next edit; mention it, and do not sell another picture just for that.

**When the user accepts, turns down or just goes on with a picture or video**, such as "perfect", "use 2 and 4", "animate this one" or "the logo is wrong, leave it", call `topview_review_results` once with everything they judged. Going on with a result counts as accepting it; silence alone or a yes to a price does not. Where a tool takes `labels`, add `skill: edit-existing-image`.

## Choose the route

Settings, sizes and boxes are in Board functions, under "Changing a picture".

| The user wants | Use |
|-|-|
| Something added, removed, replaced or recolored; another expression, hair or outfit; words changed or translated; another background, sky or season; an old photo restored or colored; haze or a color cast fixed; the whole picture in another art style | `image_edit`, with the ratio of the original. This is the default |
| Another bag, garment or product in place of the one in the picture | [Swap a product](references/swap-product.md) |
| The same, but the shape lies between the offered ratios, such as 1314 x 1160 | `image_inpaint` with a box around each area. It keeps the shape |
| The same, but one sentence cannot say for sure which one is meant, such as one of thirty equal boxes | `image_inpaint` with a box around it |
| An object removed together with its reflection or shadow on the floor | `image_inpaint` with a box around the object and one around the reflection |
| A blurred or low-quality photo made clear | `image_edit` with the model named there for blurred faces. If the photo is getting another edit anyway, do that edit directly with the default model, and say that the picture may come out clearer too |
| A dark photo made brighter, or "make it look better" when the photo is dark | `image_edit` with the model named there for dark photos. It is a correction, not new light |
| A picture that is already clear, only larger | `image_upscale` |
| Another person in the photo, clothes included | `image_character_swap`. To keep the outfit and pose, `image_edit` with both pictures |
| Only the face from another photo | `image_face_swap` |
| Light from another side, another time of day or a studio look; another camera angle | `image_relight`, `image_change_angle`. An angle can invent sides the photo never showed, and the result can be smaller |
| Cropped, turned, cut into tiles or joined into a grid | The matching function, without charge. It does not redraw the picture |
| The subject on a transparent background | The cut-out task |
| One thing made much larger or smaller, by about half or more | `image_inpaint` as an edit of its own, with one box over the space it has now and the space it will take |
| A small change of size, which a redraw tends to ignore; things moved or hidden; or a picture that stays editable in parts | "Change one part of a still with layers" in [Canvas production](references/canvas-production.md) |

The names in the table are Board functions. **On a Canvas** the models and the wording are the same, and most of these jobs are task types there too. Read what each one takes now with `get_topview_canvas_generation_capabilities`, and send every setting, the ratio included, in `parameters`:

- `image_edit`, `image_upscale`, `relight`, `change_camera` and layers are there. Exact words, a face swap and a person swap have no function of their own: use `image_edit` and name the target by position and look, with the second picture as another reference.
- `image_inpaint` takes one area for each edit: `regionX`, `regionY`, `regionWidth` and `regionHeight`, each 0 to 1 of the picture. For an object and its reflection, draw one area over both. When areas far apart have to change, use `image_edit`.
- `image_crop` (`x`, `y`, `width`, `height`, each 0 to 1), `image_rotate` (`angle`), `image_grid_split` and `image_collage` (`rows`, `cols`) are free there as well.
- When the live options leave out what the job needs, say so in one sentence and ask before using a Board.
- One edit needs no text card with a brief; the original and the result are enough.

## Writing the edit

Say what stays first, then the change (for brightness and color the other way round, see below): "Keep the three people, their faces, clothes, the table and the light exactly the same. Remove the man in the yellow shirt on the left and fill the space with the beach behind him."

- Point at the target by position and look: "the fourth adult from the left, in the dark shirt".
- For a removal, say what should be there instead. When the person to remove touches someone who stays, name each arm and hand that goes with them, and say where the neighbour's own arm goes now. Tell the user about that new pose with the price. In the result, look for a hand or arm left behind.
- For something added, say where it stands, what it touches, which way it faces and how large it is next to a named thing. If there is no room, choose with the user: let it cover a little of a neighbour, or show a wider view, which redraws the edges.
- For brightness, haze or color, start with the change and how strong it is, such as "clearly brighter at first glance", then one short line on what stays. A long list of what stays can leave the photo as dark as before, but do name the sky and strongly colored things such as cars: a strong brightening can change them. For "make it look better", name the one or two faults you see and correct only those.
- For words, give the old and the new text in quotation marks, and keep the font, size and color. Read every letter in the result. For a translation, show the translated lines with the price, keep names, prices and dates unless the user says otherwise, and choose short wording when the new text is longer.
- For a face, name one small change, such as "a slight, natural smile", and keep the identity, age and skin texture. Do not add "beautiful" or "perfect"; they change the person.
- For another art style, describe the style by its lines, color and shading. Keep the person's face shape, real eye size, nose, smile, hair and age, and leave out the line about skin texture.
- For a product, name its shape, color, label and small print among the things that stay.
- For two pictures, say what each one is for: "the first is the photo to edit; take only the face from the second".

## Limits to state before paying

- An edit is redrawn, so very small differences outside the change are possible. If the user needs every other pixel untouched, say that this cannot be promised.
- Detail that a blurred or damaged photo no longer shows is a guess. Say so when it is a face or a document. Colors added to a black-and-white photo are a guess too.
- A generation that returned no picture and no charge can be tried once more in other words. If a box around a face is refused again, offer `image_edit` instead; when no offered ratio matches, say first that the edges will be cut.
- An exact print size, such as an ID photo: make the edit in the nearest offered ratio with room around the head, then use the free crop. The crop sets the shape, not an exact pixel count or print resolution. Say that an office may refuse an edited photo when it is for an official document.
- Making a picture wider or taller has no function of its own here. Offer the free crop, or `image_edit` with the new ratio and a prompt that only continues the background. Say that the second redraws the picture, and compare the subject closely.
