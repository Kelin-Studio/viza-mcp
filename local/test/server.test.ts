import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

/** Starts the real server over stdio and talks to it the way Claude or ChatGPT would. */
async function withClient(run: (client: Client) => Promise<void>) {
  const entry = fileURLToPath(new URL("../src/index.ts", import.meta.url));
  const transport = new StdioClientTransport({ command: process.execPath, args: [entry] });
  const client = new Client({ name: "test", version: "1.0.0" });
  await client.connect(transport);
  try {
    await run(client);
  } finally {
    await client.close();
  }
}

const textOf = (result: unknown) => (result as { content: { text: string }[] }).content[0]?.text ?? "";

test("lists the three tools, all read-only", async () => {
  await withClient(async (client) => {
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((t) => t.name).sort(), ["passport_validity_check", "photo_spec_check", "schengen_stay_calculator"]);
    for (const tool of tools) assert.equal(tool.annotations?.readOnlyHint, true, tool.name);
  });
});

test("runs the stay calculator end to end", async () => {
  await withClient(async (client) => {
    const result = await client.callTool({
      name: "schengen_stay_calculator",
      arguments: { stays: [{ entry: "2026-01-01", exit: "2026-03-31" }], on: "2026-03-31" },
    });
    assert.equal(JSON.parse(textOf(result)).days_remaining, 0);
  });
});

test("a bad date comes back as a tool error, not a crash", async () => {
  await withClient(async (client) => {
    const result = await client.callTool({ name: "passport_validity_check", arguments: { destination: "japan", arrival: "soon", expiry: "2030-01-01" } });
    assert.equal(result.isError, true);
    assert.match(textOf(result), /YYYY-MM-DD/);
  });
});
