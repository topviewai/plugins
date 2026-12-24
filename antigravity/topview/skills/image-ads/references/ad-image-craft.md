# Ad image craft

A still ad gets about a second in the feed. It tells one thing, to one buyer, and the picture does most of the telling. Where it runs decides its shape, words and look ([image placements](image-placements.md)); this file is how to make it.

## One picture, one message

- **One focal point:** the product, the result, or the headline when the ad is text-led. Then the headline, then one proof or offer, then the logo. Nothing else competes.
- **Many messages, one on the picture.** When the user has several, one goes on the picture, two support it in the post text, the rest wait for another ad.
- **When the product leads, it fills 40 to 75% of the frame's height** (of its width for a wide product), in the light and place of the ad, with a real contact shadow. Leave an even, quiet area for the words and name it in the prompt: "the top third is plain".
- **Choose the kind of picture first:** a clean picture without words, the brand version with logo and one headline, or a words-led layout. What runs today, the default pair for one feed ad and the brand template are in section 1 of [ad layouts](ad-layouts.md).
- **When words go on, the picture is still not the post:** at most a headline, one short line, and the offer or one proof. Words on the picture add to the post headline; they do not repeat it.
- **It must sell with the words covered.** If the picture alone says nothing, change the picture, not the words.
- **No platform frames:** no drawn like bar, profile row or the platform's own button.
- **An app's screen is the product.** Show the user's own screenshot on a real phone in a hand or on a table, or as a flat screen card, attached as Image 1 and kept word for word and number for number. A phone held in a hand is a photo, not a platform frame. No drawn store badges.

## Layouts and category

Choose the layout from [ad layouts](ad-layouts.md): how often each runs, seventeen templates with their zones, words and a layout line for the prompt, and the first three layouts per category for smaller sellers and for leading brands. One layout per ad, at most two mixed. A layout needs real material: leave out any whose proof the user cannot supply.

Who sees the ad points to the layouts too (section 4 of image placements).

## Words

- **Headline:** 2 to 8 words, one idea, in the buyer's words. Lead with the result, the feeling or the problem, not the brand name. Specific beats impressive: "Dries in 10 minutes" over "Amazing results". Running brand headlines: "Quiet. Crafted. Epic.", "Your holidays, protected.", "The $50 cashmere crew is back".
- **Whole picture, by layout** (medians of running ads): brand version 8 to 12 (in use 8, product hero 10); offer 13 to 16; chat or notes screenshot about 15; feature callouts 17 to 21; review card about 19; a text post 40 to 100. Any other layout at most about 25. One short line under the headline, at most 8 words.
- **Uploaded banners:** most running ones carry 6 to 12 words, half with a drawn button; the smallest sizes take fewer.
- **Lines:** 1 to 4 words per headline line, broken where the meaning breaks, never one word alone on the last line.
- **Offer and price:** exactly as the user gave them, with the currency; ask for a missing currency. With a sale price and an old price both given, write "<price> (was <old price>)". Never work out a percentage nobody gave.
- **Button text:** 1 to 3 words, only where the placement table says it is drawn. "Learn more" for people who do not know the product, "Shop now" for those who do. Buttons are drawn on 2% of smaller sellers' feed ads and 9% of leading brands' stills, mostly business software ("Learn more") and "Find a store"; a consumer ad writes the call to action as one underlined line, if at all.
- **Post text:** primary text, headline and description for each ad, within the lengths in image placements and the counts in [ad copy limits](ad-copy-limits.md). Give them with the plan; they are free.
- **Say what it is** to people who do not know the brand: the headline or a small line names the kind of product ("Budgeting for couples"). It counts in the words.
- **A real customer's words** go beside the product, hands or a plain card, not beside a made-up face that would read as that customer, unless the user gives that customer's photo.
- **Only true facts:** what the user said, the product page says or the photo shows. Headlines may be written; quotes, ratings, press names, figures and offers only come from the user. Never strengthen, combine or extend a claim. Stars, badges and icons are claims too. Use none rather than a placeholder.
- **Five headlines that really differ** change more than wording: the reason to buy (time, money, effort, looks, confidence), the form (question, number, problem, result, quote) and the length. A synonym is not a new headline.
- When you rewrite the user's own words, show both and let them choose.

## Type and layout

