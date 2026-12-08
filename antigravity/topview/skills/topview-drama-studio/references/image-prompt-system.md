# Asset image prompt spec: defaults (read before stage D)

**Scope: these are fallback defaults for users who have no image-prompt spec of their own.** If the user provides their
own spec (for example a character sheet that must also show several expressions, a different layout, a different
aspect ratio, extra views, or their own wording), follow theirs for that entity type and do not apply the templates
below on top of it. See SKILL.md §2. Use the defaults only for what the user's spec leaves open (for example the style
line), or when the user has no spec at all.

Goal of the defaults: a user who knows nothing about image generation still gets **design sheets with one fixed
layout, one art style, and reliable reuse across beats**. When using the defaults, your job is to **fill the entity's
information into the template**, not to invent layouts.

## Principles (when using the defaults)

1. **One design sheet per entity, fixed layout.** Character = head close-up + headless front + back. Location =
   multi-angle empty scene. Prop = four views. Never add side views, three-quarter views, extra people, or text.
2. **A prompt has four parts**: `style line` → `entity info line` → `layout paragraph` → `rules paragraph`. You fill the
   first two; **copy the last two verbatim**. The layout constraints are exact; changing one word can
   break shoulder lines, shoe soles or cropping.
3. **Write what is visible**: colors, materials, cuts, hairstyle, accessories. No unobservable words such as "elegant
   aura" or "charming".
4. **Prompts are in English** (names stay as in the script). The templates and entity descriptions are already English.
5. **Submit the full prompt with every entity**, written into that entity's custom prompt field, so the web app's custom
   prompt editor shows exactly what was submitted.
6. **Turn prompt enhancement off** for design sheets, otherwise the model rewrites the layout instructions. If the
   generation tool has a prompt-enhancement option, set it to off.
7. Show the user the full prompt once before submitting (generation costs credits; the user is entitled to see it).

## Style line (first part)

- If the project has an art style: write the style's **image description** from capabilities / project config
  verbatim: `Style: <image style prompt>`.
- If none is configured, use the default: `Style: photorealistic photography, natural skin tones, soft studio lighting, short-drama character design.`
- The style appears only on this line. Do not repeat style words in the entity line or the layout.

## Character: design sheet (head close-up + headless front + back)

### Entity info line

```text
Name: {name}. Role: {role, e.g. male lead / villain / supporting}. Appearance: {7-line appearance from assets.md, joined with periods}.
```

### Layout paragraph (copy verbatim; replace only the braces)

```text
Format: Character design sheet, 16:9 landscape, flat pure white (#FFFFFF) background, no text. Three panels, no side views and no three-quarter views.
Left panel, the largest, about half of the width: a high-detail head close-up showing the full head, face, hairstyle, accessories, both shoulders and the upper garment. This is the only front-facing face in the entire image. Both shoulders stay fully inside the frame and are never cropped by the left edge or the bottom edge; leave white space above the head so the head does not touch or pass the top edge.
Right side, two panels of equal width, drawn at the same scale: (1) a headless front full-body view, cropped cleanly at the neck, with no head, no face and no facial features; (2) a back full-body view that shows only the back of the head and the hairstyle, with no face.
Both full-body views use a natural upright stance, arms hanging naturally, legs slightly apart, and both stand on the same ground line. The two shoulder seams sit on one shared horizontal line and the two shoe soles sit on one shared horizontal line. The back view's head top may rise above the front view's neck cut; the back figure keeps its full size and its shoulder line stays level with the front view. Shoulder width, arm length and leg length match. Both views reach the soles, with shoes fully visible and uncropped.
Pure white background with no environment elements, no gradient and no shadows.
```

### Rules paragraph (copy verbatim)

