# Drama Studio parameter defaults

Part of the `topview-drama-studio` skill. Read this file before choosing models, durations, ratios, or other generation parameters.

## 7. Parameter defaults

These are starting points for when the user has not said otherwise. Any explicit user instruction (or the user's own
spec) overrides them, within the limits reported by capabilities.

| Item | Default | When to change |
|-|-|-|
| Video model | The default marked in capabilities | User specifies. Keep one model per project where possible |
| Beat duration | By duration tier (below); one beat = one continuous segment | The user's own spec or an explicit request; never exceed the model's maximum |
| Resolution | Test cut 720p; final 1080p | 2K / 4K only on explicit request, quote first |
| Generation count | 1 | 2 only for the hook shot, the ending shot or hard shots (fights, crowd scenes); cost multiplies by count |
| Auto-upscale | Off | Only on user request; quote it separately |
| Image model / resolution | **Prefer `gpt-image-2` at 2K** for asset images (characters, looks, locations, props). Do not choose another image model on your own initiative. If the user asks for a different model from `entityImageModels`, use it. If `gpt-image-2` is not listed, tell the user and ask which model to use | The user names another model, or asks for 1K quick style tests |
| Asset image aspect ratio | 16:9 (the design-sheet layouts assume it) | Normally never |

**Duration tiers.** Read the chosen model's maximum duration from `get_topview_drama_capabilities` and pick the tier.
Never hard-code a model name; any model that reports a 30-second maximum (for example seedance-2.5 or topview-t1 at
the time of writing) is a 30-second model.

| Tier | Model maximum | Default beat length | Planning rule |
|-|-|-|-|
| 15-second | 15 s (for example seedance-2.0) | 12–15 s | Merge continuous interaction in one scene into one beat up to 15 s |
| 30-second | 30 s | **Plan toward 30 s: 25–30 s for continuous scenes** | Merge continuous interaction in one scene into one beat and fill toward 30 s before splitting; do not pad a naturally short moment to reach 30 s |

On a 30-second model, still follow the user: if their own spec or request is for shorter beats (for example 15 s with
seedance-2.5), use that. Longer beats cost proportionally more credits, so the quote step matters more. The detailed
rules for long beats are in `references/storyboard-and-prompts.md` (planning) and `references/video-prompt-system.md` §7
(writing).
