# VIZA MCP server

<img src="assets/logo.png" width="72" alt="VIZA logo" align="right">

Visa rules, official form questions and government portal status inside your AI app. Ask Claude, ChatGPT, Cursor or any MCP client whether a passport needs a visa, what the Thailand TDAC or Malaysia MDAC asks, or whether a government site is down. [VIZA](https://viza.it.com) maps the official forms of Asian and other destinations and checks the portals every 5 minutes.

Cline and other agents: see [llms-install.md](llms-install.md).

## Connect

No sign-in needed for the free tools:

```
https://viza.it.com/mcp
```

| App | How |
| --- | --- |
| Claude | Settings, Connectors, **Add custom connector**, paste the address |
| ChatGPT | Settings, Apps, Advanced, **Developer mode**, create an app with the address, **No authentication** |
| Claude Code | `claude mcp add --transport http viza https://viza.it.com/mcp` |
| Cursor | `.mcp.json` in this repo, or add the address under MCP servers |
| Gemini CLI | `gemini extensions install https://github.com/Nanan-Holdings/viza-mcp` |
| Any Agent Plugins client | This repo is an [Agent Plugins](https://agent-plugins.org) package: `plugin.json` + `mcp.json` + `skills/` |
| VS Code | `.vscode/mcp.json`: `{"servers":{"viza":{"type":"http","url":"https://viza.it.com/mcp"}}}` |

Then ask:

- "I hold a Chinese passport and fly to Bangkok on Friday. Do I need a visa, and what does the TDAC ask?"
- "What do I need to fill in the Malaysia MDAC?"
- "Is the Vietnam e-Visa site working right now?"

## Tools

| Tool | Plan | What it does |
| --- | --- | --- |
| `list_destinations` | Free | Every destination with its visas, travel authorisations and arrival cards, product codes and the free apply link |
| `check_entry_requirements` | Free | Whether a passport needs a visa, longest stay, which arrival card is required, official source and review date |
| `get_form_overview` | Free | Every question on an official form, step by step, English and Chinese, required or not |
| `get_portal_status` | Free | Whether a government visa or arrival-card site is up now |
| `search_visa_knowledge` | Free | Search reviewed rules on timing, fees, documents and photos, with sources |
| `get_form_schema` | Pro | Full form: option values as the government site expects them, validation rules, show-if conditions |
| `get_portal_incidents` | Pro | Up to 90 days of outages for one portal, with an availability estimate |

All tools are read-only. None submits a form, reads anyone's application or charges money. Pro tools need an API key
(`Authorization: Bearer <key>` or `X-API-Key`); ask for one at https://viza.it.com/contact.

## Links

- Docs: https://viza.it.com/developers (markdown: https://viza.it.com/developers.md)
- Server card: https://viza.it.com/.well-known/mcp/server-card.json
- For coding agents: [AGENTS.md](AGENTS.md), https://viza.it.com/llms.txt
- Official MCP Registry: `com.it.viza/mcp`
- Privacy: https://viza.it.com/legal/privacy

This repo holds the client configuration, a skill (`npx skills add Nanan-Holdings/viza-mcp`), an Agent Plugins manifest and the plugin manifests for Claude Code and Gemini CLI. The server itself is hosted by VIZA.
