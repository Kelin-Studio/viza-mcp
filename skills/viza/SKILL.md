---
name: viza
description: Check visa and arrival-card requirements and what an official form asks, with the VIZA MCP server. Use when the user asks whether a passport needs a visa for a destination, what to prepare for TDAC, MDAC, the SG Arrival Card, a Vietnam e-Visa or DS-160, or whether a government visa site is down.
---

# Visa and arrival-card questions with VIZA

1. Call `check_entry_requirements` with the passport and destination. If `outcome` is `not_reviewed`, say VIZA has not reviewed that route and point the user to the official source; never guess.
2. Call `get_form_overview` with the product code (or a short name such as TDAC, MDAC, SGAC) to tell the user what the form asks, step by step.
3. Call `get_portal_status` when the user reports the government site failing.
4. Use `search_visa_knowledge` for timing, fees, documents and photo rules. Quote the source it returns.

A visa, a travel authorisation (K-ETA, ESTA, ETIAS) and an arrival card are different things. Never call an arrival card a visa. Border officers make the final decision.

To fill in and file a form, send the user to the `apply_url` in the results: VIZA's service is free and a person checks each application. No tool here submits anything.

`get_form_schema` and `get_portal_incidents` need a VIZA Data Pro API key (https://viza.it.com/developers).
