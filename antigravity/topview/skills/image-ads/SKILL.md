---
name: image-ads
description: Make still ad images and their post text in the layouts running today, sized for where they run, such as Facebook and Instagram feeds and Stories, Google display, Pinterest and banners. One ad or a set to test. Use for "make Facebook ad images for my product", "5 static ads to test", "a sale banner". Not for video ads.
---

# Image ads

Deliver still ads ready to upload: each picture, with or without words on it, and the post text that runs beside it, made for the placement where it runs and in a layout that runs today ([ad layouts](references/ad-layouts.md)). One ad, or a set in which one thing changes, so the results say what worked. What the user asks for outranks the defaults in this skill.

**Every time:**

1. **Attach the user's own product photo to every picture that shows the product,** redos and other sizes included. If the picture shows how the product is built, or a side that photo does not show, ask for a photo of the whole product and of that side.
2. **Know the country, and how people in the picture should look,** before the plan is final. They belong to the questions of step 1.
3. **For two or more ads, make one, show it beside the product photo and end the turn.** Make the rest after the user says it is right.
4. **Read every word and compare the product** before you show an ad: shape, number of parts, size, label. Say what differs.
5. **When one is turned down and you do not know why, ask one question about what is wrong** before you make anything. After two tries with the same fault change the method, not only the model.

The still-ad rules are in [image placements](references/image-placements.md), ad layouts, [ad image craft](references/ad-image-craft.md) and [ad copy limits](references/ad-copy-limits.md); the steps in [Board production](references/board-production.md) or [image sets](references/image-sets.md), and [cost and approval](references/cost-and-approval.md). The shared files also cover video: skip those parts.

From [interactive cards](references/interactive-cards.md), follow inspecting the source and the cards this session offers. Skip its template choice: still ads take their layout from ad layouts. For a set, the plan's rows are the creative review (`topview_show_brief` where offered, otherwise the plan message), with the price in the same reply, so one answer settles both.

When the Topview tool accepts attribution, include `topviewSkill: "image-ads"` at the top level of the tool arguments for usage statistics. Labels on every quote and generation: category `ad`, type `image-ad`, name, product, platform, angle, variant, and `layout` with the template's name; project and goal with the first.

## Keep the conversation short

The conversation holds a few sentences and pictures. The work is shown in Topview beside it ([where things are shown](references/workspace-view.md)):

- Show the project beside the conversation before your first reply about it, also when you only add to a project that already exists. You can do this whenever your tools include a browser you control; the `cua_repl` tool is one, and its browser `iab` is the in-app browser. Get the project's address (a Canvas once created, a Board after the first submission, `boardUrl`), pass it to `topview_create_sign_in_link` when it is offered, then load the `signInLink` it returns, so the page opens signed in: `await cua.createBrowserTab("iab", signInLink, { visible: true })`. Keep it open and load later addresses into the same tab.
- Embed every picture the user should look at as a Markdown image in the reply, never only as a link.
- On a Canvas, one text card at the left holds the look block, the test sheet and the item list; it is also the [ad record](references/ad-record.md).

## Send elsewhere

- A product photo for a website, a listing or a post, not for an ad placement, such as a studio, lifestyle or on-model shot: `$product-photos`. A clean picture for an ad placement stays here.
- Images for a product page on Amazon, Shopify, TikTok Shop or Etsy: `$product-listing-kit`
- No idea yet what the ads should say, and the user wants directions: `$ad-angles`
- A moving ad: `$product-video-ads`, or `$ugc-video-ads` with a presenter
- Results of ads that already ran: `$scale-winning-ads`
- A poster, flyer or invitation that runs in no ad placement: `$quick-image-or-clip`
- One correction in a finished picture, such as a typo or a stray object, with no new version wanted: `$edit-existing-image`

## Where it is made

Follow [module routing](references/module-routing.md); do not ask the user to choose.

- **All of it goes to the person's one place,** a Canvas unless they chose a Board (`$set-canvas-or-board`): one ad, its brand version, its placement versions and a whole test set alike. Work that continues in an existing Canvas or Board stays there. Name the place in the plan; a new Canvas is created after the yes.
- **On a Canvas** follow "On a Canvas" in image sets; **in a Board** follow [Board production](references/board-production.md).
- **A job only the other place can do,** such as [layers](references/layers.md) on a Canvas or try-on on a Board: say so in one sentence and ask before using it.

## The placement decides the ad

Settle where each ad runs before anything else, in the order of section 1 of image placements. The placement sets:

