# Topview for Google Antigravity

Topview lets your agent make video ads, product photos, longer videos, and short
dramas, and research what sells. The plugin bundles Topview Skills and one
remote Topview MCP server; it installs no local binaries and adds no hooks.

## What you can do

- Turn a product photo or product page into video ads, creator-style videos,
  several versions to test, product photos, or a set of listing images.
- Plan different ad directions, prepare a finished ad for each platform, and
  decide what to make next from your own ad results.
- Turn a script into a finished video of up to about 10 minutes on an editable
  Canvas, or remake a reference video with your own product.
- Turn a story into a short-drama episode with Drama Studio: characters, looks,
  locations, shots, video generation, and export.
- Research products, shops, ads, and creators with data from TikTok Shop, Amazon,
  Shopee, and YouTube.
- Find earlier work on your Boards, Canvases, and dramas and continue from it.

## Install

Install **Topview** from the Antigravity Marketplace:

```bash
agy plugin install topview@antigravity-plugins-partners
```

The first Topview tool call opens a browser window for Topview sign-in. Approve
the requested access there; the plugin never asks you for a password or token.
Start a new conversation after authorization so the agent loads the Topview
Skills and tools.

## Try it

- "Make a 15-second TikTok ad from my product photo. Show me the script first."
- "Turn my script into a 2-minute video. Plan the scenes and the cost before you
  start."
- "Turn my story into the first episode of a vertical short drama with
  consistent characters."

Generation and data lookups use your Topview credits. The agent shows the plan
and the cost, or an estimate, and waits for your approval before paid work.

## Data and privacy

The plugin sends only the requests you make through Topview tools to
`https://mcp-browser.topview.ai` over OAuth. When a Topview Skill invokes a
Topview tool, the tool call may include the optional `topviewSkill` name so
Topview can record skill and feature usage statistics for your Topview account
(skill name, tool operation, outcome, client, and plugin version; never prompts,
tool inputs, or outputs). Canvas links open the normal Topview website and never
carry OAuth tokens or cookies.

Product home and support: https://www.topview.ai/home
