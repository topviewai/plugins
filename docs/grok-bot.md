# Install Topview in Grok Bot

Grok Bot has its own Topview plugin, `topview-grok-bot`
(**Topview for Grok Bot**), version `1.1.30`. It has the same Skills and
tools as the Cursor plugin `topview-browser`, and tells Topview that the
request comes from Grok Bot. In Cursor, use `topview-browser` instead.

## Install

Send this in a Grok Bot conversation:

```text
/add-plugin topview-grok-bot@topviewai/plugins
```

If your Grok Bot does not accept the command, look for
**Topview for Grok Bot** in its Marketplace. Grok Bot uses the
Cursor Marketplace and the same Cursor account. Check that the ID is
`topview-grok-bot` before installing.

Then complete the Topview OAuth sign-in in your browser and start a new Bot
conversation, so the new Skills and tools are loaded. Never paste a password,
OAuth code, or token into the conversation.

## Move from `topview-browser`

If you installed `topview-browser` in Grok Bot earlier, uninstall it there first,
so that you do not have two copies of the same Skills and tools. Then install
`topview-grok-bot` as above and sign in again. Your Topview projects and
credits belong to your account and are not affected.

## Use

Ask Grok Bot to list your Topview Canvas projects before doing any paid
generation. When opening a Canvas, Grok Bot must use Bot Browser to open the
exact server-authorized `webLink`; if Bot Browser is unavailable, it should
return that exact URL as a clickable fallback.

Topview can show cards in the conversation once they are switched on for Grok
Bot on the Topview server. Until then, results arrive as text and links. The
plugin does not use side-panel or Grok Build `.grok-plugin` APIs.

Source: https://github.com/topviewai/plugins
