# Canvas audio routing

Part of the `operate-topview-canvas` skill. Read this file before any voice, music, sound effect, or other audio generation.

### Audio routing (pick by intent, not by name)

Canvas exposes exactly three audio task types, and **none of them is a general text-to-speech tool**:

| taskType | What it is for | What it is **not** |
| --- | --- | --- |
| `music` | Score / BGM | Not narration, not SFX |
| `audio_design` | Standalone SFX and ambience beds; also the model for Drama Studio character voice samples (see below) | Not general speech |
| `voice_design` | Designing a reusable **voice identity** (timbre) | **Not TTS.** Do not send a script here to have it read aloud |

Character voices for Drama Studio are the exception to "Not speech": design them with `audio_design` and model `seed-audio-1.0`, using a prompt that describes the voice and the sample line it says. `audio_design` and `voice_design` are different task types with different model lists. `voice_design` listing only Qwen3 TTS does not mean Seed Audio 1.0 is unavailable; read the `audio_design` capability instead and pin `models: ["seed-audio-1.0"]` (Seed Audio 1.5 is listed first by default; do not pick it). Prompt shape, length limits and the upload-and-bind steps are in the `topview-drama-studio` skill, `references/assets.md`, "Making a voice clip".

Two consequences:

- **In-shot sound** — character dialogue, cries, wing beats, rain, impacts — belongs to the video model's native audio, not to a separate audio task. Decide `nativeAudio` per shot (see `references/generation-planning.md`).
- **Narration that spans shots** has no Canvas capability. Generate it with the standalone plugin tool `topview_generate_voice` (pick a voice with `topview_list_voices`, poll `topview_query_task`), then bring the result in as a Canvas audio node via `prepare_topview_canvas_media_upload` → `create_topview_canvas_media_node`, and place it on the Timeline as its own track. One task for the whole narration keeps timbre, pace and loudness consistent and leaves it independently mixable; per-scene narration does not.

`topview_generate_voice` is the one `topview_generate_*` tool this Skill allows, precisely because the capability index has no TTS entry to route to. Every other paid Canvas result still goes through `submit_topview_canvas_generation_task`.

**`voice_design` is the one capability that takes no `prompt`.** It carries its text in two required `parameters` instead, and a submit that includes `prompt` is rejected outright — that field is the only way a narration script lands in the wrong place:

| `parameters` | Meaning | Example |
| --- | --- | --- |
| `description` | The **timbre** you want to exist afterwards. Shown on the card. | `Warm low female narrator, unhurried, slight breathiness` |
| `script` | A **one-or-two-sentence sample** read in that timbre so you can hear it — not the content you want narrated. | `Good evening. Tonight we go back to where it started.` |

Both must be non-blank and are length-capped per model; the caps arrive as `maxLength` in `parametersSchema`, so read the capability before writing long text. Takes no `inputs`.

The result is an ordinary audio node. Narrating an actual script in that voice is still a separate standalone TTS task.