```text
Rules: The front-facing face appears only in the left close-up. The front full-body view shows no head, face or facial features. The back full-body view shows only the back of the head and hairstyle. Front, back and close-up share identical clothing, body type, accessories and hairstyle. A horizontal line through the left and right shoulder seams passes through both full-body views, and a second horizontal line passes through both pairs of shoe soles; the back view keeps its shoulder height even though its head is visible. The close-up shows both full shoulders, with the shoulder line complete inside the frame. Static natural upright stance, arms hanging naturally, no action pose, shoes clear and unobstructed. No watermark and no extra text. The close-up portrait reaches high-resolution quality, with visible skin texture, eye detail and accessory detail.
```

### Self-check for character sheets

- [ ] The style line exists, once
- [ ] The entity line has all 7 appearance lines (including shoes)
- [ ] The layout and rules paragraphs are verbatim
- [ ] No words like "side view / three-quarter / pose / smiling at camera" that override the layout

## Look: same person, different outfit

A look design sheet uses **exactly the same layout paragraph and rules paragraph as the character**. Only the entity
info line differs, and the character's default image **must be attached as a reference**
(`attach_topview_drama_entity_reference`):

```text
Name: {character name}, look: {look label}. Identity: matches reference image 1 exactly, same face, hairstyle, skin tone and body proportions; only the outfit changes. Outfit: {costume description from assets.md, 50-150 words, with at least 2 accessories and shoes}.
```

- Do not describe face, hairstyle or build in the look; the reference image locks them.
- If the reference image fails to load, stop and tell the user. Never silently fall back to text-only generation.

## Location: multi-angle empty-scene concept sheet

```text
Name: {location name}. Description: {pure environment description from assets.md, no people}.

Format: Location concept design sheet, 16:9 landscape, multi-angle layout. At least 4 panels showing the same location from different camera angles or directions: wide establishing shot, reverse angle, overhead view, and a low-angle or detail close-up. Panels may vary lighting or time of day if the story needs it. Every panel is a full view of the location, with no written descriptions, labels or floor plans.

Rules: Environment only, with no characters or people. The location looks consistent and recognizable across all panels, with the same buildings, props and layout. No text, letters, numbers, annotations, captions, dimension lines, arrows, labels, legends or watermarks.
```

(The style line goes first, as always.) People appearing in the description is the most common cause of failed location
images; scan for them once more before submitting.

## Prop: four-view sheet

```text
Name: {prop name}. Category: {category}. Description: {material, color, shape, size, special glow or texture}.

Format: Prop design sheet, 4:3 landscape, pure white background. Four views of the same prop: one main view that best presents its visual features, plus front, side and back views. The main view is the largest and clearest; the three orthographic views fully show the prop's shape and structure.

Rules: The prop is identical across all views. Only the prop appears, with no environment, no characters and no hands. No text, letters, numbers, annotations, captions, material swatches, dimension lines, arrows, close-up detail panels, exploded views or watermarks.
```

(The style line goes first. If the tool only allows 16:9 for props, change "4:3 landscape" to "16:9 landscape" and leave
everything else unchanged.)

## Generation parameters (per slot)

| Entity | Aspect ratio | Resolution | Reference images |
|-|-|-|-|
| Character (default image) | 16:9 | 2K | Attach the user's real photo / existing sheet if provided |
| Look | 16:9 | 2K | **Must** attach the default image |
| Location | 16:9 | 2K | Attach the user's location photo if provided |
| Prop | 4:3 (fall back to 16:9 if the tool limits it) | 2K | Attach the user's object photo if provided |

## When the user wants something different (their own spec, or a one-off request)

Leaving the template is always allowed. If the user gives their own spec, or asks for a different composition (for
example "a full-body poster", "add an expression row", "three-quarter view too"), follow them: write the complete
prompt yourself from their requirements, keep the project's style line unless they say otherwise, and spell out the
layout requirements they asked for.

If they want to extend the default sheet, start from the templates above and add their requirements, rewriting the
affected sentences so the prompt does not contradict itself (for example a requested extra panel changes the panel
count and widths in the layout paragraph).

Mention once, briefly, if you foresee a practical consequence (for example a non-sheet image may keep characters less
consistent across beats than a design sheet). Then do it their way.