- **Margins:** at least 6 to 8% of the width around the edge, more where the placement keeps an area free.
- **Size and contrast:** the second line 0.4 to 0.6 of the headline's size, on one line inside the margins; under a headline of two or three words it may go down to 0.3. Words at least 3 to 1 against what is behind them, better 4.5 to 1; on a busy photo, a plain panel or a soft dark gradient behind them.
- **Few styles:** two type styles at most, one accent colour. Numbers as digits.
- **Where things sit by shape:** 4:5, headline high and the offer low, at least 8% above the bottom edge; 9:16, a centred band between the keep-free areas; 1:1, centred or on thirds; 1.91:1, product on one side and words on the other.
- **Logo:** small, the same corner across a set, clear space of half its height around it. With no logo file, set the brand name as lettering in a style close to theirs, say that it imitates their logo, and offer to swap the file in later with layers.
- **Colours:** from the logo file or an old ad; with neither, from the product photo or the app screen. The free palette function gives exact values but runs as a job: give colours by eye in the plan, and read the exact ones as the first step after the yes.

## Words in the picture

Tell the user before the first paid picture whether words go on the picture and, if so, how:

| Way | Use for | How |
|-|-|-|
| None: the words go in the post text | The clean feed picture, catalogue look, Google display and Performance Max, Amazon custom images, story pictures and problem photos | Write "no added words, letters, numbers or logos anywhere in the picture; the only printed words are those already on the product" and leave the Words lines out of the prompt pattern. Clocks, signs, packaging and screens bring invented letters and digits: show the hour with light, keep packaging plain, turn screens away. Check the picture for stray letters |
| Drawn in the picture | The brand version's headline, an offer or price, feature labels, a review, a button where one is drawn | A model whose live `labels` or `intro` name text or typography; few models carry labels, so read the intros. The model marked preferred is a default, not the best at words. The brand version may use another model than its clean picture, since it is an edit of it. Quality high where offered, xhigh only on request. Every word in quotation marks with its position, size, weight and colour, and "no other words". Then read every letter, number and currency sign |
| An empty area, words added in a design editor | An exact brand font, an exact logo, small print or legal text, long lists, a placement that wants no words | Make the picture with the area left empty. Give the words, positions and sizes, and the colours as hex values |
| Split into layers after the picture is approved | Moving a block of words, removing one, several prices or headlines on one picture | [Layers](layers.md) |

Image models imitate a style of lettering, not a font file. Ask for "a heavy condensed sans-serif in white", and say plainly when the brand's own font must be exact. Small, dense text often fails: say so before paying for it. A logo file attached as a reference can come out changed: compare it with the file, and if it differs, leave its corner empty or swap the real logo in with layers.

## Prompt pattern

Write the prompt in English and the words on the picture in the ad's language. Start with the constraints.

```text
CONSTRAINTS: Image 1 is the real product. Keep it exactly as shown: shape, parts, colours, label and every printed word. Exactly one {product}. Render only what is written below: no other words, logos, badges, stickers, props or buttons; the only other printed words are those already on the product. Words spelled exactly as quoted, letter for letter.

A {ratio} still ad for {placement}.
{Image 2 is the layout only: take where things sit, not its product, brand, colours, people or words.}
Focal point: the {bottle} from Image 1, about 55% of the frame, lower centre.
Setting and light: {a surface and place that suit the product and the brand}, {light source and side}, a real contact shadow.
Words:
- Headline "{Dries in 10 minutes}": top third, centred, large heavy sans-serif, {#2B2B2B}.
- Line "{Water-based, no smell}": under the headline, half its size.
- {Offer "{20% off this week}": a solid {#E4572E} tag beside the product.}
Keep the {top 14% and bottom 35%} free of words and logo. Leave the {lower-right corner} empty for the logo.
No phone frames or platform bars. Ratio {4:5}.
```

- On a Canvas, write each reference as its `<<@shortCode>>` where the pattern says Image 1 or Image 2, with a matching `reference_image` input (section 3 of [Canvas production](canvas-production.md)).
- Call the product by what it is and point to its photo. Describe a colour or material only where the photo leaves it unclear, and then only as the photo shows it ([product facts](product-facts.md)); more words can pull it away from the photo. The rest goes into the review.
- Write light and mood as things that can be seen: where the light comes from, what the surface is, how deep the shadow is.
- Leave out empty quality words ("stunning", "8k") and the usual tells: sparkles, lens flares, starbursts, neon glow, chunky badges, rows of stars, emoji icons, walls of words, exclamation marks.
- Without a product photo, describe the subject instead of Image 1. Repeat the ratio in the settings, not only in the words.

## What a test set changes

