# VIZA MCP: install for Cline and other agents

VIZA is a remote MCP server. There is nothing to clone, build or install, and no API key for the free tools.

Add this to the Cline MCP settings (`cline_mcp_settings.json`):

```json
{
  "mcpServers": {
    "viza": {
      "url": "https://viza.it.com/mcp",
      "type": "streamableHttp"
    }
  }
}
```

Free tools: `list_destinations`, `check_entry_requirements`, `get_form_overview`, `get_portal_status`, `search_visa_knowledge` (all read-only).
VIZA Data Pro tools (API key as `Authorization: Bearer <key>` or `X-API-Key`): `get_form_schema`, `get_portal_incidents`.

Check it works: ask "I hold a Chinese passport and fly to Bangkok. Do I need a visa, and what does the TDAC ask?"
