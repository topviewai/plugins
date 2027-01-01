# Asset image slot (stage D)

This corresponds to the generate buttons on character / location / prop cards, the look generation panel, and the
free-creation input in the web app. This stage **costs credits**.

## What is in the slot

Each entity (or look) has one image slot:

| Slot field | Meaning | How to fill |
|-|-|-|
| Entity type and id (looks also need lookId) | Who the image is for | Real ids from `list_topview_drama_assets`; names are not accepted |
| Image model | Allow-list from capabilities | **Prefer `gpt-image-2`.** Use another model from `entityImageModels` only when the user asks for it; if `gpt-image-2` is not listed, tell the user and ask which model to use |
| Resolution | 1K / 2K / 4K; supported subset differs per model | Design sheets default to 2K; out-of-range values are rejected with the allowed values |
| Aspect ratio | Default 16:9 (the design-sheet layouts assume it) | Normally never change |
| Prompt | The full prompt: built from the user's spec if they have one, otherwise filled from the default design-sheet template | See `image-prompt-system.md` for the defaults; a look should attach the character's default image as a reference |
| Reference images | User uploads or existing assets, up to a limit | Use when the user provides real photos or an existing design sheet |
| Count | The web app submits 1 image per request | For more candidates, submit again; quote every time |

## Prompts: the user's spec first, our design-sheet templates as the default

- **If the user has their own image prompt spec** (for example a character sheet that also shows several expressions),
  build the prompt from their spec and do not apply our templates over it (SKILL.md §2). Everything below about
  templates applies only when they have none, or to what their spec leaves open.
- **Without a user spec, do not freestyle.** Fill the template in `image-prompt-system.md`: style line + entity info
  line + layout paragraph + rules paragraph. Characters get a design sheet (head close-up + headless front + back),
  locations a multi-angle empty-scene sheet, props a four-view sheet, all on white / clean layouts with no text.

In both cases:

- Write the **complete filled prompt** into the entity's custom prompt field and submit. The platform uses a custom
  prompt verbatim: it will not apply a template and will not add the art style, so make sure the art style is in the
  prompt (the project's style line, unless the user's spec defines its own).
- Show the user the full prompt once before submitting.
- Templates may change between versions: treat the current `image-prompt-system.md` as the truth; never rewrite from
  memory.

## Recommended order and cost control

1. **Main character first, then other characters, then locations, then props.** Assets referenced most go first.
2. **Make one sample, then roll out.** Generate one image for the lead (or the most important location), let the user
   confirm the art style looks right, then submit the rest. If the style is wrong you lose only one image.
3. **Looks come after the default image is final**: a look needs the locked first image as its reference.
4. For "not satisfied, reroll" on the same entity, auto-reroll at most 2 times; then ask the user (change the
   description, switch model, upload a reference).
5. When submitting in a batch, split tasks per entity; one quote covers the batch, and the user confirms once.

## Standard call sequence

```text
get_topview_drama_capabilities          # already done at session start; here you only confirm gpt-image-2 is listed (preferred, 2K)
quote_topview_drama_generation          # this batch: entity list + model + resolution → total credits, balance
(explain to the user and wait for confirmation)
generate_topview_drama_entity_image     # submit; record the returned taskId
get_topview_drama_entity_image_status   # poll until every task succeeded or failed
get_topview_drama_asset_urls            # turn storage paths into viewable signed URLs
select_topview_drama_entity_image       # pick the final (for looks: set as the main look)
topview_review_results                  # once the user approves, turns down or goes on with images: all in one call (SKILL.md rule 15)
```

Polling: interval of at least 15 seconds. If a task is still not done after a reasonable time (suggested 10 minutes),
**do not resubmit**; report the taskId to the user and check status first next time.

## Choosing the final image

- If your client can view images, inspect each one. If not (text-only environment), do not guess: give the user a link
  from `open_topview_drama_project` to click-select, or, with the user's consent, pick the latest successful image.
- Criteria:
  - Character: face and outfit match the description, shoes fully visible, white background, no text / watermark / extra
    people; the panels show the same person.
  - Location: truly empty of people, spatial structure is clear, light matches the description, no text.
  - Prop: only that prop, views consistent, no text.
- On failure (task failed or image clearly broken): read the failure reason first. For content-moderation failures do
  not retry unchanged; rewrite the description, then retry.

## When the user provides reference images

- A user-uploaded character photo or design sheet: attach it to the entity with
  `attach_topview_drama_entity_reference` (a look must already have its locked first image), then generate.
- If a reference image fails to load, do not silently fall back to text-only generation; tell the user.

## Done criteria (before stage E)

- Every character (and look), location and prop that **any beat will reference** has a selected final image. Assets no
  beat references can wait, saving credits.
- Read back once with `get_topview_drama_assets` to confirm; do not rely on memory.
