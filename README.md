# VIZA for AI apps

<img src="assets/logo.png" width="72" alt="VIZA logo" align="right">

VIZA puts visa rules, official form questions and government portal status inside your AI app. Ask Claude, ChatGPT, Gemini, Cursor or any MCP client whether a passport needs a visa, what the Thailand TDAC or Malaysia MDAC asks, or whether a government site is down right now. [VIZA](https://viza.it.com) maps the official forms for Asian and other destinations and checks the government portals every 5 minutes.

This repo holds the plugins, skills and client setup. The server runs on VIZA's hosted service, so there is nothing to host and no account needed for the free tools.

## Install

The server address is `https://viza.it.com/mcp`.

| Client | Install |
| --- | --- |
| Claude | Settings, Connectors, **Add custom connector**, paste the server address. |
| ChatGPT | Settings, Apps, Advanced, turn on **Developer mode**, create an app with the server address and **No authentication**. |
| Claude Code | Install from this repo's marketplace with the [commands below](#claude-code), or `claude mcp add --transport http viza https://viza.it.com/mcp`. |
| Codex | `codex mcp add viza --url https://viza.it.com/mcp` |
| Gemini CLI | Install as an extension with the [command below](#gemini-cli). |
| Cursor | [Add in one click](https://cursor.com/install-mcp?name=viza&config=eyJ1cmwiOiJodHRwczovL3ZpemEuaXQuY29tL21jcCJ9), or copy [.mcp.json](.mcp.json). |
| VS Code | Add `{"servers":{"viza":{"type":"http","url":"https://viza.it.com/mcp"}}}` to `.vscode/mcp.json`. |
| Cline and other MCP clients | Follow [llms-install.md](llms-install.md). |
| Any Agent Plugins client | This repo is an [Agent Plugins](https://agent-plugins.org) package: `plugin.json`, `mcp.json` and `skills/`. |

### Claude Code

Run these in a Claude Code session:

```text
/plugin marketplace add Kelin-Studio/viza-mcp#release
/plugin install viza@viza
```

### Gemini CLI

Run this in your terminal, then restart the Gemini CLI session:

```sh
gemini extensions install https://github.com/Kelin-Studio/viza-mcp --ref release
```

### Skill only

```sh
npx skills add Kelin-Studio/viza-mcp
```

The commands above use the stable `release` branch.

## Try it

- "I hold a Chinese passport and fly to Bangkok on Friday. Do I need a visa, and what does the TDAC ask?"
- "What do I need to fill in the Malaysia MDAC?"
- "Is the Vietnam e-Visa site working right now?"
- "Which arrival cards does Singapore, Malaysia and Thailand need for a trip next month?"

VIZA answers from rules its team has reviewed. When a route has not been reviewed yet, the answer says so and points to the official source instead of guessing. Border officers make the final decision.

## Tools of the hosted server

| Tool | Sign-in | What it does |
| --- | --- | --- |
| `list_destinations` | No | Every destination with its visas, travel authorisations and arrival cards, product codes and the free apply link |
| `check_entry_requirements` | No | Whether a passport needs a visa, longest stay, which arrival card is required, official source and review date |
| `get_form_overview` | No | Every question on an official form, step by step, in English and Chinese, required or not |
| `get_portal_status` | No | Whether a government visa or arrival-card site is up now |
| `search_visa_knowledge` | No | Search reviewed rules on timing, fees, documents and photos, with sources |
| `get_form_schema` | API key | Full form: option values as the government site expects them, validation rules, show-if conditions |
| `get_portal_incidents` | API key | Up to 90 days of outages for one portal, with an availability estimate |

All tools are read-only. None submits a form, reads anyone's application or takes a payment.

## Pricing

The free tools cost nothing and need no account, within a fair-use limit of 60 requests a minute. The two data tools above use a VIZA Data Pro key (`Authorization: Bearer <key>` or `X-API-Key`), 600 requests a minute. Ask for a key at [viza.it.com/contact](https://viza.it.com/contact). Applying for a visa or arrival card through VIZA itself stays free.

## Privacy and access

The server answers from VIZA's reference data: official form structures, reviewed entry rules and portal checks. It never reads applications, passports, documents or payments, and your questions are not used to build a profile. Usage logs hold the plan, the key id and the tool names only. [Privacy policy](https://viza.it.com/legal/privacy).

## Versions and development

`main` holds development source. The `release` branch and [GitHub Releases](https://github.com/Kelin-Studio/viza-mcp/releases) hold tagged packages.

## Support

- [Developer docs](https://viza.it.com/developers) and the [markdown version](https://viza.it.com/developers.md)
- [Server card](https://viza.it.com/.well-known/mcp/server-card.json), Official MCP Registry name `com.it.viza/mcp`
- [AI installation guide](llms-install.md), [AGENTS.md](AGENTS.md), [llms.txt](https://viza.it.com/llms.txt)
- [Contact](https://viza.it.com/contact)

The plugin files are licensed under [MIT](LICENSE). That licence does not cover VIZA's hosted service or its data.
