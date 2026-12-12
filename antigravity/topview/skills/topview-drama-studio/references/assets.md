# Asset design: characters / looks / locations / props (stage C)

This stage is **text only and costs no credits**. When done, show the list to the user for confirmation, then go
generate images.

**These are defaults for users without their own asset guidelines.** If the user has their own format or rules (for
example a different appearance template, extra fields such as expression notes, a different rule for splitting
characters, or an existing character bible), follow theirs and use this file only to fill gaps. See SKILL.md §2. The
one thing to keep regardless: names exactly as in the user's script.

## General rules

1. **Names are copied exactly from the user's script.** Do not translate, rename, or swap aliases. Every beat prompt
   later must use exactly these names.
2. **Add only people / places / objects that appear in the script.** Add extras only if the user asks, and never
   replace existing characters.
3. **Cultural setting follows the script.** If the user did not specify a Chinese or China-style setting, do not
   default to Chinese personal names, clan structures, imperial courts, or cultivation sects. For fictional worlds
   keep one internally consistent naming style.
4. Fields that feed the image model (appearance, outfit, location description, prop description) are **written in
   English**. Names stay in the script's original form.
5. Run `list_topview_drama_assets` first to see what already exists. **Fill gaps only; do not duplicate.** Read the
   latest content before modifying (hard rule 4 in SKILL.md).
6. One call at a time, serially, for each asset type.
7. **Same name already exists.** A project may hold two characters with the same name (the web allows it). If `list_topview_drama_assets` already shows a character with the name you are about to create, stop and ask the user whether it is the same person or a different one, and do not create it until they answer. When a `create_topview_drama_character` result carries `sameNameCharacterIds`, tell the user there are now several characters with that name. From then on identify the character only by the `entityId` that call returned: binding a voice or image, setting shot references, editing or deleting always pass that id, never the name.

## Characters

### One card or several looks? The "strip the costume" test

Remove clothing, hair accessories and props from both forms and compare only face and body. Can the audience still
recognize the same person?

- **Yes → one character card with several looks.** Even if clothes, hairstyle, world setting or identity are totally
  different. Typical: modern / period clothes, daily wear / battle armor, public identity / undercover identity,
  before / after rebirth, student years / office years, mortal form / cultivation form (same face).
- **No → separate character cards**, name suffixed with "·form". Only when face, body, skin tone or species change
  significantly and irreversibly. Typical: human form vs divine beast form, human host vs giant body, elderly vs child
  with clearly different facial proportions.
- When unsure, **default to one card plus looks**; the user can split later.
- **A change of scene or world is not a change of appearance.** Do not split a card because of "two worlds".
- At most 4 derived looks per character; keep the most frequent or most visually different.

### Appearance: the 7-line format (all seven, in this order)

One item per line, about 40–120 English words in total:

```text
Height: 178cm
Head-to-body ratio: 8 heads
Ethnicity: White, Mediterranean
Build: athletic, broad-shouldered
Hair: short dark brown hair, side-parted and slicked back
Facial features: strong square jaw, straight dark eyebrows, deep-set gray eyes, light stubble
Clothing & props: charcoal three-piece suit with a navy silk tie, white dress shirt, silver watch on the left wrist, black leather oxford shoes
```

- Write only **drawable, concrete** traits. No personality (gentle, cold) and no abstract aura (elegant, charming).
- Characters of the same gender in one project must be **visually distinguishable at a glance** (differ in at least one
  of hair color, build, clothing style).
