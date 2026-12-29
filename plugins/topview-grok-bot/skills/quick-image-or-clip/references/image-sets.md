# A set of pictures in one look

People rarely want one picture. They make a series: the same layout with another product each time, or many pictures in one style, often fifteen or more within minutes. Fix the look once, prove it on one picture, make the rest from an approved list, then redo only the pictures that failed.

## Where the set is made

A set is made in the person's one place, as [module routing](module-routing.md) says: a Canvas unless they chose a Board. Do not ask, and keep the whole set there. On a Canvas follow the steps below; in a Board, the Board lines in the steps after them.

### On a Canvas

1. **Price before the Canvas exists:** `topview_estimate_task_credits` for the planned model and settings, called an estimate ([cost and approval](cost-and-approval.md)).
2. **After the yes,** create it with `create_topview_canvas` and open it with `open_topview_canvas`, unless the work continues in an existing Canvas. Bring each picture the set starts from in with `create_topview_canvas_media_node`: for one on a Board, its `url` is the picture's address from `topview_get_board_task`.
3. **One text card at the left** holds the look block and the item list, and for ads the test sheet; put each item's picture in a row beside it, one row per kind or placement. Read free positions from `get_topview_canvas_state` before each new row.
4. **Read the live options** with `get_topview_canvas_generation_capabilities` for `text_to_image` and `image_edit`, `include: []`. Set the resolution: the default is 1K. If the planned model or a setting is missing, say so before the first submit.
5. **Submit one card per picture.** A reference goes in as a `reference_image` input and is written `<<@shortCode>>` in the prompt where it is used. Several takes of one prompt are an output count where the entry has one, otherwise one submit each.
6. **Follow the cards** with `get_topview_canvas_node_details`.

[Canvas production](canvas-production.md) has the details on references and cards; most of it is about clips.

## Two kinds of set

| Kind | Stays the same | Changes for each picture | Reference for each picture |
|-|-|-|-|
| Same layout, another product | Background, light, camera, framing, the product's size and place in the frame, where the words sit | The product photo, and its name or price | That product's own photo, plus the approved sample for layout and light only |
| Same style, other content | Style, colours, light, framing rules | The subject or scene | The approved sample for style only |

## Steps

1. **Write the look once.** One block of text that every prompt repeats word for word: background, light and its direction, camera and framing, how much of the frame the subject fills, colours, and where any words sit. Fix the model, ratio, resolution and quality for the whole set. Only the slot for the changing part differs between prompts. Show the block to the user once, in one short paragraph.
2. **Make one sample**, from the hardest item: the product with the finest print, the busiest scene, the longest name. An easy first picture hides the problems. Check it as the skill asks, and change the block until it passes. Then show it and end the turn: the rest starts after the user has seen it, not after the yes to the price. If they name a fault, redo the sample alone and show it again; a fix nobody has seen yet does not go into the other pictures.
3. **List every item** in one table: number, name, what goes into the slot (which photo, which words), and a status column. Show the list with the cost of the whole set and wait for the yes ([cost and approval](cost-and-approval.md)).
4. **Make the rest.** Attach to each item its own source photo first, then the approved sample, and say in the prompt what the sample is for: "Image 2 is the approved sample: take the layout and light only, not its product or words." On a Canvas each item is its own submit with a new `commandId`, placed in its row; start them together within the active task limit and follow them together. On the Board, items that differ go in one batch, at most 12 to a card; say the number before the card appears, and follow `board-production.md`. Several takes of one identical prompt are an output count, up to the number the live options allow, not a batch.
5. **Review all of them together.** Look at the pictures side by side: on a Canvas they already sit in a row; on the Board the free collage function in `board-functions.md` joins them into a grid. Give each a verdict with its reason: keep, fix the words, or redo. A set should look like one family: same light, same size of the subject, words in the same place.
6. **A fault that runs through the whole set is fixed on one picture first.** A room mirrored in every glaze, a wrong colour or a plastic look: change one picture, show it and end the turn. Use that fix on the others once the user accepts it.
7. **Redo only the weak ones**, each with a change aimed at its own fault: a sharper or other-side photo, a simpler scene, fewer words, or for a changed product the real product swapped in. Start each redo from the approved sample or the original photo, never from the failed picture. Sending the same prompt again only rolls the dice: do that only for a random fault, such as a stray hand or an extra object, and say so; on the Board `topview_recreate_creation` quotes the same prompt and settings again. One wrong word is fixed with text replacement on the Board or layers on a Canvas, not a new picture. After two failures on the same fault, change the method and ask before paying again.
8. **Keep the set together.** On a Canvas, the redo goes beside the picture it replaces, and the list card shows which one is kept. On the Board, all items go to one Board; when the user agrees in the plan, put them in one folder named after the set: read the `boardId` from the returned `boardUrl`, create the folder with `topview_change_board_folder` (`action: "create"`), then add the items' `taskIds` from `topview_list_board_tasks` (`action: "add"`); when its result is pending, check `topview_get_board_folder_operation`. Folders are free. A new Board only when the user asks for one.

## Picking

Let the user pick by number in the conversation. On a Canvas, write the picks into the list card. On the Board, the user can also star the ones they keep: `topview_list_board_tasks` with `rating` finds the starred ones, and when the user names the keepers here, star them with `topview_set_board_assets_state` so the Board shows the same choice.

## Turning a set into clips

Each approved picture can become a short clip of its own, an `image_to_video` job from that picture as the first frame, with `video-prompt-notes.md`. Make one clip first with one motion sentence; once it is approved, use that same sentence for every other picture and change only what the picture needs. Quote all of them together and keep the clips with the set: below their pictures on a Canvas, in the set's folder on the Board.
