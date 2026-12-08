# viza-local-mcp

Free travel tools from [VIZA](https://viza.it.com) that run on your own machine over stdio. No account, no network calls.

```bash
npx -y viza-local-mcp
```

Add it to an MCP client as a command: `npx -y viza-local-mcp`.

| Tool | What it does |
| --- | --- |
| `schengen_stay_calculator` | Days used and left under the 90 in 180 rule, the next day you can enter, and the longest stay from a planned entry date |
| `passport_validity_check` | Passport expiry and issue date against a destination's validity rule, or your own months |
| `photo_spec_check` | A passport or visa photo's shape, pixels, file size, print size and background colour against an authority's spec |

Answers are indicative. Each names the authority to confirm with. For reviewed rules, official form questions and portal status, use the hosted VIZA server at `https://viza.it.com/mcp`.

## Develop

```bash
npm install
npm run typecheck
npm test
npm run build
```

Needs Node 22.18 or newer for the tests, which run the TypeScript files directly.

## Layout

```
src/index.ts              server and tool registration
src/dates.ts              whole-day date arithmetic in UTC
src/tools/*.ts            one tool per file, plain functions, no MCP code
src/data/*.ts             rule and spec tables with the authority for each row
test/*.test.ts            node:test, one file per tool, plus one end-to-end test over stdio
```

## Licence

MIT. See [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md).
