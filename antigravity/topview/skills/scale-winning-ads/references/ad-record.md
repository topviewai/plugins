# Ad record

Ads are planned, made, run and judged on different days, often in different conversations. A short record keeps each result tied to the right ad. Use it when there is more than one direction or version; a single ad does not need it.

## Names

A letter for the direction, a number for the version, then what differs: `A1 - problem opening`, `A2 - result first`, `B1 - comparison`. Add the placement to a packaged file: `A1 9x16 TikTok`, and the language when there are several: `A1 9x16 TikTok ES`. Use the same name for the file or timeline, and suggest it as the ad name in the ad account, so that the numbers can be matched later.

If the user already has a naming system, use theirs.

## Table

| Ad | Direction and reason to buy | What differs | Length and shape | File or link | Runs where | Result |
|-|-|-|-|-|-|-|

Fill in only what is known. Leave the result empty until the user supplies numbers.

## Keep it

If the ads are on a Canvas, keep the table there as a text card: `create_topview_canvas_text_node` with the title "Ad record" and at most 4,000 characters, at a free position, and give only the ad names in the reply. Later change that same card with `update_topview_canvas_node`. This is free. Otherwise give the table in the reply; do not create a Canvas only for the record unless the user wants one.

To pick it up again, ask for the table or the project name. On a Canvas, find it with `list_topview_canvases` and `get_topview_canvas_state`.
