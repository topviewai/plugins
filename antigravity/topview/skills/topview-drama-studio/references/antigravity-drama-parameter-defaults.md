# Drama Studio parameter defaults

Part of the `topview-drama-studio` skill. Read this file before asking about a new episode or choosing models, durations, ratios, or other parameters.

## 5. Asking questions (stage A)

Ask only when information is missing. **At most 3 questions at a time, each with options and your recommendation.**
Do not ask what you can infer from the script. The only things worth confirming:

1. Aspect ratio: vertical 9:16 (default) / landscape 16:9 / ultrawide 21:9.
2. Language: the language of the project (default: the script's language).
3. Scope and quality: a first-episode test cut (recommended, 720p) or a final cut right away (1080p); total length; credit budget cap.
   Also state in one line which beat length you will plan, from the chosen model's live maximum (§7), and that the user can
   ask for shorter beats.

If the tools expose art styles, list the options from the capabilities result and let the user choose; otherwise use
the default marked in the result.

## 7. Parameter defaults

These are starting points for when the user has not said otherwise. Any explicit user instruction (or the user's own
spec) overrides them, within the limits reported by capabilities.

| Item | Default | When to change |
|-|-|-|
| Video model | The default marked in capabilities | User specifies. Keep one model per project where possible |
| Beat duration | By the model's live maximum (below); one beat = one continuous segment | The user's own spec or an explicit request; never exceed the model's maximum |
| Resolution | Test cut 720p; final 1080p | 2K / 4K only on explicit request, quote first |
| Generation count | 1 | 2 only for the hook shot, the ending shot or hard shots (fights, crowd scenes); cost multiplies by count |
| Auto-upscale | Off | Only on user request; quote it separately |
| Image model / resolution | **Prefer `gpt-image-2` at 2K** for asset images (characters, looks, locations, props). Do not choose another image model on your own initiative. If the user asks for a different model from `entityImageModels`, use it. If `gpt-image-2` is not listed, tell the user and ask which model to use | The user names another model, or asks for 1K quick style tests |
| Asset image aspect ratio | 16:9 (the design-sheet layouts assume it) | Normally never |

**Beat length follows the model's live maximum.** Read the chosen model's maximum output duration `M` from
`get_topview_drama_capabilities` (`beatVideoModels[].parameters.durations`) on every project; never hard-code a model
name or a number of seconds, and never exceed `M`. Model maximums change over time, so this rule is stated relative to
`M` only.

| Model maximum `M` | Default beat length | Planning rule |
|-|-|-|
| 15 s or less (short-beat model) | 12 s up to `M` | Merge continuous interaction in one scene into one beat up to `M` |
| Above 15 s (long-beat model) | **Plan toward `M`: a continuous scene is one beat of about 85–100% of `M`** (for example 25–30 s when `M` is 30, 38–45 s when `M` is 45) | Merge continuous interaction in one scene into one beat and fill toward `M` before splitting; do not pad a naturally short moment to reach `M` |

On a long-beat model, still follow the user: if their own spec or request is for shorter beats (for example 15 s
beats), use that. Longer beats cost proportionally more credits, so the quote step matters more. When the user asks
for longer or the longest shots, compare the maximums in `beatVideoModels` and, if a different model family offers a
larger `M`, set the project's `videoModelVersion` to one of `videoModelVersions` with
`update_topview_drama_project_config` before building shots, so the web Studio's per-shot cap and default model
match, and use that model's id from `beatVideoModels` as each beat's `videoModelId`. Never send a beat
`targetDuration` above that model's maximum. `get_topview_drama_playbook` returns the server's current
planning rules; when it gives more specific guidance for the chosen model, it wins over this file. The detailed rules
for long beats are in `references/storyboard-and-prompts.md` (planning) and `references/video-prompt-system.md` §7
(writing).
