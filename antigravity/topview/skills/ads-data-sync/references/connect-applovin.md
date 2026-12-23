# Connect AppLovin

AppLovin Ads (Axon) data through AppLovin's official local MCP server. Data only in this version: no publishing. Written from AppLovin's support page and the npm package in December 2026; not run by our team, as we have no whitelisted account (unverified).

## Access

- The MCP server and the Campaign Management API are a limited beta, whitelist-only. The user asks their AppLovin account team to enable it; you can draft that email. Without the whitelist there is no self-serve route: stop and say so.
- Two keys from the same Ads Manager account, visible only to its admins: the Campaign Management API key and the Reporting API key.

## Set up

1. Node.js 22 or later.
2. The user enters both keys into hidden terminal prompts that write them to `applovin/` in the durable folder (connect rules, Scripts and tools) (folder 700, files 600). Never in chat. Credentials the user already keeps elsewhere are read where they are (connect rules).
3. Register the local server (`npx -y applovin-mcp`) in the user's host with both keys as environment variables and `APPLOVIN_READONLY=true`. Keys end up in plain text in the host's MCP config: keep that file private and out of any repository.
4. Restart the host and list the server's tools; AppLovin does not publish their names, so read each schema before calling.

## Data

- Spend, impressions, clicks, installs, cost per install and return on ad spend (day 0 and day 7 when given), by campaign, creative set and day, with an explicit date range and time zone.
- The daily sync can call the Reporting API from a script with the reporting key instead of the MCP server.
- Treat any optimization advice from the server as an opinion, not AppLovin's advice.

## Rules

- Stay read-only. Never pause, delete, change budgets, create campaigns or upload creatives.
- The keys can read and change campaigns. If one leaks, tell the user to revoke it in the dashboard at once.

## Common errors

| Symptom | Fix |
|-|-|
| 401 or 403 | Keys wrong, from different accounts, or no whitelist: contact the AppLovin account team |
| Server will not start | Node older than 22 |
| Write tools missing | `APPLOVIN_READONLY=true`, as intended |
| Anything else | Give AppLovin support the trace ID from the error |
