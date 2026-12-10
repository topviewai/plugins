# Topview for Google Antigravity

Topview lets your agent create, organize, and edit visual content in Topview
Canvas, Boards, and Drama Studio. The plugin bundles Topview Skills and one
remote Topview MCP server; it installs no local binaries and adds no hooks.

## What you can do

- List, create, and open Topview Canvas projects, place nodes, and run image,
  video, music, whiteboard, and 3D workflows that stay editable in Canvas.
- Browse Topview Boards, continue work on folders, documents, and assets, and
  create or edit images and videos from selected references.
- Turn a short-drama script into an episode with Drama Studio: characters,
  looks, locations, shots, video generation, and export.
- Research markets, products, and creators with Marketing Studio and carry the
  results into Canvas.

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

- "Open my Topview Canvas in the browser and help me continue editing it."
- "Use my product assets to create short-form video ad concepts and organize
  them in Canvas."
- "Develop my script into a short drama in Drama Studio and export the first
  episode."

Generation uses your Topview credits. Before the first paid generation in a
task, the agent asks whether you want to approve each paid step or let it
proceed on its own.

## Data and privacy

The plugin sends only the requests you make through Topview tools to
`https://mcp-browser.topview.ai` over OAuth. Canvas links open the normal
Topview website and never carry OAuth tokens or cookies.

Product home and support: https://www.topview.ai/home
