# Install Topview in the Claude app (Desktop, Cowork or web)

Add the marketplace, so Topview can update itself. Upload the file only if the
app does not let you add a marketplace. The user performs every Claude UI step
and approves OAuth.

## Add the marketplace

These steps follow Claude's guide to
[plugins](https://claude.com/docs/cowork/guide/plugins).

1. In Claude, open **Customize → Plugins**, select **Add marketplace** and enter
   `topviewai/plugins`.
2. Install `topview-browser` from the `topview` marketplace.
3. On the `topview` marketplace, turn on **Sync automatically**.
4. Open the plugin's **Connectors** tab, connect `topview-browser`, and complete
   Topview consent in the browser.
5. Start a new conversation and ask Claude to list your Topview Canvas
   projects. Allow the read-only `list_topview_canvases` call. Do not submit
   paid generation merely to test installation.

## Update an old version

- **Added from the marketplace**: on the `topview` marketplace, select
  **Check for updates**, and turn on **Sync automatically**.
- **Uploaded as a file**: it does not update itself. Add the marketplace and
  install Topview from it as above. If Claude then shows two Topview plugins,
  remove the uploaded one.

Start a new conversation afterwards.

## Upload the file instead

An Agent may download and verify the file.

1. Read `https://raw.githubusercontent.com/topviewai/plugins/main/releases/claude/latest.json` over HTTPS. Take `downloadUrl`, `sha256`, and
   `sizeBytes` from that same response. If it is unavailable, stop and report
   it; do not substitute an older release or another package.
2. Download the referenced `topview-plugin-<version>.plugin` to a temporary
   directory. Require an exact byte count and SHA-256 match, then run
   `unzip -t` successfully.
3. In Claude, open **Customize → Plugins → Add → Upload plugin** and select the
   verified file. Confirm the plugin ID is `topview-browser` and its version matches the metadata
   document (`1.1.25` for this release).
4. Open **Customize → Connectors → topview-browser**, choose **Connect**, and
   complete Topview consent in the browser.
5. Start a new conversation and make the same read-only check as above.

For a newer version, repeat these steps with the current metadata document.
Keep the previous verified `.plugin` file until the new installation and OAuth
have been confirmed. If upload, authentication, or the read-only check fails,
stop and report the exact Claude UI state or error.

## Third-party inference (Gateway) deployments

When Claude Desktop runs with a third-party inference provider, Connect on a
plugin-provided connector reports "Ask your admin to set it up as a managed
connector". The plugin's Skills still install; its MCP server must be added as
a managed MCP server in that deployment's configuration:

```json
{
  "name": "topview-browser",
  "transport": "http",
  "url": "https://mcp-browser.topview.ai",
  "oauth": { "mode": "dcr" },
  "headers": {
    "X-Topview-Plugin-Version": "1.1.25",
    "X-Topview-Plugin-Client": "claude"
  }
}
```

Restart Claude, then connect `topview-browser` as described above.
