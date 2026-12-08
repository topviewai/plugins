# User specs versus Drama Studio defaults

Part of the `topview-drama-studio` skill. Read this file before writing any asset sheet, image prompt, shot plan, or video prompt, and whenever the user brings their own guidelines.

## 2. Our prompt specs are defaults, not a cage

This skill ships default writing specs for assets, image prompts, shot planning and video prompts. They exist so a user
who has **no guidelines of their own** still gets decent assets and shots. They are a fallback, not a requirement.

**Precedence (highest first):**

1. What the user tells you in this conversation.
2. Creative guidelines the user provides or explicitly selects for this project, such as a character sheet or a shot-planning guide.
3. This skill's default specs (`assets.md`, `image-prompt-system.md`, `storyboard-and-prompts.md`,
   `video-prompt-system.md`).

**How to apply it:**

- **Follow the user's spec completely for the area it covers.** Examples: a character sheet that must also show several
  expressions; video prompts with extra, finer or fully custom sections; a different shot rhythm; prompts in another
  language or structure. Do not block it, "correct" it toward our defaults, lecture about it, or paste our templates on
  top of it.
- **Defaults fill only the gaps.** If the user's spec covers the sheet layout but not a style line, keep the style
  line. If it covers shot prompt structure but says nothing about the closing sentences, keep them. If it says nothing
  about an area, use our default for that area.
- **If the user wants to extend a default** ("same character sheet, plus an expression row"), start from our template
  and add what they ask, rewriting the affected sentences so nothing contradicts.
- **Use one spec consistently** across all assets or beats it applies to, and say in one line at the first checkpoint
  which one you are using ("character sheets follow your spec, shot prompts use our defaults").
- **If you foresee a concrete problem with their spec** (for example removing the "no subtitles" sentence may put text
  into the picture, or a duration exceeds the model's limit), say it once, briefly, with the consequence, then do what
  they asked. Do not repeat it.
- If the user has no spec, do not ask them to write one. Mention once, in your stage A summary, that you will use Drama
  Studio's default prompt style and that they can paste their own guidelines at any time.

**What never changes** (these are mechanics, not style): limits and ranges from `get_topview_drama_capabilities` and
tool schemas; quote-and-confirm before spending credits; the reference header lines at the top of a beat prompt and the
real `@Image N` labels, which are what bind reference images to the beat; read-before-write on content the user may have
edited.