Write what stays the same first, then change one thing per ad, so the result says what worked. A set that changes two things is a range, not a test, and another shape or a new colour is not a new ad. Order the ads from the most usual to the furthest, and say for each what a win would mean.

| Changes | Stays | Cheapest way |
|-|-|-|
| Reason to buy (the message) | Product, look, offer | A new picture for each |
| Layout, or the clean picture against the brand version | Message, offer | A new picture for each; the brand version is made from the clean one with only the logo and headline added |
| Scene, person, light or angle | Words, layout | Edit the approved ad: "keep everything, change only the background to …"; a picture made again from the prompt drifts |
| The moment, for a story post | Post text, headline, look block, the person | A new picture for each in the same look block: the struggle, the turning point, the result; a problem photo without the person is a fair fourth |
| Headline | Picture, layout, everything else | One approved picture, then one word change per headline (text replacement or layers) |
| Offer | Picture, headline | As headline |
| Post text only | The picture | One approved picture with four or five post texts: free |

While pictures are tested, the post text is one primary text and one headline, the same on every ad: Meta mixes several text options per ad, and the test could no longer tell what won. Several messages share one layout; several layouts share one message. A single testimonial is one ad of the set, not the template for all of them.

For people who do not know the brand, test the scene or the message first; for people who visited, the angle of the product or the offer. Three or four ads plus the original is enough for one round; never more than six. Keep one unchanged ad as the control.

## Other languages

Settle the words in every language before any picture, keep brand names in their own letters, and shorten rather than shrink the type. Make the words-free master once, or change only the word layers, so the picture stays the same in every language. Start with the longest language and any non-Latin or right-to-left script, with a model labelled for text. Read every letter in each language.

## Review each picture

Look at the picture at full size and at phone size, about 400 pixels wide. Answer each line with matches, differs or could not check:

1. **Product, before anything else** (when the source photo itself was made by text-to-image, compare with it and say that the real product may differ): outline and proportions; colours in the same places; material and surface; logo, label, stitching, cap and printed words; nothing added (added branding always fails); whole, not cut through or covered by words or a button; the scene unchanged where the photo's own scene was kept. Verdict: match, mismatch, or cannot tell, and whether you judged it at full size or small. A lifestyle photo used as the source is checked at full size.
2. **Words and facts:** every word, number and currency sign as approved, joined across line breaks; nothing added, such as "free shipping", "best seller", a web address, a QR code or a sign in the background; nothing missing.
3. **Placement:** size measured; nothing in the keep-free areas; the button drawn only where the placement wants one; it looks made for that placement, not like an AI demo; the headline readable at phone size.
4. **Layout:** what its template in ad layouts requires holds, such as real reviews word for word, the user's own before and after pictures, the offer letter for letter, every callout line ending on the part it names.
5. **Look:** one focal point; no generic template look (the brand's own template is fine), no neon glow, piles of badges and arrows, plastic skin, fake brush lettering or stock-photo scene. With a competitor's logo on it, would it still work? Then it is too generic.
6. **People:** hands, fingers, faces and skin look real.
7. **Set:** side by side, one family in the brand's template, no two pictures the same; the picture and its post text give the same reason to buy.

Verdict per picture: ready, fix the words, or redo, with the reason.

## Faults and the first fix

Fix in this order: the product, then wrong facts, then the layout. Start every fix from the last approved picture or the original photo, never from a failed picture.

| Fault | First fix |
|-|-|
| The product changed, the rest is right | Swap the real product in with [layers](layers.md), cut out from its photo |
| The product changed throughout | A sharper photo of that side, the product larger in the frame, fewer competing words |
| The logo changed | Leave its corner empty for an editor, or swap the logo file in with layers |
| One word or number wrong | Board: text replacement in `board-functions.md`. Canvas: layers, or `image_edit` on the ad with "change only these words, keep everything else", then compare |
| Letters garbled in several places | Fewer words; a model labelled for text; or the empty area and a design editor |
| The layout reference's product, brand or words came through | Describe the layout in words and leave the reference out |
| Words over a keep-free area | Move them with layers |
| Words appeared that nobody asked for | Hide that layer, or "no other words anywhere" |
| The product looks pasted on | One light direction, a contact shadow, the surface it stands on |
| A label too small to read came out garbled | Turn that side away or out of focus; never redraw the label's words |
| Several pictures of a set share a fault | Change the look block, not each picture |
| A set drifts apart | The same look block word for word, the approved sample attached |

One change per paid attempt. After two failures on the same fault, change the method and ask before paying again.
