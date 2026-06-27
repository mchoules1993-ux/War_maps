# anatomy.md

> Auto-maintained by OpenWolf. Last scanned: 2026-06-27T06:11:58.003Z
> Files: 112 tracked | Anatomy hits: 0 | Misses: 0

## ./

- `.gitignore` — Git ignore rules (~128 tok)
- `AGENTS.md` — This is NOT the Next.js you know (~82 tok)
- `API_ROLLOUT_PLAN.md` — War Maps API Rollout Plan (~976 tok)
- `CLAUDE.md` — OpenWolf (~60 tok)
- `eslint.config.mjs` — ESLint flat configuration (~124 tok)
- `next-env.d.ts` — / <reference types="next" /> (~72 tok)
- `next.config.ts` — Next.js configuration (~38 tok)
- `package-lock.json` — npm lock file (~71557 tok)
- `package.json` — Node.js package manifest (~451 tok)
- `postcss.config.mjs` — Declares config (~26 tok)
- `README.md` — Project documentation (~1577 tok)
- `tsconfig.json` — TypeScript configuration (~192 tok)
- `VIETNAM_SOURCE_STRATEGY.md` — War Maps: Vietnam War Source Strategy (~1075 tok)

## .claude/

- `settings.json` (~441 tok)

## .claude/rules/

- `openwolf.md` (~313 tok)

## data/cache/

- `vietnam-war.2026-05-26T09-01-22-450Z.snapshot.json` (~11872 tok)
- `vietnam-war.latest.snapshot.json` (~11872 tok)
- `vietnam-war.snapshot.json` (~9646 tok)

## data/research/battle-seeds/

- `.gitkeep` (~1 tok)

## docs/

- `BATTLE_ROSTER_WORKFLOW.md` — Battle Roster Workflow (~681 tok)
- `TRUTH_VERIFICATION.md` — Truth Verification and Research Packets (~714 tok)

## reports/

- `battle-coverage-audit.json` (~294 tok)
- `battle-roster-queue.json` (~155 tok)
- `research-coverage.json` (~2966 tok)
- `research-queue.json` (~10217 tok)
- `truth-scope-audit.json` (~14527 tok)

## scripts/

- `api-contract-check.mjs` — Declares root (~327 tok)
- `audit-battle-coverage.ts` — root: hasUsableCoordinates, main (~1627 tok)
- `casualty-check.mjs` — baseUrl: validateValue, validateEstimate (~570 tok)
- `data-quality-runtime-check.mjs` — Declares baseUrl (~447 tok)
- `generate-battle-roster-queue.ts` — root: hasCoordinates (~1027 tok)
- `promote-battle-roster.ts` — root: hasCoordinates (~1156 tok)
- `research-common.mjs` — Exports root, packetDir, reportsDir, lossClaimToField + 17 more (~1939 tok)
- `research-coverage.mjs` — Declares target (~555 tok)
- `research-promote.mjs` — sourceById: addUnique (~903 tok)
- `research-queue.mjs` — Declares claims (~150 tok)
- `research-validate.mjs` — Declares sourceById (~232 tok)
- `security-boundary-check.mjs` — root: files (~295 tok)
- `source-citation-check.mjs` — root: checkCitation (~1006 tok)
- `validate-truth-scope.ts` — EvidenceScope: normalize, claimTypesFor, canSupportClaim (~2337 tok)

## src/app/

- `globals.css` — Styles: 7 rules, 12 vars (~423 tok)
- `layout.tsx` — geistSans (~212 tok)
- `page.tsx` — Home (~34 tok)

## src/app/api/battles/

- `route.ts` — Next.js API route: GET (~242 tok)

## src/app/api/war-data/

- `route.ts` — Next.js API route: GET, POST (~560 tok)

## src/app/api/war-data/refresh/

- `route.ts` — Next.js API route: POST (~62 tok)

## src/components/

- `DetailPanel.tsx` — usd (~2759 tok)
- `LayerControls.tsx` — layers (~350 tok)
- `Legend.tsx` — Legend (~222 tok)
- `MapView.tsx` — LeafletMapContainer — uses useEffect (~1534 tok)
- `StatsPanel.tsx` — compactUsd (~262 tok)
- `TimelineSlider.tsx` — TimelineSlider (~320 tok)
- `war-maps-app.tsx` — MapView — renders map — uses useMemo, useState, useEffect (~2614 tok)
- `WarSelector.tsx` — WarSelector (~214 tok)

## src/data/

- `battleParticipants.json` (~2517 tok)
- `battles.json` — Declares educational (~1624 tok)
- `casualties.json` — Declares educational (~4380 tok)
- `historicalEvents.json` — Declares record (~3493 tok)
- `sourceRecords.json` — Declares source (~2324 tok)
- `troopMovements.json` (~1612 tok)
- `wars.json` (~259 tok)
- `weapons.json` — Declares source (~1676 tok)

## src/data/research/evidencePackets/

