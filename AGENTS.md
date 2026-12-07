# AGENTS.md

Instructions for AI coding agents working in this repository or using VIZA from a project of their own.

## What this repository is

Client configuration for the VIZA MCP server, a skill and plugin manifests. The server itself is hosted by VIZA at
`https://viza.it.com/mcp` (Streamable HTTP, no sign-in for the free tools). Nothing here runs a server, builds or
needs dependencies.

- `.mcp.json`: the server for Claude Code and Cursor.
- `mcp.json`, `plugin.json`, `skills/`: an Agent Plugins package (https://agent-plugins.org).
- `.claude-plugin/plugin.json`, `gemini-extension.json`: Claude Code and Gemini CLI manifests.
- `server.json`: the entry for the official MCP Registry (`com.it.viza/mcp`).
- `llms-install.md`: install notes for Cline.

## Rules for changes here

- The server's tools are the source of truth. Call `tools/list` on `https://viza.it.com/mcp` (7 tools) before editing a manifest. Never list a tool the server does not have.
- Bump `version` in `plugin.json`, `package.json`, `gemini-extension.json`, `.claude-plugin/plugin.json` and `server.json` together.
- No prices or coverage claims that are not on https://viza.it.com/developers.
- VIZA's applicant service is free; do not describe VIZA as charging applicants.
