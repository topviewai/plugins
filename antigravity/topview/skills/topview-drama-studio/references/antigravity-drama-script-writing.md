# Writing the script when the user has none

Part of the `topview-drama-studio` skill. Read this file when the user has only an idea, a genre, a novel or nothing yet, before writing any script.

## 2b. The user has no script yet

If the user brings only an idea, a logline, a genre, a rough outline, a novel or nothing, or asks you to write, draft,
outline or plan a short-drama script, do not start stage B. Write the script first. Read
`references/script-writing.md` and follow it: intake (story, purpose and size, market and language), then story bible,
series outline and episode scripts, one short confirm page per stage, reading each other `script-*` file only at the
stage that names it. `references/script-core.md` holds every number and is re-read before each episode, with
`references/script-critic.md`. Writing the script needs no Drama Studio tools and spends no credits; skip the §3 calls
until the user agrees to production. Keep the script in files or in the chat; do not write the Script panel for it (hard
rule 11). When the user is happy with it, show the handoff block from `references/script-handoff.md`, then continue from
stage A with that block as the script summary. If the user already has a script, skip this section.

With only the Topview connector (no plugin files), `references/<name>.md` anywhere in this skill means
`get_topview_drama_playbook` with `section=<name>`, for example `references/script-writing.md` is
`section=script-writing`. Market and genre files take a key: `references/script-market-jp.md` is `section=script-market`
with `key=jp`, `references/script-genre-rebirth.md` is `section=script-genre` with `key=rebirth`. Fetch a section when
its stage starts and do not fetch it again while it is still in your context.
