---
name: product-photos
description: Turn a plain product photo into studio, lifestyle or on-model shots or ad stills, keeping the product exact. Use for "put my product on marble", AI product photography, new backgrounds and try-ons. Not for a full product page set (use product-listing-kit) or images with no product (use quick-image-or-clip).
---

# Product photos

Before choosing a format or presenting a plan, follow [interactive cards](references/interactive-cards.md). Keep specific instructions intact and skip unnecessary choices.

Deliver new photos of the user's real product in better or different settings. What the user asks for outranks the defaults in this skill.

When the Topview tool accepts attribution, include `topviewSkill: "product-photos"` at the top level of the tool arguments for usage statistics.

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
2. **Settle the facts** that the pictures will show and the photo may hide, such as size, state, count, how it is worn and which side differs ([product facts](references/product-facts.md)). Ask for the missing ones together with the plan.
3. **Agree the shots.** For each: setting, light, angle, crop, ratio and use. Use the chosen direction. If still open, offer the optional template choice once.
4. **Review an image set once** with one row per deliverable. For one image proceed directly to [settings and cost approval](references/cost-and-approval.md).
5. **Make one image first**, using the route below. A video made from it stays in the same place.
6. **Compare with the source and the facts:** outline, proportions, size, state, colour, label, number of parts. If the product changed, tighten what must stay the same and ask before paying for another attempt.
7. **Make the rest** in the approved look and deliver with a one-line verdict for each picture: matches, differs or could not check.

## Choose the route

| The user wants | Use |
|-|-|
| A setting they describe, or several products together | `image_edit`, with [Canvas production](references/canvas-production.md) or [Board production](references/board-production.md) as [module routing](references/module-routing.md) says. This is the default |
| To pick from ready scenes, and the product is already cut out | The product photo function in [Board functions](references/board-functions.md) |
| Clothes or an accessory on a person | The try-on function in Board functions for a quick look; `image_edit` when pose, place or a detail matters |
| The same photo from another angle, in new light, sharper, or with other words on it | The matching function in Board functions |
| The product cut out on a transparent background, such as a PNG for a listing | The cut-out task in Board functions |

Board functions work in a Board. In a Canvas use `image_edit` and the Canvas's own edit types, and offer a Board only when they fall short.

A new angle can invent sides the photo never showed. Use a real photo of that side when there is one.

## Writing the edit

Say what stays, then what changes: "Keep the bottle exactly as in the reference: shape, amber glass, white label and pump. It is 15 cm tall and fills about half the frame height. Place it on wet slate beside a window, soft light from the left, shallow focus." One scene per image. Name real materials and light; leave out words such as "stunning".

## A still ad modelled on another ad

The user shows a picture ad and wants one like it for their own product.

1. **Take it apart:** where the product sits and how large it is, where the headline sits and how many lines it has, the background, and the small elements, such as arrows, badges, a review quote or a price tag. Say which of them make the ad work.
2. **Write the new words** and show them with the plan: a headline of 2 to 6 words with one reason to buy, the labels, the price and the button text. Use a price, a rating or a review only as the user gave it.
3. **Make it** with `image_edit`: the user's product photo as the product, the other ad only for the layout. Give every word in quotation marks with its position and size, and say what each arrow points at. Name what must not come over: the other brand, its product and its words.
4. **Ask for 2K** when the picture runs as a paid ad, where the live options offer it; the default can be smaller than an ad placement needs. Give the price with it.
5. **Read every letter** in the result and look at what the arrows point to. For several sizes or headlines, get one picture approved first.

## Clothes and accessories on a model

- Give the garment photo first, then the user's model picture or a model template they picked. Try-on takes no text, so the pose comes from that picture.
- With `image_edit`, describe body, pose and crop so the garment's key details stay visible. Keep cut, length, pattern and closures.
- This shows how an item could look. It does not prove fit or size, so do not label it as a fitting result.
