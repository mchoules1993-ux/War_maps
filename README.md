# War Maps (PoC)

War Maps is an educational, map-first prototype for exploring historical wars across time.  
It combines timeline controls, map layers, and contextual details to help users inspect battles, movements, casualties, costs, weapons, and major historical events.

## Disclaimer

War Maps is an educational historical visualization tool. Data shown in this prototype is sample data and should not be treated as authoritative.

## Tech Stack

- Next.js (App Router)
- TypeScript
- React
- Tailwind CSS
- Leaflet + React Leaflet + Mapbox tiles
- `leaflet.heat` for casualty heatmap rendering
- Local JSON datasets

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Configure environment values (copy `.env.example` to `.env.local`):

- `NEXT_PUBLIC_MAPBOX_TOKEN` for map tiles (public token, URL/domain restricted in Mapbox).
- `NEXT_PUBLIC_MAPBOX_STYLE_ID` (default `mapbox/dark-v11`).

## Current PoC Features

- Two-war selector (WWII Europe + Vietnam War subsets)
- Tactical dark map layout with:
  - Left sidebar (selector, layers, stats, legend, context cards, disclaimer)
  - Center map (markers, movement lines, casualty heatmap)
  - Right detail panel (selected item details)
  - Bottom timeline slider with play/pause/reset
- Layer toggles:
  - Battles
  - Troop movements
  - Civilian casualties
  - Military casualties
  - Financial costs
  - Weapons and munitions
  - Historical events
  - Casualty heatmap
- Timeline-filtered overlays and stats
- Staged troop movement routes with progress markers
- Historical context cards with overviews
- Separate evidence sources, contextual sources, claim-verification status, and estimated/disputed labels in details
- Vietnam-focused official-source placeholders for NARA, DCAS, Vietnamese official/archive sources, Texas Tech Vietnam Center, Library of Congress POW/MIA records, and academic books/datasets

## Architecture (Local-Only, Source-Aware PoC)

- Domain types: `src/lib/types.ts`
- Repository abstraction: `src/lib/data/warRepository.ts`
  - supports local curated data only in the PoC
- Map projection layer: `src/lib/mapProjection.ts`
- Internal API route surface:
  - `GET /api/war-data?warId=...`
- Local normalization:
  - `src/lib/server/war-data-service.ts` reads local JSON only, derives compatibility citations from canonical `sourceRefs`, separates contextual references, and attaches casualty estimates.
- Future provider adapter placeholders:
  - U.S. National Archives / NARA
  - NARA Vietnam War electronic records
  - Defense Casualty Analysis System / Vietnam Conflict Extract
  - Vietnamese government or ministry sources
  - Vietnamese national archives or museum sources
  - Texas Tech Vietnam Center and Archive
  - Library of Congress POW/MIA database
  - Academic books and datasets
  - UCDP
  - Correlates of War
  - ACLED
  - Wikidata
  - local CSV/GeoJSON imports
- Casualty snapshot:
  - `src/data/casualties.json` stores curated battle/event/movement casualty estimates with ranges, confidence, sources, and unknown states.
- Mock datasets:
  - `src/data/wars.json`
  - `src/data/battles.json`
  - `src/data/troopMovements.json`
  - `src/data/historicalEvents.json`
  - `src/data/weapons.json`
  - `src/data/sourceRecords.json`

The UI only calls internal `/api/*` routes. The PoC does not call live historical APIs. Future imports should be offline, reviewed, and citation-backed before they are added to local JSON or GeoJSON.

## Public Repository Contract

`WarRepository` exposes:

- `getWars()`
- `getBattlesByWar(warId, untilDate?)`
- `getTroopMovementsByWar(warId, untilDate?)`
- `getHistoricalEventsByWar(warId, untilDate?)`
- `getWeaponsByWar(warId)`
- `getAggregates(warId, untilDate?)`

## Data Trust Posture

- No client-side API keys.
- No live historical API calls in the PoC.
- Mapbox public token is allowed in client but must be scope-limited and domain-restricted.
- Local data is curated sample data and is not authoritative.
- Every historical record should carry source references, confidence, estimate status, contested-status handling, methodology notes, date accessed for web sources, and uncertainty notes.
- `sourceRefs` are canonical claim-evidence references. A source can satisfy a historical claim only when `evidenceScope` is `claim-level`, it is not a placeholder/source-family reference, and its `supportedClaimTypes` include the relevant claim.
- `contextualSourceRefs` are broad or general references. Generic archive landing pages, source-family records, and placeholders belong here and cannot verify claim-level dates, locations, casualties, movements, costs, weapons, or summaries.
- `citations` are compatibility-only fields derived from `sourceRefs`; they are not a second source of truth.
- `claimVerification` is derived metadata that labels each visible claim as `verified`, `context-only`, or `unverified`.
- `npm run test:security` checks that frontend code does not call third-party providers or expose secrets.
- `npm run test:api-contract` checks source-aware and quality-gate contract fields.
- `npm run test:data-quality` validates runtime event overview length and casualty-status fields.
- `npm run test:casualties` validates casualty estimate coverage, ranges, sources, and unknown-state records.
- `npm run test:sources` validates source citation metadata on local datasets.
- `npm run test:truth` validates truth scope and writes `reports/truth-scope-audit.json`.

## Current Limitations

- Data is curated sample data, not exhaustive or authoritative.
- Mobile layout is functional but optimized primarily for desktop PoC.
- No persistence for user state.
- Future source adapters are placeholders only; they do not fetch live data.

## Future Roadmap

- Breakdown of losses from each side (US and Vietnam). Data about commanders, generals, and flag graphics. 
- Curated CSV, JSON, and GeoJSON imports from vetted research files
- Real API integrations only after server-side ingestion, validation, and snapshot publication
- Source citations per data point
- Compare multiple wars in parallel
- Advanced casualty/economic analysis
- Exportable timelines
- Admin data editor
- Saved custom maps
- Public/private sharing
- User accounts
- AI-generated historical summaries with source citations
