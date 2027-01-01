---
name: scale-winning-ads
description: Read the results of ads you have already run and decide what to make next. Needs an export, table or screenshot from your ad account. Use for "which ad is winning", "my ads are getting tired", performance reviews and new versions of a winner. Not for first versions of a new ad (use ad-multiplier).
---

# Scale winning ads

Before choosing a format or presenting a plan, follow [interactive cards](references/interactive-cards.md). Keep specific instructions intact and skip unnecessary choices.

Deliver a clear reading of the numbers, a decision for each ad, and a small plan for the next round. What the user asks for outranks the defaults in this skill.

When the Topview tool accepts attribution, include `topviewSkill: "scale-winning-ads"` at the top level of the tool arguments for usage statistics.

## Send elsewhere

- Nothing has run yet: `$ad-angles` for directions, `$ad-multiplier` for versions
- Other sellers' ads: `$find-viral-videos`
- Changes to the user's own finished ad, with no results to read: `$ad-multiplier`
- The next version is already decided: go straight to the skill that makes it

## Steps

1. **Get the numbers.** Topview cannot read an ad account. Ask for an export, a table or screenshots with one line for each ad: platform, dates, spend, impressions, three-second views, longer views, clicks, purchases and their value. In the same request, ask for these too if the export has them: frequency or reach, cost per thousand impressions, launch date, rows per day or week, and views at 25, 50, 75 and 100%. Work with what is there and name what is missing. Keep organic posts, paid ads and live selling apart; their numbers are not comparable.
2. **Match each line to its ad** with the [ad record](references/ad-record.md). If the names do not match, ask; never guess which video a line belongs to. Look at the ads themselves when they are available. Describe an ad's opening, proof and offer only from the video, the record or the script; without them, write "not seen". If the record holds an earlier round, mark each of its versions first: won, lost, too early or unclear, by the figure that was to decide it, with one line on what it taught, losers included.
3. **Check that the comparison is fair**, then read it, with [reading results](references/reading-results.md).
4. **Decide for each ad:** grow, fix, stop or undecided, with the one number that decided it. "Undecided" is a normal answer after a week.
5. **Plan the next round.** Default: three new versions of the winner, each changing one thing, and one new direction. If nothing can be read yet, the next step is to keep the ads running and come back with a new export on a named date; say how much more data is needed, and do not make new versions only to have a plan. If the numbers are enough and every ad is weak, fix the weakest step of the most promising ad. If the user wants a schedule, add a short test calendar: ad, what changes, launch date, the date to read the results, and who does it.
6. **Show the plan** ([cost and approval](references/cost-and-approval.md)) and hand each item to the skill that makes it:

| Change | Skill |
|-|-|
| New openings, presenter, background, product or lines | `$ad-multiplier` |
| A new picture, headline or offer for a still ad | `$image-ads` |
| Another seller's video, made for this product | `$video-remake` |
| Another platform or shape | `$adapt-ads-for-platforms` |
| A new language with a presenter | `$ugc-video-ads` |
| A new reason to buy | `$ad-angles` |

7. **Update the record** with the results and the new ads, so the next review starts from it.

## Do not

- Change bids, budgets or campaigns, or promise a return. Budget advice stays general.
- Explain a result with something nobody saw or measured. Write "likely" and say how to test it.
- Change several things in a winner at once; the next result would explain nothing.
