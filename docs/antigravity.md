# Install Topview in Google Antigravity

Topview is published to the Antigravity Marketplace as **Topview** with the
plugin name `topview`. It bundles the Topview Skills and one remote MCP
server, `https://mcp-browser.topview.ai`. It installs no local binaries and adds no hooks.

## Install

Prefer the Marketplace: open **Customizations > Marketplace** in the
Antigravity App, search for **Topview**, and install it. From the CLI:

```bash
agy plugin install topview@antigravity-plugins-partners
```

Before the Marketplace listing is live, install this release from a local copy
of this repository instead:

```bash
agy plugin install <path-to-this-repository>/antigravity/topview
```

`antigravity/topview` is generated from `plugins/topview-browser` and shares its
Skills; long Skills are split into reference files that Antigravity reads on
demand. Confirm `agy plugin list` shows `topview` at version 1.1.16 and enabled.

## Authorize

The first Topview tool call opens the Topview sign-in page in your browser.
Approve the requested access yourself. Never paste a password, cookie, OAuth
code, or token into the conversation. Antigravity stores the resulting token in
its own MCP token store.

## Verify

Start a new conversation so Antigravity loads the Topview Skills and tools. Ask
the agent to list your Topview Canvas projects, then open one. The Canvas opens
as a normal Topview web link; a separate website sign-in may be required. Paid
generation is not an installation test.

## Update and remove

Marketplace installs update from the Marketplace. A local install is replaced by
running `agy plugin install` again from the newer copy. Remove the plugin with
`agy plugin uninstall topview`.

Source: https://github.com/topviewai/plugins
