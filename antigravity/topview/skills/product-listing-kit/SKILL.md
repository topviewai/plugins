---
name: product-listing-kit
description: Build the images and video for a product page on Amazon, Shopify, TikTok Shop, Etsy or similar. Use for "make my Amazon listing images", main and gallery images, A+ style visuals and listing videos. Not for social ads (use product-video-ads), a few photos (use product-photos) or research (use amazon-research).
---

# Product listing kit

Deliver media that helps a shopper judge the exact item: what it is, how big it is, how it works, what is included. What the user asks for outranks the defaults in this skill.

When calling any Topview tool during this skill, include `topviewSkill: "product-listing-kit"` at the top level of the tool arguments for usage statistics.

## Keep the conversation short

The conversation holds a few sentences and pictures. The work is shown in Topview beside it ([where things are shown](references/workspace-view.md)):

- When this app can show web pages beside the conversation, such as an in-app browser, open the project there, visible to the user, as soon as it exists and before you reply: a Canvas once created, a Board after the first submission (`boardUrl`). Keep it open and load later addresses into the same tab.
- Embed every picture the user should look at as a Markdown image in the reply, never only as a link.
- Long text, such as a full script or a scene list, goes onto the Canvas when there is one.

## Send elsewhere

- An ad to stop someone scrolling: `$product-video-ads`
- One or a few photos with no product page in mind: `$product-photos`
- Choosing what to sell: `$find-winning-products`
- Keywords, competitors or reviews without new media: `$amazon-research` or `$shopee-research`

## Steps

1. **Read the listing.** Use the link, the user's notes or an export. Record the exact variant, size, materials, what is in the box, and every claim with its source. List what is missing or contradictory.
2. **Find what shoppers doubt.** Use reviews and questions the user supplied or that are public on the page. For an Amazon listing, marketplace data can add reviews, search terms and competitors: when that would change the plan, use [research data](references/research-data.md) and [Amazon lookups](references/amazon-lookups.md).
3. **Get the product photos** with [media inputs](references/media-inputs.md). Reading a link gives facts. Importing it into a product card on a Canvas can also bring in the page's photos; then make the images on that same Canvas. Continue with the plan meanwhile.
4. **Plan the set** with [listing media plan](references/listing-media-plan.md). Each item answers one shopper question.
5. **Show the whole plan, item by item** ([cost and approval](references/cost-and-approval.md)), so the user can approve everything or only, for example, the main image.
6. **Make one image first.** Confirm that shape, colour, label and scale match the real product, then make the rest with [Board production](references/board-production.md). [Board functions](references/board-functions.md) has ready scenes, clothes on a model, exact text replacement and higher resolution.
7. **Make the video** if the user wants one. Use [module routing](references/module-routing.md): one clip on a Board, or joined clips with [Canvas production](references/canvas-production.md).
8. **Deliver in gallery order**, each image shown in the reply and each video linked, with the purpose of each file and anything the user must add or check, such as text overlays and the marketplace's current rules.

## Do not

- State a marketplace's size, length or background rule from memory. Check its current official page, or tell the user to check it.
- Add accessories, colours, certifications or results that the real product does not have.
- Use before-and-after pictures as proof of an effect that was generated.
