---
name: ad-hook-variants
description: Make several versions of one video ad for testing; usually the opening changes, the body stays. Use for "give my ad three new hooks", "A/B test this ad", other presenters, places or lengths. Not for new messages (use ad-angles), one ad (use product-video-ads), stills (use image-ads) or results (use scale-winning-ads).
---

# Ad hook variants

Before choosing a format or presenting a plan, follow [interactive cards](references/interactive-cards.md). Keep specific instructions intact and skip unnecessary choices.

Deliver a small test set in which one thing changes, so the result tells the user what made the difference. What the user asks for outranks the defaults in this skill.

When the Topview tool accepts attribution, include `topviewSkill: "ad-hook-variants"` at the top level of the tool arguments for usage statistics.

## Keep the conversation short

The conversation holds a few sentences and pictures. The work is shown in Topview beside it ([where things are shown](references/workspace-view.md)):

- Show the project beside the conversation before your first reply about it, also when you only add to a project that already exists. You can do this whenever your tools include a browser you control; the `cua_repl` tool is one, and its browser `iab` is the in-app browser. Get the project's address (a Canvas once created, a Board after the first submission, `boardUrl`), pass it to `topview_create_sign_in_link` when it is offered, then load the `signInLink` it returns, so the page opens signed in: `await cua.createBrowserTab("iab", signInLink, { visible: true })`. Keep it open and load later addresses into the same tab.
- Embed every picture the user should look at as a Markdown image in the reply, never only as a link.
- Long text, such as a full script or a scene list, goes onto the Canvas when there is one.

## Send elsewhere

- One ad only: `$product-video-ads` or `$ugc-video-ads`
- Different reasons to buy, offers or buyers: `$ad-angles`. Those are directions, not versions.
- Results from ads that already ran, and no decision yet: `$scale-winning-ads`
- Other shapes for other platforms: `$adapt-ads-for-platforms`
- Versions of a still image ad, such as other headlines, pictures or offers: `$image-ads`
- Keeping the footage of an existing ad and swapping its product, presenter or location, including one version per replacement: `$video-remake`.

## The rule that makes it a test

Change one thing in a set. Everything else stays: product, offer, proof, close, shape. If the user wants more to change, explain in one sentence that the test can no longer say what caused the difference, then do as they ask.

| What changes | What is reused | Paid work |
|-|-|-|
| Opening (default) | The same body clip in every version | One body and one opening for each version |
| Presenter | Script, place, product, framing | A hero frame and a full video for each version |
| Place or style | Script, presenter, product | A hero frame and a full video for each version |
| Length | Script idea, hero frame, any whole clips that fit | Only the clips that have to be new |

Recommend the opening first: it usually decides whether people stay, and it costs least to vary.

## Steps

1. **Start from one approved ad or direction.** Use a clip that is already in Topview, or write the script with [ad script craft](references/ad-script-craft.md). For an opening test the body must make sense after every opening, so it starts on a clean cut and does not repeat the hook.
2. **Write the versions.** Default to three, or use the user's number. For openings use [hook set](references/hook-set.md). For anything else give each version its one change, its hero frame and its reason to exist.
3. **Review the versions together.** On Canvas keep the detailed lines with the project. One text card per version, next to the shared part, with its exact lines. Use one brief for a production set or a short reply for writing alone. Include what stays, how many versions and what will be generated ([cost and approval](references/cost-and-approval.md)). For openings list each version's first line and first picture, and say plainly that three versions need one body and three openings, not three full ads. Let the user drop any version.
4. **Approve one still for each version** before paying for video. Get references from [media inputs](references/media-inputs.md).
5. **Produce** one version first. Show it for creative review and end the turn. Continue within the approved total once the user has seen it and answered.
   - Keep all versions of one ad together, where [module routing](references/module-routing.md) says: [Canvas production](references/canvas-production.md) or [Board production](references/board-production.md).
   - Openings, or anything joined: assemble each version on its own timeline as in the hook set reference.
6. **Deliver** the versions named as in the [ad record](references/ad-record.md), and the test sheet with one line on what a win by each version would tell the user.

**When the user accepts or turns down a picture or video**, such as "perfect", "use 2 and 4" or "the logo is wrong, leave it", call `topview_review_results` once with everything they judged. Silence or a yes to a price is no verdict. Where a tool takes `labels`, add `skill: ad-hook-variants`.

## First reply

Cover these points in the brief or the reply without duplicating them.

1. What stays the same in every version.
2. The test sheet below, with the original ad as the first version.
3. What has to be made. For openings: one body, used in all versions, plus one opening each. Clips can be trimmed on the timeline for free, but the full generated length is paid. Give the opening the shortest length the model can make, then trim it or the body to reach the total.
4. What to approve first.

## Test sheet

| Version | What changes | What it tests | Exact first line | Decided by | File |
|-|-|-|-|-|-|

Fill "Decided by" before the ads run: three-second view rate for an opening, hold rate for a new middle, click rate for a new close, then purchase rate for the whole ad. Compare at equal budget and audience. Versions placed in one ad set do not get equal spend; for a fair comparison give each version its own ad set with the same budget, or use the platform's own A/B test. Do not predict a winner or promise results. When the numbers are in, `$scale-winning-ads` reads them.
