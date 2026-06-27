# Battle Roster Workflow

War Maps keeps local JSON as the UI source-of-truth. A battle can be map-visible before every detailed claim is fully reviewed.

## Record classes

- `recordTier: "map-roster"`: enough structure to appear on the map.
- `recordTier: "claim-reviewed"`: one or more claims have valid claim-level evidence.
- `recordTier: "research-target"`: hidden from standard map display.

Review status:

- `unreviewed`
- `partially-reviewed`
- `reviewed`
- `placeholder`

Map-roster records are not authoritative by default.

## Minimum map visibility fields

Map visibility requires battle roster structure:

- `id`
- `warId`
- `name`
- `date` or `dateRange`
- usable coordinates

Missing casualty, leader, commander, or detailed claim review should show warnings, not remove the battle from the map.

## Coverage diagnostics

Run:

```bash
npm run battle:audit
```

This writes `reports/battle-coverage-audit.json` with:

- total battles in local JSON
- per-war repository/API/projection counts
- timeline-hidden counts
- missing date/warId/coordinates
- placeholder vs reviewed counts

## Restoring removed battles

If previous records exist in local history, restore exact historical fields. If evidence is incomplete, mark:

- `recordTier: "map-roster"`
- `reviewStatus: "unreviewed"` or `placeholder`
- `uncertaintyNotes` with a non-authoritative warning

Do not invent facts.

## Battle seeds

Manual seed folder:

`data/research/battle-seeds/`

Seeds are drafts for roster expansion and are local-only.

Generate queue:

```bash
npm run battle:queue
```

This writes `reports/battle-roster-queue.json` with wars that have low coverage, seed readiness gaps, and map battles missing evidence packets.

## Promoting seeds

Promote local manual seeds:

```bash
npm run battle:promote
```

Promotion rules:

- no live API calls
- no inferred or invented facts
- requires minimum roster fields
- requires source references or explicit curated sample source
- promotes as map-roster unless independently claim-reviewed
- does not auto-fill casualties, leaders, or commanders

## Evidence and source boundaries

- `sourceRefs` are canonical claim evidence.
- `contextualSourceRefs` are background only.
- source-family/context sources cannot prove reviewed claims.
- compatibility `citations` must remain derived/compatibility-only.

## Khe Sanh pilot

The Khe Sanh source pilot (`src-usmc-shore-khe-sanh-1969`) demonstrates claim-level source governance without forcing map visibility to require full review on every battle.

## Non-invention rule

Codex must not invent battles, dates, coordinates, casualties, leaders, commanders, or source claims. All additions must come from manually entered local records.
