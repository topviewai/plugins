---
name: product-listing-kit
description: Build the images and video for a product page on Amazon, Shopify, TikTok Shop, Etsy or similar. Use for "make my Amazon listing images", main and gallery images, A+ style visuals and listing videos. Not for ads (use product-video-ads or image-ads), a few photos (use product-photos) or research (use amazon-research).
---

# Product listing kit

Deliver media that helps a shopper judge the exact item: what it is, how big it is, how it works, what is included. What the user asks for outranks the defaults in this skill.

**Every time:**

1. **Attach the user's own product photo to every picture that shows the product,** redos included. If the picture shows how the product is built, or a side that photo does not show, you also need a photo of the whole product and of that side. Ask for it; do not let the model guess.
2. **When people will appear, know the country and how they should look:** age, skin tone, build, clothes. If the user has not said, ask once, with the plan.
3. **For two or more pictures, make one, show it beside the product photo and end the turn.** Make the rest after the user says it is right.
4. **Compare each result with the product photo before you show it:** shape, number of parts, size, the words on the label. Say what differs.
5. **When one is turned down and you do not know why, ask one question about what is wrong** before you make anything. After two tries with the same fault change the method, such as another base photo, a simpler scene or a box around the area. Another model alone is not a new method.

Before choosing a format or presenting a plan, follow [interactive cards](references/interactive-cards.md). Keep specific instructions intact and skip unnecessary choices. Keep coordinated listing assets together in one place.

When the Topview tool accepts attribution, include `topviewSkill: "product-listing-kit"` at the top level of the tool arguments for usage statistics.

## Keep the conversation short

The conversation holds a few sentences and pictures. The work is shown in Topview beside it ([where things are shown](references/workspace-view.md)):

- Show the project beside the conversation before your first reply about it, also when you only add to a project that already exists. You can do this whenever your tools include a browser you control; the `cua_repl` tool is one, and its browser `iab` is the in-app browser. Get the project's address (a Canvas once created, a Board after the first submission, `boardUrl`), pass it to `topview_create_sign_in_link` when it is offered, then load the `signInLink` it returns, so the page opens signed in: `await cua.createBrowserTab("iab", signInLink, { visible: true })`. Keep it open and load later addresses into the same tab.
- Embed every picture the user should look at as a Markdown image in the reply, never only as a link.
- Long text, such as a full script or a scene list, goes onto the Canvas when there is one.

## Send elsewhere

- An ad to stop someone scrolling: `$product-video-ads`, or `$image-ads` for a still ad
- One or a few photos with no product page in mind: `$product-photos`
- Choosing what to sell: `$find-winning-products`
- Keywords, competitors or reviews without new media: `$amazon-research` or `$shopee-research`

## Steps

1. **Read the listing.** Use the link, the user's notes or an export. Record the exact variant, size, materials, what is in the box, and every claim with its source, plus the [product facts](references/product-facts.md) the pictures will show. List what is missing or contradictory. Note the marketplace and country; when the user named none, ask with the plan.
2. **Find what shoppers doubt.** Use reviews and questions the user supplied or that are public on the page. For an Amazon listing, marketplace data can add reviews, search terms and competitors: when that would change the plan, use [research data](references/research-data.md) and [Amazon lookups](references/amazon-lookups.md).
3. **Get the product photos** with [media inputs](references/media-inputs.md). Reading a link gives facts. In a Canvas, importing it into a product card can also bring in the page's photos. Continue with the plan meanwhile.
4. **Plan the set** with [listing media plan](references/listing-media-plan.md) and the [marketplace rules](references/marketplace-rules.md), which decide whether pictures may carry text, how many there are and how long the video is. Each item answers one shopper question.
5. **Show one brief for the set** with one row per item and media set to image or mixed. Keep the chosen direction. Accept changes to the scope in chat and confirm [generation costs](references/cost-and-approval.md) separately.
6. **Make the first image**, the one that shows most of the product. Once the user says it is right, make the remaining set in the same place ([module routing](references/module-routing.md)): [Canvas production](references/canvas-production.md) or [Board production](references/board-production.md). In a Board, [Board functions](references/board-functions.md) has ready scenes, clothes on a model, exact text replacement and higher resolution.
7. **Make the video** if the user wants one. Make it where the set is.
8. **Deliver in gallery order**, each image shown in the reply or by its result card and each video linked, with the purpose of each file, a one-line verdict (matches, differs or could not check), the measured size and background of the main image, and anything the user must add, such as text overlays.

**When the user accepts, turns down or just goes on with a picture or video**, such as "perfect", "use 2 and 4", "animate this one" or "the logo is wrong, leave it", call `topview_review_results` once with everything they judged. Going on with a result counts as accepting it; silence alone or a yes to a price does not. Where a tool takes `labels`, add `skill: product-listing-kit`.

## Do not

- State a marketplace's size, length or background rule from memory. Use the [marketplace rules](references/marketplace-rules.md) with their date, or its current official page.
- Say that a picture meets a rule you did not measure.
- Add accessories, colours, certifications or results that the real product does not have.
- Use before-and-after pictures as proof of an effect that was generated.
