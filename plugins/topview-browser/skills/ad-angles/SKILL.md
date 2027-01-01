---
name: ad-angles
description: Plan what your ads should say. Turns a product, launch or offer into several ad directions, with copy and an opening picture for the ones you pick. Use for "give me ad ideas", "what angle should we test", concepts and briefs. Not for making one ad (use product-video-ads) or versions of one ad (use ad-multiplier).
---

# Ad angles

Before choosing a format or presenting a plan, follow [interactive cards](references/interactive-cards.md). Keep specific instructions intact and skip unnecessary choices.

Deliver a short brief and a few directions that give people different reasons to buy, so the user can choose what to make. Planning is free apart from a few small data lookups; pictures are an optional extra. What the user asks for outranks the defaults in this skill.

When the Topview tool accepts attribution, include `topviewSkill: "ad-angles"` at the top level of the tool arguments for usage statistics.

## Keep the conversation short

The conversation holds a few sentences and pictures. The work is shown in Topview beside it ([where things are shown](references/workspace-view.md)):

- Show the project beside the conversation before your first reply about it, also when you only add to a project that already exists. You can do this whenever your tools include a browser you control; the `cua_repl` tool is one, and its browser `iab` is the in-app browser. Get the project's address (a Canvas once created, a Board after the first submission, `boardUrl`), pass it to `topview_create_sign_in_link` when it is offered, then load the `signInLink` it returns, so the page opens signed in: `await cua.createBrowserTab("iab", signInLink, { visible: true })`. Keep it open and load later addresses into the same tab.
- Embed every picture the user should look at as a Markdown image in the reply, never only as a link.
- Long text, such as a full script or a scene list, goes onto the Canvas when there is one.

## Send elsewhere

- The direction is clear and one ad is wanted: `$product-video-ads`, or `$ugc-video-ads` with a presenter
- One direction, several versions: `$ad-multiplier`
- Still image ads, made now: `$image-ads`
- What competitors are running, as the whole question: `$find-viral-videos`
- Numbers from ads that already ran: `$scale-winning-ads`
- No product chosen yet: `$find-winning-products`

## Steps

1. **Fix what is being pushed now.** The product or range, and the occasion: a launch, an offer, a season, a bestseller, stock to clear. The occasion changes the directions more than anything else, so ask for it when it is missing. Then the goal, buyer, market, language and platforms. Ask at most three questions, each with a suggested answer, and take the rest from the page or notes the user gave.
2. **Collect the evidence that already exists:** product facts, reviews, competitor notes, earlier ad results. Use what is in the conversation first. Then, unless it already holds competitor ads or the user said not to spend anything, check what competitors advertise with [competitor ads](references/competitor-ads.md). These small lookups need no separate approval; use at most five: the named brands, or, with only a product, one category search and then the pages of up to two brands it shows. Take from it only what the directions need, which is what each ad promises and its link, and report the cost in one line. When the lookups fail or return nothing, say so in one line, continue, and mark the directions as assumptions.
3. **Write the brief and the directions** with [directions](references/directions.md). Default to three. Take each direction from a different row of its "reason to buy" table, so at most one of them sells the product as a gift, and at most one as a deal. The reply always shows the brief, with "not given" where something is missing, and for each direction: buyer, reason to buy, **proof on camera**, opening, hero frame, and what it is based on. After a competitor check, start with two lines on what the ads you read have in common and what none of them says.
4. **Recommend an order.** Say which one to make first and why, and which rests on the weakest evidence. Let the user pick, merge or drop.
5. **Write the copy for the chosen ones** with [ad script craft](references/ad-script-craft.md): the full timed script, a headline and the post text.
6. **Show it before paying for video, if the user wants to.** One hero frame for each chosen direction makes them easy to compare and costs less than a video. Follow "Hero frame" in ad script craft, [media inputs](references/media-inputs.md), [cost and approval](references/cost-and-approval.md), and [Canvas production](references/canvas-production.md) or [Board production](references/board-production.md) as [module routing](references/module-routing.md) says.
7. **Hand over.** Give the directions their letters in the [ad record](references/ad-record.md), and name the skill that makes the first one. Stop there unless the user asks for the video.

**When the user accepts, turns down or just goes on with a picture or video**, such as "perfect", "use 2 and 4", "animate this one" or "the logo is wrong, leave it", call `topview_review_results` once with everything they judged. Going on with a result counts as accepting it; silence alone or a yes to a price does not. Where a tool takes `labels`, add `skill: ad-angles`.

## When the user continues

The next message often belongs to another skill. Open that skill before answering, even if a few lines seem enough, and give everything its first reply asks for.

| The user then wants | Open |
|-|-|
| One of the directions as an ad | `$product-video-ads`, or `$ugc-video-ads` with a presenter |
| Several versions of one direction | `$ad-multiplier` |
| Still image ads for one or more directions | `$image-ads` |

## Do not

- Turn the competitor check into a report. The directions are the answer; the ads support them.
- Present one idea in three wordings as three directions.
- Invent customer quotes, numbers, offers or deadlines to make a direction stronger.
- Say which direction will win. Each one is a guess to test.
