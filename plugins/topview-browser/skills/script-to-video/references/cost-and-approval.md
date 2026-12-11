# Cost and approval

What the user says in this conversation outranks the defaults here, including a budget they already set.

## Talk about credits only when the user does

Mention credits, prices, estimates, quotes, charges or the balance only when one of these is true:

- The user asked about cost, credits, price or their balance, or set a budget, in this conversation.
- The balance is too low for the work. Say so once, with the amount needed, the amount available and the gap, and offer a smaller scope. Never shrink the request silently, and never send the user to a purchase page.

Otherwise leave every figure out: no cost line in a plan, no price tiers, no charge when delivering, and no "this cost nothing". Wherever a step in this skill says to show, give or report a cost, it applies only in these two cases.

Pricing still happens quietly. Before the first paid step, estimate the work (below) and compare it with `topview_get_credit`, so the job fits the balance and nothing stops halfway.

## Getting the yes

- Before a paid image, video or audio generation, show the plan and wait for the yes. One yes covers the items and settings that were shown. A changed model, length, resolution or count needs a new yes.
- A request that already says what to make and to go ahead ("just make it", "make one now") is the yes.
- With a budget ("up to 20 credits, you decide"), work inside it, keep a running total, and stop before the item that would pass it.
- Data lookups are the exception: they cost very little and run without approval. "Do not spend anything yet" still stops them too.
- Default to one output. Extra versions are the user's choice.

## When the user asks about cost

- Show the plan and the cost in the same message, so the user can say yes, change one line, or ask for only one of the items.
- Label every figure as one of three kinds:
  - **Quote**: returned by a quote tool for exactly these settings.
  - **Estimate**: returned by `topview_estimate_task_credits`, or worked out from prices the live configuration returned. Say so.
  - **Not priced yet**: no tool returned a price. Say that, and say what will settle it. Never fill the gap with a remembered or guessed price.
- **Offer tiers only when the live options contain them.** Give the recommended setting, plus one cheaper and one higher option that the same model or configuration really returns, such as a lower resolution, a shorter clip or an advertised draft mode. If there is only one option, say there is only one.
- **Quote only what the user chose.** Compare models in text from configuration data. Never open a batch quote to compare prices: a batch is a list of things to make, and its button can start all of them.

## Estimating a generation

`topview_estimate_task_credits` is read-only. It creates no job, quote or charge, so use it to check the balance, to compare settings and to price a plan before the product photo has arrived.

- Send `taskType` and the settings that will be used: `model` (the exact `submitModel` from `topview_get_generation_config`), `resolution`, `duration`, `count`, `sound`. For references send only the number, as `inputImageCount`, and `hasReferenceVideo` when there is one. `draftMode` prices a 480p draft where the model supports it.
- The figure for the user is `estimatedPayableCredits`, which includes their plan benefits; mention `estimatedCredits` when the two differ.
- For a Canvas clip use the matching type: `video_edit` is `omni_reference`, `music` is `ai_music`, the others keep their name. If the Canvas model is missing from the configuration, the item is "not priced yet".
- Multiply by the number of clips yourself. It is still an estimate: a Board job gets its quote before it starts, and a Canvas job is compared with the first actual charge.

Functions such as product photo, try-on, lip sync and clip edit have no estimate. Their own quote is the first price. Data lookups are not covered either.

## Free generations

Some accounts have free generations, such as a first set of Topview T1 clips at 720p of up to 15 seconds, or shared image gifts. Only a quote or an estimate shows whether one applies: never promise it beforehand, and never shorten, lower or split a request to fit it. Free generations are shared by all items, not reserved for each item of a batch.

## After

- A failed item is reported as failed.
- When the user asked about cost or set a budget, report what was actually charged, not what was planned. When a result does not state its charge, read `topview_list_credit_logs` for the UTC time range of the work, and read the balance with `topview_get_credit`. If the charge cannot be confirmed, say it is unconfirmed; never report zero without checking. Give a failed item's refund status when the tool returns one.
