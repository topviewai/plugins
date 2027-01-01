# Cost and approval

What the user says in this conversation outranks the defaults here, including a budget they already set.

## Credits are always visible

Generation and data lookups spend Topview credits, and the user always sees what they spend:

- Show the price with the generation settings before asking for spending approval. Keep creative review cards free of pricing.
- After data lookups, say what they cost when you report the results.
- When the work is delivered, report what was actually charged (see "After").
- The balance is too low for the work. Say so once, with the amount needed, the amount available and the gap, and offer a smaller scope. Never shrink the request without saying so, and never send the user to a purchase page.

Keep it to the figures that matter: one cost line for the plan, not a price list. Price tiers and model comparisons are for when the user asks about cost, price or their balance, or set a budget.

Before the first paid step, estimate the work (below) and compare it with `topview_get_credit`, so the job fits the balance and nothing stops halfway.

## Getting the yes

Confirm the price once per request. A template choice or creative review without a price never authorizes spending.

- For a single generation with a confirmation card, let that card collect approval. For a task without a card, show the plan and total once in chat.
- For a set, versions or a multi-step video, give one short list in chat with item counts and the estimated total. Ask once for the whole request. Narration and music belong in it too: for narration made sentence by sentence, price one sentence and multiply. Mark any unpriced item and ask about just that item when priced. Keep content reviews separate from payment.
- Recheck the price after changes. Within the approved scope, ask again only if the total would exceed the agreed amount. A confirmed failure with no charge can be retried within that amount. Check uncertain outcomes before retrying.
- At the active task limit, queue the remaining approved work. Start the next ready item as each slot opens without another price confirmation. Respect dependencies and requested review stops.
- A request that already says what to make and to go ahead ("just make it", "make one now") counts as approval only for the stated scope within an explicitly accepted price or budget.
- With a budget ("up to 20 credits, you decide"), work inside it, keep a running total, and stop before the item that would pass it.
- Data lookups are the exception: they use a small number of credits and need no separate approval; report their cost with the results. "Do not spend anything yet" still stops them too.
- Default to one output. Extra versions are the user's choice.

## Showing the cost

- For text approval, show the settings and price together. When a confirmation card already shows both, wait for its decision without repeating them.
- Label every figure as one of three kinds:
  - **Quote**: returned by a quote tool for exactly these settings.
  - **Estimate**: returned by `topview_estimate_task_credits`, or worked out from prices the live configuration returned. Say so.
  - **Not priced yet**: no tool returned a price. Say that, and say what will settle it. Never fill the gap with a remembered or guessed price.
- **Offer tiers only when the live options contain them.** Give the recommended setting, plus one cheaper and one higher option that the same model or configuration really returns, such as a lower resolution, a shorter clip or an advertised draft mode. If there is only one option, say there is only one.
- **Quote only the option you recommend, or the one the user chose.** The card of a Board quote has a button that starts the job, so a quote is only for a job in that Board. Give every other price in words, from `topview_estimate_task_credits` or configuration data. Never open a Board quote to price Canvas work, or a batch quote to compare prices: a batch is a list of things to make, and its button can start all of them.

## Estimating a generation

`topview_estimate_task_credits` is read-only. It creates no job, quote or charge, so use it to check the balance, to compare settings and to price a plan before the product photo has arrived.

- Send `taskType` and the settings that will be used: `model` (the exact `submitModel` from `topview_get_generation_config`), `resolution`, `duration`, `count`, `sound`. For references send only the number, as `inputImageCount`, and `hasReferenceVideo` when there is one. `draftMode` prices a 480p draft where the model supports it.
- The figure for the user is `estimatedPayableCredits`, which includes their plan benefits; mention `estimatedCredits` when the two differ.
- For a Canvas clip use the matching type: `video_edit` is `omni_reference`, `music` is `ai_music`, the others keep their name. If the Canvas model is missing from the configuration, the item is "not priced yet".
- Multiply by the number of clips yourself. It is still an estimate: a Board job gets its quote before it starts, and a Canvas job is compared with the first actual charge.

Functions such as product photo, try-on, lip sync and clip edit have no estimate. Their own quote is the first price, and it starts nothing: get it before you ask for the yes, once the photo is in Topview. Until then the item is "not priced yet". Data lookups are not covered either.

## Free generations

Some accounts have free generations, such as a first set of Topview T1 clips at 720p of up to 15 seconds, or shared image gifts. Only a quote or an estimate shows whether one applies: never promise it beforehand, and never shorten, lower or split a request to fit it. Free generations are shared by all items, not reserved for each item of a batch.

## After

- **After every batch, read the state of each item once before you reply.** An accepted item can still be refused a moment later, and that shows only on its card or task. Name each item that was refused or failed, give the reason the tool returned in plain words, say whether it was charged, and say what you will change for the next try.
- Report what was actually charged, not what was planned. When a result does not state its charge, read `topview_list_credit_logs` for the UTC time range of the work, and read the balance with `topview_get_credit`. If the charge cannot be confirmed, say it is unconfirmed; never report zero without checking. Give a failed item's refund status when the tool returns one.