- the shape and the size to aim for, and the areas kept free of words;
- how many words go on the picture: none for Google display, Performance Max and Amazon custom images; in a feed the clean picture and the brand version (logo, one headline, the product), with the offer on the picture in a sale; a few for Stories and Reels;
- whether a button is drawn: only on an uploaded display banner; elsewhere the platform adds its own;
- the look: made-on-a-phone for an ad planned for Stories, TikTok or Snapchat (a Stories version of a feed ad keeps the feed ad's look), one clean photo in a real setting for Google and Amazon, a realistic inspiring scene for Pinterest, strong colours and work settings for LinkedIn;
- the post text and its lengths. For Google this is the deliverable itself: clean 1.91:1 and 1:1 photos plus the headlines, long headlines and descriptions for Google to combine; a fixed-size banner only when the user asks for one (about 5% of running Google image ads).

Who sees it (new to the brand, knows it, nearly bought) then sets the layout, the words and the button text; the product category sets the layouts to offer first and the palette, light and setting (ad layouts); how to write and draw it is in ad image craft. The main placement is made first; the others are adapted from the approved ad, as section 6 of image placements says.

## Competitors' running ads

When the user names a competitor, asks what others run, or wants ads like the big brands, look before planning. When the category is clear and nobody was named, offer it in the brief with four or five brands that sell to the same buyer. Skip it when the user said not to spend anything or already brought the ads.

Follow [competitor ads](references/competitor-ads.md) for the lookups, what they cost, and what to do when they are not available. For still ads:

- For a brand, read all media types and keep the stills: the image-only filter misses most of them. For a category, `media_type: image` in `social_meta_ads_search` is a fair start.
- Up to four lookups are enough. They need no separate approval; report their cost with the results.
- The copy does not show the picture. Describe a layout only from pictures you opened, and say which ads you judged from the copy alone.
- From the results, say for each brand the template it repeats (layout, words on the picture, shape, offer), with a link to one or two ads, then in two lines what most of them do and what none of them does. Use it to choose the layout; never take a competitor's picture, words or brand. When the user picks one ad to follow, "A still ad modelled on another ad" below applies.

## Steps

1. **Settle the brief in one message.** Product or offer; where it runs, as platform and placement; who sees it; the one thing to say; the offer exactly as given; the language; the brand material: logo file, colours, font names. For a set, how many ads and what should differ. A number of ads counts the main pictures; versions for more placements are an option in the plan. Ask at most three questions in all, each with a suggested answer, counting the [product facts](references/product-facts.md) the pictures need: here they go in this message, not with the plan. What stays open goes into the plan as an assumption. For a simple request choose sensible values and state them.
2. **Get the material and the facts.** With [media inputs](references/media-inputs.md): the sharpest product photo, the logo file, a reference ad, an earlier winner. Look at every picture before planning. Where this conversation cannot open one that is already in Topview, read its Board item with `topview_get_board_task` or its Canvas card with `get_topview_canvas_node_details`: the tool and prompt that made it say what it shows. When they say too little, ask. A product picture made by text-to-image is a generated look-alike: ask in the brief whether it matches the real product. Write the product facts the ad will show, each with where it came from (the user, the product page, the photo), and what must not change: outline, colours, label words.
3. **Choose the layout and write the words.** Section 4 of ad layouts says which column and which of its three layouts fit the user and their material; recommend one with its reason, and name one other. For a long first-person story post, a story picture or a problem photo without words. In a sale, the offer on the picture. For a brand, settle its template with the first ad. Then the words on the picture for each placement, within the counts of that template; the post text within ad copy limits; and how the words go on (ad image craft).
4. **For a set, decide the one thing that changes.** Write what stays the same, then fill the test sheet below. A message test keeps one layout; a layout test keeps one message.
5. **Show one plan and get the yes.** One line per picture with its words, placement, shape and size; the model and the reason for it, in one line; where it is made; the price of the sample and of the whole; for each ad one primary text and one headline (all the options come with the delivery). Settle settings and price under cost and approval:
   - Resolution 2K (section 5 of image placements); the Canvas default is 1K, so set it.
   - Board: quote the first picture. A picture made from another needs that result first, so quote it when its input exists; the yes covers it at the planned price, and only a higher price needs a new yes.
   - Canvas: estimates from `topview_estimate_task_credits` for the same model and settings, called estimates.
   - Crops are free on the Canvas (measured 2026-12-24) and on the Board. Canvas `extract_palette` shows no price: mark it "not priced yet" and read the charge of the first one; on the Board it is free.
   - One take of each picture. For the sample, offer a second take to pick from as an option, with its price.
6. **Make the sample.** For one feed ad, the pair from section 1 of ad layouts: the clean picture with an even area for the headline, then the brand version made from it with `image_edit`, only the logo and the headline added, or in a sale the offer. For a set, the hardest picture (image sets). Read the live options for `image_edit`, or `text_to_image` when there is no product photo, and choose the model as ad image craft describes.
7. **Check it** with "Review each picture" in ad image craft: the product first, then the words, the placement, the layout and the look. Fix in the order that file gives, one fault at a time, from the approved picture or the original photo.
8. **Make the rest** from the approved sample with image sets: the look written once, every item listed, a review side by side, and redos only for the weak ones.
9. **Adapt to the other placements** from the approved ads, as section 6 of image placements describes: which ad goes there, then crop, move with layers, lay out again, or make its own version. The same applies to an ad the user made elsewhere and brings in to resize.
10. **Deliver**: each ad shown, with its name, placement, measured size, the words on it and all its post text options; the test sheet for a set; the facts you assumed; what is still left for a design editor; what was actually charged; and the next test worth running with the number that will decide it.

**When the user accepts, turns down or just goes on with a picture or video**, such as "perfect", "use 2 and 4", "animate this one" or "the logo is wrong, leave it", call `topview_review_results` once with everything they judged. Going on with a result counts as accepting it; silence alone or a yes to a price does not. Where a tool takes `labels`, add `skill: image-ads`.

## Where each job goes

| The user wants | Board | Canvas |
|-|-|-|
| An ad from the product photo (default) | `image_edit`: the product photo first, a layout reference second if there is one | The same, as `reference_image` inputs |
| An ad without a product: a service, an app, an event, a sale | `text_to_image`, or `image_edit` with the logo, the app screen or the brand's own picture | The same |
| Clothes shown worn, from a flat lay | Try-on in [Board functions](references/board-functions.md), or `image_edit` with the fit written out and called a guess | `image_edit` with the fit written out and called a guess; try-on needs a Board: ask first |
| Another headline, price or language on an approved ad | Text replacement in Board functions; it keeps the rest of the picture | Layers, or `image_edit` on the ad: "change only these words, keep everything else" |
| One element moved, hidden or swapped while the rest stays exactly as it is | Layers need a Canvas: ask first, then bring the ad onto one | Layers |
| Another shape | The free crop in Board functions | `image_crop` |
| A sharper file for upload | Higher resolution in Board functions | `image_upscale` |
| The stills as short clips | "Turning a set into clips" in image sets | The same |

## Test sheet

What stays the same: product, look, placement, offer and post text, unless that is what is tested.

| Ad | What changes | What it tests | Words on the picture | Post headline and primary text | Placement and shape | Judged by | File |
|-|-|-|-|-|-|-|-|

The original or the first ad is the control and comes first. Different messages or moments get letters (A1, B1, C1), versions of one a number (A1, A2). Say before the ads run how they are judged: the link click rate for a picture or headline; for an offer moved onto the picture, the click rate first, then the cost per purchase; for an app, the cost per install or sign-up. Compare at equal budget and audience.

- **To learn which picture works,** give each ad its own ad set with the same budget, or use the platform's own A/B test: ads in one ad set do not get equal spend.
- **To run a set and let Meta pick,** as leading brands do with 76% of their stills, upload 3 to 5 pictures in one template into one ad. It finds a strong picture fast but says little about why. Plan it this way when the user asks for a set to run rather than a test.

Do not predict a winner. When the numbers are in, `$scale-winning-ads` reads them.

## A still ad modelled on another ad

The user shows a picture ad and wants one like it for their own product or offer. The other ad is a plan to follow, not a picture to copy.

1. **Take it apart into zones:** background, product, second picture, headline, line, badge or price, logo, button, small print. For each, its place, size and number of lines, and whether it is kept or replaced. Say in one sentence what makes the ad work, as a formula that can be reused: "a large customer quote above the product, five stars, the offer in a tag".
2. **Write the new words** for every replaced zone and show them with the plan. Use a price, a rating or a review only as the user gave it.
3. **Make it** with `image_edit`: the user's product photo as the product, and the layout described in words from the zones. Attach the other ad as a layout reference only when the words are not enough, and name what must not come over: the other brand, its product, its colours, its people and its words.
4. **Read every letter** in the result and look at what any arrows point to. For several sizes or headlines, get this one approved first.

## Do not

- Invent a review, rating, sales figure, award, discount, deadline or "best seller" badge, even as a placeholder.
- Call an ad ready at a size you did not read from the result, or stretch or shrink a picture to a shape. A feed ad squeezed into a story is not a story ad.
- Put words, a logo or a button on a picture meant for Google display or an Amazon custom image, or draw a button where the platform adds its own.
- Send the same prompt again to fix a fault the prompt causes, or start a fix from a failed picture.
- Change more than one thing between the ads of a test without saying that the test can then no longer tell what made the difference.
- Publish or launch anything. The user uploads the ads.