- Colors may carry HEX values (e.g. champagne gold #F7E7CE).
- Always write shoes, and do not let clothing cover them; the design sheet needs shoes fully visible.
- If the project has a suggestiveness level, it affects only the "Clothing & props" line.

### Looks

- `label`: user-visible look name, 2–10 English words, e.g. Battle Armor / Imperial Envoy. Must not repeat the default
  look's name.
- Outfit difference description: 50–150 English words covering top and bottom, main colors, materials, at least 2
  accessories, shoes, hand-held items.
  **Do not** describe face, main hairstyle, build, age or personality (those come from the character's default
  appearance and from the reference image). **Do not** write "same as image 1": the look design-sheet template in
  `image-prompt-system.md` already handles "reference to the default image, change only the outfit".
- Optional: 1–3 typical scenes where this look appears.
- The first look's final image is the character's default image. Further looks are generated only after the default
  image is selected.

### Other character info (used later to write dialogue)

- Speech style: tone + vocabulary habit + rhythm, at least 2 dimensions, clearly different between characters. Check
  it when writing lines.
- Personality tags: 3–5, mixing positive and negative, specific rather than generic ("sharp-tongued but soft-hearted"
  beats "kind").
- Character fields when you save: `role` is a short label of at most 64 characters (Protagonist, Antagonist, Female lead, Key supporting); longer text fails with an internal error, so put background in `characterArc`. Send personality only as the `tags` array (3-5 tags), never as the `personality` text field, which also fails with an internal error.
- Short-drama characters are sharp functional pieces: the protagonist has a hidden overwhelming advantage; a villain
  has one core trait that makes viewers hate them; supporting characters each have a function (belittle / bystander /
  escalating boss).
- If the user wants a faithful adaptation, all names and settings come from the user's script; add no characters.

### Voice

Every speaking character should sound the same in every shot. There are two ways to get a voice into a shot, and both need a real audio clip of 2-15.2 s, **mp3 or wav, at most 2 MB** (m4a is rejected: convert it with ffmpeg first):

- **Bind it to the character** (`attach_topview_drama_character_voice`). Use this when the user wants a reusable voice for that character. It is saved on the character and shown in the web app.
- **Use it for one shot only** (a `voice` reference with `audioId` or `outputId`, see below). Use this when the user has not bound a voice, does not want to, or only has a clip for one scene. Nothing is saved on the character; the clip is added to that shot's references.

**Where the clip comes from.** All of these work, and the user does not need the web app:

| The user has | What to do |
|-|-|
| An audio file on their computer | `ta_upload_credential` (format `mp3` or `wav`; convert m4a first), upload the file, and use the returned `fileId` as `assetId` (binding) or `audioId` (one shot). |
| Audio made in Canvas | `download_topview_canvas_nodes` to save it locally, then upload it with `ta_upload_credential` and use the `fileId` as above. |
| Audio made in a Board (music, text-to-speech, a designed voice) | Pass the Board output ID directly: `boardId` + `outputId` (for example `<taskId>.out.0`, from `topview_get_board` or `topview_list_board_tasks`). No download needed. |
| Nothing yet | Offer to make one (see "Making a voice clip"). |

Never use `presetVoiceId`, and never pass a voiceId from `topview_list_voices` as a voice source. That list is only for text-to-speech; the backend does not accept it for binding and answers "Online preset voice not found".

**Binding.** Pass exactly one source: `assetId` (a project audio asset or an uploaded `fileId`), or `boardId` + `outputId`. Always pass a readable `name`.

**One shot only, without binding.** In `set_topview_drama_beat_references` add `{ "entityType": "voice", "entityId": "<characterId>", "audioId": "<fileId or project audio asset>", "name": "Leon - commanding" }`, or use `"boardId"` + `"outputId"` instead of `audioId`. Use the same clip in every shot of that character so the voice stays the same. If the character already has a bound voice, leave out `audioId` and `outputId` and the bound voice is used.

**If the user never mentions voice.** Do not bind anything and do not generate audio unprompted (it costs credits). The first time a shot has a character with spoken lines, ask once: "Do you want each speaking character to have a fixed voice so it sounds the same in every shot? You can give me audio from your computer, Canvas or a Board, or I can make samples for you (with a quote first), or we can skip it." If the user skips it or does not answer, still keep the voice consistent: take the character's `speechStyle` and write the same short voice note for that character in every shot where they speak (for example `low, hoarse male voice`), and mention once, in one short line, that you will keep each voice consistent this way. Do not drop the voice, and do not describe a different voice in different shots.

**After a voice is chosen, it still has to be written into every shot.** A voice is only used by the video model when the beat's references include it (the `voice` reference above, which returns an `@Audio N` label) and the prompt states it at the end of the reference header, for example `Leon @Image 2 Voice reference: @Audio 1`. This applies to a bound voice and to a one-shot clip alike. Whenever the user assigns a voice to a character, do this for every beat where that character appears, including beats written earlier. Exact format and placement: `video-prompt-system.md` section 3.1.

**If binding or referencing fails.** Say which step failed and why in one sentence, and offer the next step (for example upload the clip and use its `fileId`). Do not quietly fall back to describing the voice in text only; if you use the text voice note, tell the user that no audio voice is attached yet.

**Making a voice clip.** Only when the user asks for it or agrees to your offer. Always design it with **Seed Audio 1.0** (Canvas task type `audio_design`, model `seed-audio-1.0`). Do not use `topview_generate_voice` for this: it only reads a line with an existing library voice, so different characters end up sounding alike. Do not pick Seed Audio 1.5: it is listed first by default, so always name `seed-audio-1.0` explicitly. The Canvas skill describes `audio_design` as a sound-effects tool; for character voices it is still the model we use (the Topview preset voice library was built with it).

1. Use the user's Canvas, or create one named like `<Project> - Character Voices`.
2. Read `get_topview_canvas_generation_capabilities` with `taskType: "audio_design"` and `models: ["seed-audio-1.0"]`, and submit with the returned `capabilityVersion`.
3. Write one prompt per character in this shape: `<age and gender>, <timbre>, <pace and manner>. Studio-quality, clean and clear recording, no hoarseness, no reverb, no background noise. The speaker says: "<sample line>"`. Example: `A man in his forties, deep rough commanding voice, slow and controlled. Studio-quality, clean and clear recording, no hoarseness, no reverb, no background noise. The speaker says: "Check the seals twice. We do not get a third chance."` Build the description from the character's age, role, personality and `speechStyle`. Write the sample line as described in "Designing a reference voice" below. There is no duration setting, so keep the line short (about 18-25 English words) and add nothing else, or the clip can run past 15.2 s.
4. Tell the user the cost before submitting (Seed Audio 1.0 is billed by length, about 0.02 credits per second of audio, so a clip is a fraction of a credit) and wait for a yes. Then run `submit_topview_canvas_generation_task` once per character and `refresh_topview_canvas_generation_task` until it finishes. If the client lists only `portal_canvas_*` tools (typical when the connector was added by hand without the plugin), use `portal_canvas_generate_sound_effect` with model `seed-audio-1.0` instead; it is the same `audio_design` task. Never use `portal_canvas_design_voice` for a character voice. You can also get the exact price before asking with `topview_estimate_task_credits` (task type `audio_design`).
5. Download the audio with `download_topview_canvas_nodes` and check it locally: `ffmpeg -af volumedetect,silencedetect` for level and long pauses. Seed Audio output is often quiet and can have long pauses. Normalize the level (`loudnorm`) and, if the clip is longer than 15.2 s, cut at a pause with a 0.3 s fade. If the voice is wrong, or you cannot run ffmpeg, regenerate with a shorter line.
6. Upload it with `ta_upload_credential`, then bind it or use it for a shot as above. Tell the user the voice name and which characters use it.

**Names must be readable, never gibberish.** Everything the user can see in the web app (a bound voice, an uploaded or Board image/audio used as a shot reference) shows the name you give it. Always pass a short human-readable `name` (for example `Baker - low gentle male`, `Baker outfit sheet`, `Rooftop night reference`): on `attach_topview_drama_character_voice`, on `attach_topview_drama_entity_reference` (it takes `name` too, and a Board image through `boardId` + `outputId` as well as `assetId`), and on every `upload_image`, `upload_audio`, `board_image`, `board_audio` and `voice` reference. Never use or leave a file id, upload `fileId`, task id, `<taskId>.out.0` or any hex/hash string as a name. If you forget, the server falls back to `<Character> voice` / `Uploaded image` / `Uploaded audio` / `Board image`, which is still readable but less useful, so name things yourself.

**Designing a reference voice.** The sample line is only there to show the timbre, so do not use a line from the script. Write one or two short sentences the character would typically say in daily life, matching their personality and speech style. Aim for about 6-8 seconds of speech (roughly 18-25 English words): long enough for the voice to be learned, never padded. Before binding, check the clip: it must be 2-15.2 s, clearly audible (normal speech level, not near-silent) and without long silences. If a clip is too long or too quiet and you cannot trim it locally, regenerate it with a shorter line instead of binding it as is.

## Locations

- **Describe space and environment only. Never include people, human actions, or emotions.** A location image is an
  empty establishing shot.
  - Do not write: names, pronouns, standing / running / talking, anger / crying.
  - Do write: architecture, terrain, weather and light, furnishings, plants and decor, atmosphere.
  - Good: `A grand hotel ballroom with white marble floors, three crystal chandeliers, tall arched windows along one wall, round banquet tables with white linen and gold-rimmed plates, warm 3200K light from above and cool dusk light through the windows.`
  - Bad: `... a woman in a black server uniform clenches her fists beside a banquet table while guests whisper around her.`
- State time, weather and light direction; add 1–2 atmosphere words (oppressive / warm / eerie / bustling); name any
  landmark object.
- The same place at very different times (day / night) may be two locations; if the difference is small, keep one
  location and state the time in the beat prompt.

## Props

- **Extract only key props with story impact**: they drive the plot, reveal identity, or trigger a turn (tokens,
  contracts, rings, edicts, artifacts, elixirs, weapons). Everyday items (bowls, ordinary clothes) are not props;
  mention them in the beat prompt only.
- The description must work directly as an image prompt: material, color, shape, size, special glow or texture,
  emphasizing the most recognizable features.
- The name must match exactly what you use in beat prompts.
- Category (optional): artifact / weapon / elixir / token / equipment / other.

## Self-check before asking for confirmation

- [ ] All character, place and prop names match the script exactly
- [ ] Every character has all 7 appearance lines; same-gender characters are distinguishable
- [ ] No card was split just because of a costume or world change
- [ ] No people appear in any location description
- [ ] Only key props are kept
- [ ] Restraint on counts: for a 60–90 s episode, usually 2–4 characters, 1–3 locations, 0–2 key props; more means
      higher image cost and more consistency pressure