- `.gitkeep` (~1 tok)
- `battle-khe-sanh.event.1968-01-20-hill-881n.friendly-killed.json` (~190 tok)
- `battle-khe-sanh.event.1968-01-20-hill-881n.friendly-wounded.json` (~190 tok)
- `battle-khe-sanh.event.1968-01-20-hill-881n.nva-killed.json` (~197 tok)
- `battle-khe-sanh.event.1968-01-21-cumulative.friendly-killed.json` (~194 tok)
- `battle-khe-sanh.event.1968-01-21-cumulative.friendly-wounded-medevaced.json` (~197 tok)
- `battle-khe-sanh.event.1968-01-21-cumulative.friendly-wounded-returned-duty.json` (~200 tok)
- `battle-khe-sanh.event.1968-04-04-shelling.marine-killed.json` (~194 tok)
- `battle-khe-sanh.event.1968-04-05-hill-471.marine-killed.json` (~185 tok)
- `battle-khe-sanh.event.1968-04-05-hill-471.marine-wounded.json` (~186 tok)
- `battle-khe-sanh.event.1968-04-05-hill-471.marines-medevaced-total.json` (~208 tok)
- `battle-khe-sanh.event.1968-04-05-hill-471.nva-dead.json` (~184 tok)
- `battle-khe-sanh.event.feb-outpost.base-losses.json` (~188 tok)
- `battle-khe-sanh.event.feb-outpost.marine-outpost-killed.json` (~185 tok)
- `battle-khe-sanh.event.feb-outpost.marine-outpost-wounded.json` (~185 tok)
- `battle-khe-sanh.event.feb-outpost.nva-dead.json` (~182 tok)
- `battle-khe-sanh.event.hill-881s.marines-killed.json` (~183 tok)
- `battle-khe-sanh.event.hill-881s.marines-wounded.json` (~207 tok)
- `battle-khe-sanh.operation-scotland.side-a.losses.killed.json` (~191 tok)
- `battle-khe-sanh.operation-scotland.side-a.losses.total.json` (~228 tok)
- `battle-khe-sanh.operation-scotland.side-a.losses.wounded.medevaced.json` (~188 tok)
- `battle-khe-sanh.operation-scotland.side-a.losses.wounded.minor.json` (~184 tok)
- `battle-khe-sanh.operation-scotland.side-a.losses.wounded.total.json` (~222 tok)
- `battle-khe-sanh.operation-scotland.side-b.losses.killed.bodyCount.json` (~244 tok)
- `battle-khe-sanh.operation-scotland.side-b.losses.killed.estimatedRange.json` (~288 tok)
- `battle-khe-sanh.side-a.losses.killed.json` (~248 tok)
- `battle-khe-sanh.side-a.losses.total.json` (~231 tok)
- `battle-khe-sanh.side-a.losses.wounded.json` (~232 tok)
- `battle-khe-sanh.side-b.losses.killed.json` (~229 tok)
- `battle-khe-sanh.side-b.losses.total.json` (~231 tok)
- `battle-khe-sanh.side-b.losses.wounded.json` (~232 tok)

## src/data/wars/

- `index.ts` — Exports wars (~31 tok)
- `ww2.json` (~1171 tok)

## src/lib/

- `casualtyFormat.ts` — Exports formatCasualtyValue, primaryCasualtySource (~225 tok)
- `mapProjection.ts` — Exports projectToMap (~3068 tok)
- `types.ts` — Exports ConfidenceLevel, SourceType, EvidenceScope, SupportedClaimType + 29 more (~2643 tok)

## src/lib/data/

- `warRepository.ts` — Exports ProviderMode, WarRepository, createWarRepository (~1060 tok)

## src/lib/server/

- `war-data-service.ts` — EVENT_MIN_OVERVIEW_WORDS: generatedAt, countWords, defaultCitation + 15 more (~4246 tok)
- `war-scope.ts` — Exports WarScope, vietnamIndochinaScope, getWarScope (~121 tok)

## src/lib/server/providers/

- `acled.ts` — Exports acledAdapter (~102 tok)
- `correlates-of-war.ts` — Exports correlatesOfWarAdapter (~108 tok)
- `loc.ts` — Exports libraryOfCongressAdapter (~105 tok)
- `local-csv-geojson.ts` — Exports localCsvGeoJsonAdapter (~104 tok)
- `types.ts` — Exports PlannedProviderId, WarDataProviderAdapter (~161 tok)
- `ucdp.ts` — Exports ucdpAdapter (~92 tok)
- `vietnam-official-sources.ts` — Exports vietnamOfficialSourceAdapters (~656 tok)
- `wikidata.ts` — Exports wikidataAdapter (~98 tok)
- `worldbank.ts` — Exports worldBankAdapter (~108 tok)

## src/types/

- `leaflet-heat.d.ts` — HeatLayerOptions: heatLayer (~89 tok)
- `war.ts` — Exports LayerType, DateRange, Faction, BaseEvent + 6 more (~378 tok)
