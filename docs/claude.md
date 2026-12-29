# Install Topview in Claude

Pick the guide for the Claude application you are using:

- **Claude Code** (terminal): add this Git marketplace and install the plugin.

  ```bash
  claude plugin marketplace add https://github.com/topviewai/plugins --scope user --sparse .claude-plugin plugins
  claude plugin install topview-browser@topview --scope user
  ```

  Run `claude plugin list` and verify `topview-browser@topview` is enabled at
  version `1.1.28` or newer. Run `/mcp`, authenticate `topview-browser`, and start a new session.

  Then turn on automatic updates, which are off by default. The user types
  `/plugin`, opens **Marketplaces**, selects `topview` and chooses
  **Turn on auto-update**. New versions are then downloaded in the background
  and load with `/reload-plugins` or the next start of Claude Code.
- **Claude app** (Desktop, Cowork or web): follow [claude-desktop.md](claude-desktop.md).
  The app cannot run the commands above; it adds the same marketplace on its
  own **Plugins** page.

Complete OAuth on first use and start a new conversation. When the built-in
Browser is available, Claude opens the returned Canvas link in its browser
panel; otherwise it returns a clickable link. No iframe is required.

## Update an old version in Claude Code

`claude plugin list` shows the installed version. In a terminal, run:

```bash
claude plugin update topview-browser@topview
```

Then type `/reload-plugins` in Claude Code or start a new session. Before
Claude Code 2.1.97, run `claude plugin marketplace update topview` first.

Inside a Claude Code session, the user can type this one line instead; it
updates the plugin and loads the new version:

```text
/plugin marketplace update topview
```

If `claude plugin list` shows the old name `topview@topview` (versions 1.0.0
and 1.0.1), replace it, then sign in again with `/mcp`:

```bash
claude plugin install topview-browser@topview --scope user
claude plugin uninstall topview@topview
```

If neither name is listed, the plugin did not come from this marketplace.
Update it in the
[Claude app](claude-desktop.md), or install it with the commands above.

Then turn on automatic updates as described above, so this is needed only once.
