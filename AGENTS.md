# AGENTS.md

Instructions for AI coding agents working in this repository or using VIZA from a project of their own.

## What this repository is

Two things:

1. Client configuration for the hosted VIZA MCP server, a skill and plugin manifests. The server itself is hosted by
   VIZA at `https://viza.it.com/mcp` (Streamable HTTP, no sign-in for the free tools). Nothing at the top level runs a
   server, builds or needs dependencies.
2. `local/`: a small stdio MCP server with free tools that run on the user's machine (see below).

- `.mcp.json`: the server for Claude Code and Cursor.
- `mcp.json`, `plugin.json`, `skills/`: an Agent Plugins package (https://agent-plugins.org).
- `.claude-plugin/plugin.json`, `gemini-extension.json`: Claude Code and Gemini CLI manifests.
- `server.json`: the entry for the official MCP Registry (`com.it.viza/mcp`).
- `llms-install.md`: install notes for Cline.

## The local free tools (`local/`)

Package `viza-local-mcp`, TypeScript, Node 22.18 or newer, dependencies `@modelcontextprotocol/sdk` and `zod` only.
Three tools, no network calls, no VIZA data: `schengen_stay_calculator`, `passport_validity_check`, `photo_spec_check`.

Run, test and rebuild (from `local/`):

```bash
npm install
npm run typecheck
npm test
npm run build
```

To recreate or extend a tool:

- One tool is one file in `src/tools/` exporting a plain function. It holds no MCP code and reads no files.
- Rule and spec tables live in `src/data/`. Every row names its authority and that authority's website.
- Register the tool in `src/index.ts` with a read-only annotation and a zod input schema.
- Add `test/<tool>.test.ts` with dated fixtures, and keep the end-to-end test in `test/server.test.ts` passing.
- All dates are whole UTC days (`src/dates.ts`). Never use local time.
- Never add the hosted tools' data here: reviewed rules, form questions with option values, validation and `show_if`
  conditions stay on the hosted server.
- Third-party code needs an entry in `THIRD_PARTY_NOTICES.md` first. GPL, AGPL and unlicensed code is never copied.
- Rule tables are indicative. Every result must say who to confirm with.

## Rules for changes here

- The server's tools are the source of truth. Call `tools/list` on `https://viza.it.com/mcp` (7 tools) before editing a manifest. Never list a tool the server does not have.
- Bump `version` in `plugin.json`, `package.json`, `gemini-extension.json`, `.claude-plugin/plugin.json` and `server.json` together. `local/package.json` is versioned on its own.
- No prices or coverage claims that are not on https://viza.it.com/developers.
- VIZA's applicant service is free; do not describe VIZA as charging applicants.
