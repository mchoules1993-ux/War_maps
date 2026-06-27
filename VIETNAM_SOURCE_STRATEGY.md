# War Maps: Vietnam War Source Strategy

## Goal

War Maps uses source-first local data for the Vietnam War PoC. The app does not discover or invent historical facts during generation, and it does not call live historical APIs at runtime.

## Source Priority

1. Official archival records
2. Government datasets
3. Academic datasets
4. Museum/archive collections
5. Scholarly books
6. Encyclopedic sources as secondary context only

## Initial Source Families

- U.S. National Archives / NARA
- NARA Vietnam War electronic records
- Defense Casualty Analysis System / Vietnam Conflict Extract
- Vietnamese government or ministry sources
- Vietnamese national archives or museum sources
- Texas Tech Vietnam Center and Archive
- Library of Congress POW/MIA database
- Academic books and datasets

## Data Rules

Every normalized historical object should expose source references, confidence level, estimate status, contested status, methodology notes, uncertainty notes, and date accessed for web sources.

`sourceRefs` are canonical and are reserved for claim-level evidence after review. `citations` exist only as a derived compatibility alias for older UI/data paths.

`contextualSourceRefs` hold broad references such as archive landing pages, source-family records, and placeholders. These records can explain where a future curator should look, but they cannot verify a specific date, location, casualty figure, movement, cost, weapon claim, or summary.

`evidenceScope` describes how a source may be used:

- `claim-level`: reviewed evidence for specific claim types.
- `record-context`: useful context for the record but not enough to verify individual claims.
- `source-family`: a broad archive/source family entry point.
- `placeholder`: a planned source or sample reference that cannot verify claims.

`supportedClaimTypes` declares which claim types a `claim-level` source can support. Current claim types are `date`, `location`, `casualty`, `movement`, `weapon`, `summary`, `context`, and `cost`.

`claimVerification` is derived during normalization and in `npm run test:truth`. It labels app-visible claims as `verified`, `context-only`, or `unverified`. Generic NARA/archive landing pages and placeholder records are intentionally downgraded to contextual evidence.

## Side-Specific Losses and Commanders

Participant-side rows live in `src/data/battleParticipants.json`. They connect a side to a map-visible battle, historical event, or troop movement through `recordType` and `recordId`.

Each participant side can include:

- `losses` for side-specific killed, wounded, missing, captured, total military casualties, civilian casualties, and equipment losses.
- `politicalLeaders`, `commanders`, and `units`.
- canonical `sourceRefs` as source IDs, plus `contextualSourceRefs` as source IDs.
- confidence, estimate, contested, and uncertainty labels.

Current participant-side rows are placeholder/unreviewed scaffolding. They intentionally use placeholder or contextual sources, so their casualty and participant claims audit as `context-only`, not verified.

To promote a participant or commander claim to reviewed status:

1. Add a vetted source record to `src/data/sourceRecords.json`.
2. Set `evidenceScope` to `claim-level`.
3. Add `participant` and/or `casualty` to `supportedClaimTypes`.
4. Attach that source ID to the participant row's `sourceRefs`.
5. Keep broad archive pages, landing pages, and source-family records in `contextualSourceRefs`.
6. Run `npm run test:truth` and inspect `reports/truth-scope-audit.json`.

The current PoC includes curated sample records and placeholders. Placeholder records are explicitly labeled and should not be treated as authoritative.

## Import Plan

Future CSV, JSON, and GeoJSON imports should land in reviewed local files first. Provider adapters in `src/lib/server/providers/` are TODO-only stubs until a vetted offline import workflow is implemented.

The truth-scope audit is generated at `reports/truth-scope-audit.json`.

## Research Packet Workflow

Use `docs/TRUTH_VERIFICATION.md` for the side-specific loss, leader, commander, and claim-evidence workflow. Codex should not fill evidence packet facts; researchers manually enter reviewed packet values and source IDs, then run the local validation and promotion scripts.
