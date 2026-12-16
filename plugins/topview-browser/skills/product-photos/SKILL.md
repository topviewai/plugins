---
name: product-photos
description: Turn a plain product photo into studio, lifestyle or on-model shots or ad stills, keeping the product exact. Use for "put my product on marble", AI product photography, new backgrounds and try-ons. Not for a full product page set (use product-listing-kit) or images with no product (use quick-image-or-clip).
---

# Product photos

Deliver new photos of the user's real product in better or different settings. What the user asks for outranks the defaults in this skill.

When calling any Topview tool during this skill, include `topviewSkill: "product-photos"` at the top level of the tool arguments for usage statistics.

## Keep the conversation short

The conversation holds a few sentences and pictures. The work is shown in Topview beside it ([where things are shown](references/workspace-view.md)):

- When this app can show web pages beside the conversation, such as an in-app browser, open the project there, visible to the user, as soon as it exists and before you reply: a Canvas once created, a Board after the first submission (`boardUrl`). Keep it open and load later addresses into the same tab.
- Embed every picture the user should look at as a Markdown image in the reply, never only as a link.
- Long text, such as a full script or a scene list, goes onto the Canvas when there is one.

## Send elsewhere

- A coordinated set or video for a product page: `$product-listing-kit`
- A moving ad: `$product-video-ads`
- A picture that has no product to preserve: `$quick-image-or-clip`

## Steps

1. **Find the product photo** with [media inputs](references/media-inputs.md). Use the sharpest one that shows the needed side. Ask for another view if the requested angle shows a part the photo does not.
2. **Agree the shots.** For each: setting, light, angle, crop, ratio and use. When the user is vague, propose three different directions in one line each and recommend one.
3. **Show the plan and get the yes** ([cost and approval](references/cost-and-approval.md)).
4. **Make one image first**, using the route below. [Module routing](references/module-routing.md) covers work that grows into video.
5. **Compare with the source:** outline, proportions, colour, label, number of parts. If the product changed, tighten what must stay the same and ask before paying for another attempt.
6. **Make the rest** in the approved look and deliver with one sentence.

## Choose the route

| The user wants | Use |
|-|-|
| A setting they describe, or several products together | `image_edit` with [Board production](references/board-production.md). This is the default |
| To pick from ready scenes, and the product is already cut out | The product photo function in [Board functions](references/board-functions.md) |
| Clothes or an accessory on a person | The try-on function in Board functions |
| The same photo from another angle, in new light, sharper, or with other words on it | The matching function in Board functions |
| The product cut out on a transparent background, such as a PNG for a listing | The cut-out task in Board functions |

A new angle can invent sides the photo never showed. Use a real photo of that side when there is one.

## Writing the edit

Say what stays, then what changes: "Keep the bottle exactly as in the reference: shape, amber glass, white label and cap. Place it on wet slate beside a window, soft light from the left, shallow focus." One scene per image. Name real materials and light; leave out words such as "stunning".

## Clothes and accessories on a model

- Give the garment photo first, then the user's model picture or a model template they picked.
- Describe body, pose and crop so the garment's key details stay visible. Keep cut, length, pattern and closures.
- This shows how an item could look. It does not prove fit or size, so do not label it as a fitting result.
