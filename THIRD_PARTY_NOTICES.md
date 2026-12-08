# Third-party notices

## Code

No third-party source code is copied into this repository. The tools in `local/` are written from public rule text and
official specifications:

- Schengen 90/180 days: Regulation (EU) 2016/399 (Schengen Borders Code), Article 6(1) and Annex II.
- Passport validity: each destination authority's published entry rules, named next to each rule in
  `local/src/data/passport-rules.ts`.
- Photo specifications: each authority's published photo guidance, named next to each spec in
  `local/src/data/photo-specs.ts`.

## Cross-checks

Public MIT-licensed repositories were read to decide which tools are worth building and to compare test cases. Nothing
was copied from them.

| Repository | Licence | Used for |
| --- | --- | --- |
| hardcor3nl/schengen-90-180-calculator | MIT | Compared 90/180 test cases |
| mohamedwael201193/ninety | MIT | Compared 90/180 test cases |
| ilyankou/passport-index-dataset | MIT | Not used. Its figures come from Passport Index and Wikipedia, so they are not bundled here |

## Dependencies

| Package | Licence |
| --- | --- |
| @modelcontextprotocol/sdk | MIT |
| zod | MIT |
| typescript, @types/node (development only) | Apache-2.0, MIT |
