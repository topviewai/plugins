---
name: product-photos
description: Shoot a product photo as high-end commercial, studio, lifestyle or model pictures, keeping the product exact. Use for "make my product look premium", new backgrounds, try-ons, one scene for many products. Not for ad images (use image-ads), page sets (use product-listing-kit) or no product (use quick-image-or-clip).
---

# Product photos

Deliver new photos of the user's real product in better or different settings. What the user asks for outranks the defaults in this skill.

**Every time:**

1. **Attach the user's own product photo to every picture that shows the product,** redos included. If the picture shows how the product is built, or a side that photo does not show, you also need a photo of the whole product and of that side. Ask for it; do not let the model guess.
2. **When people will appear, know the country and how they should look:** age, skin tone, build, clothes. If the user has not said, ask once, with the plan.
3. **For two or more pictures, make one, show it beside the product photo and end the turn.** Make the rest after the user says it is right.
4. **Compare each result with the product photo before you show it:** shape, number of parts, size, the words on the label. Say what differs.
5. **When one is turned down and you do not know why, ask one question about what is wrong** before you make anything. After two tries with the same fault change the method, such as another base photo, a simpler scene or a box around the area. Another model alone is not a new method.

Before choosing a format or presenting a plan, follow [interactive cards](references/interactive-cards.md). Keep specific instructions intact and skip unnecessary choices.

When the Topview tool accepts attribution, include `topviewSkill: "product-photos"` at the top level of the tool arguments for usage statistics.

## Keep the conversation short

The conversation holds a few sentences and pictures. The work is shown in Topview beside it ([where things are shown](references/workspace-view.md)):

- Show the project beside the conversation before your first reply about it, also when you only add to a project that already exists. You can do this whenever your tools include a browser you control; the `cua_repl` tool is one, and its browser `iab` is the in-app browser. Get the project's address (a Canvas once created, a Board after the first submission, `boardUrl`), pass it to `topview_create_sign_in_link` when it is offered, then load the `signInLink` it returns, so the page opens signed in: `await cua.createBrowserTab("iab", signInLink, { visible: true })`. Keep it open and load later addresses into the same tab.
- Embed every picture the user should look at as a Markdown image in the reply, never only as a link.
- Long text, such as a full script or a scene list, goes onto the Canvas when there is one.

## Send elsewhere

- A high-end commercial photo of the product with no words in it, or a look picked from templates or references: load the library Skill `product-photography` before you ask or plan (`search_skills` with that `skillName`, then `read_skill` with the returned `skillId` and `version`) and follow it instead of the steps below. Plain white-background pictures, pictures with words, pictures for an ad placement, sets for a product page, try-ons and cut-outs do not go there. If it cannot be read, say so in one line and continue here.
- A coordinated set or video for a product page: `$product-listing-kit`
- A picture for an ad placement, with or without words on it, an ad modelled on another ad, or several ads to test: `$image-ads`
- A moving ad: `$product-video-ads`
- One thing changed in a finished picture, such as an object, words, light, angle or sharpness: `$edit-existing-image`
- A new picture that has no product to preserve: `$quick-image-or-clip`

## Steps

1. **Find the product photo** with [media inputs](references/media-inputs.md). Use the sharpest one that shows the needed side.
2. **Settle the facts** that the pictures will show and the photo may hide, such as size, state, count, how it is worn and which side differs ([product facts](references/product-facts.md)). Ask for the missing ones together with the plan.
3. **Agree the shots.** For each: setting, light, angle, crop, ratio and use. Use the chosen direction. If still open, offer the optional template choice once.
4. **Review an image set once** with one row per deliverable. For one image proceed directly to [settings and cost approval](references/cost-and-approval.md).
5. **Make the first image**, using the route below, and check it against the source and the facts. If the product changed, tighten what must stay the same and ask before paying for another attempt. A video made from it stays in the same place.
6. **Make the rest** in the approved look and deliver with a one-line verdict for each picture: matches, differs or could not check.

**When the user accepts, turns down or just goes on with a picture or video**, such as "perfect", "use 2 and 4", "animate this one" or "the logo is wrong, leave it", call `topview_review_results` once with everything they judged. Going on with a result counts as accepting it; silence alone or a yes to a price does not. Where a tool takes `labels`, add `skill: product-photos`.

## Choose the route

| The user wants | Use |
|-|-|
| A setting they describe, or several products together | `image_edit`, with [Canvas production](references/canvas-production.md) or [Board production](references/board-production.md) as [module routing](references/module-routing.md) says. This is the default |
| To pick from ready scenes, and the product is already cut out | The product photo function in [Board functions](references/board-functions.md) |
| Clothes or an accessory on a person | The try-on function in Board functions for a quick look; `image_edit` when pose, place or a detail matters |
| Another bag, garment or product on a person in a photo that stays as it is | [Swap a product](references/swap-product.md) |
| The product cut out on a transparent background, such as a PNG for a listing | The cut-out task in Board functions |

Board functions work in a Board. In a Canvas use `image_edit` and the Canvas's own edit types, and offer a Board only when they fall short.

A new angle can invent sides the photo never showed. Use a real photo of that side when there is one.

## Writing the edit

Say what stays, then what changes: "Keep the bottle exactly as in the reference: shape, amber glass, white label and pump. It is 15 cm tall and fills about half the frame height. Place it on wet slate beside a window, soft light from the left, shallow focus." One scene per image. Name real materials and light; leave out words such as "stunning".

## Many products in one look

The same scene for each product of a range, or many shots in one style: follow [image sets](references/image-sets.md). Each picture gets its own product photo.

## Clothes and accessories on a model

- Give the garment photo first, then the user's model picture or a model template they picked. Try-on takes no text, so the pose comes from that picture.
- With `image_edit`, describe body, pose and crop so the garment's key details stay visible. Keep cut, length, pattern and closures.
- This shows how an item could look. It does not prove fit or size, so do not label it as a fitting result.
