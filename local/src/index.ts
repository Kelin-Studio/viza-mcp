#!/usr/bin/env node
/**
 * viza-local-mcp: free VIZA tools over stdio. No account, no network calls.
 * Each tool is one module in src/tools/ with its data in src/data/.
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { calculateStay } from "./tools/stay-calculator.ts";
import { checkPassport, listDestinations } from "./tools/passport-validity.ts";
import { checkPhoto, listSpecs } from "./tools/photo-spec.ts";

const date = z.string().describe("A date as YYYY-MM-DD");
const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

/** Run a tool and return its result as JSON text; a thrown error becomes a tool error the model can read. */
function respond(run: () => unknown) {
  try {
    return { content: [{ type: "text" as const, text: JSON.stringify(run(), null, 2) }] };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { content: [{ type: "text" as const, text: message }], isError: true };
  }
}

const server = new McpServer({ name: "viza-local", version: "1.0.0" });

server.registerTool(
  "schengen_stay_calculator",
  {
    title: "Schengen 90/180 stay calculator",
    description:
      "Counts days used and left under the Schengen 90 days in any 180 days rule, from a list of stays. " +
      "Optionally gives the longest stay allowed from a planned entry date.",
    inputSchema: {
      stays: z.array(z.object({ entry: date, exit: date })).describe("Past or booked stays in the Schengen area"),
      on: date.optional().describe("Count the 180-day window back from this day. Defaults to today."),
      planned_entry: date.optional().describe("A planned entry date to work out the longest stay from"),
    },
    annotations: readOnly,
  },
  (args) => respond(() => calculateStay(args)),
);

server.registerTool(
  "passport_validity_check",
  {
    title: "Passport validity check",
    description:
      "Checks a passport's expiry (and issue date where needed) against a destination's validity rule. " +
      "Destinations: " + listDestinations().map((d) => d.id).join(", ") + ". Or give required_months for any other rule.",
    inputSchema: {
      expiry: date.describe("Passport expiry date"),
      arrival: date.describe("Day of entering the destination"),
      departure: date.optional().describe("Day of leaving. Defaults to the arrival day."),
      issued: date.optional().describe("Passport issue date, needed for Schengen"),
      destination: z.string().optional().describe("A destination id from the list in the tool description"),
      required_months: z.number().int().min(0).max(24).optional().describe("Months of validity required, instead of a destination"),
      count_from: z.enum(["arrival", "departure"]).optional().describe("With required_months: count from arrival or departure"),
    },
    annotations: readOnly,
  },
  (args) => respond(() => checkPassport(args)),
);

server.registerTool(
  "photo_spec_check",
  {
    title: "Visa photo spec check",
    description:
      "Checks a passport or visa photo's shape, pixel size, file size, print size and background colour against an authority's spec. " +
      "Specs: " + listSpecs().map((s) => s.id).join(", ") + ". Does not look at the face.",
    inputSchema: {
      spec: z.string().describe("A spec id from the list in the tool description"),
      width_px: z.number().positive(),
      height_px: z.number().positive(),
      dpi: z.number().positive().optional(),
      file_kb: z.number().positive().optional(),
      background_rgb: z.tuple([z.number().min(0).max(255), z.number().min(0).max(255), z.number().min(0).max(255)]).optional()
        .describe("Average background colour from the photo edges, red green blue"),
    },
    annotations: readOnly,
  },
  (args) => respond(() => checkPhoto(args)),
);

await server.connect(new StdioServerTransport());
