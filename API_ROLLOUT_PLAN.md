# War Maps API Rollout Plan

## Summary

War Maps currently uses local JSON/GeoJSON-style mock data only. Future providers are adapter placeholders and must not call live APIs in the PoC runtime.

Initial rollout priority is the Vietnam War, including Indochinese states:

- Vietnam (`VNM`)
- Laos (`LAO`)
- Cambodia (`KHM`)

Local JSON remains the stable fallback and source-of-truth shape for the UI.

## Future Provider Strategy

Use reviewed exports or local imports only until a production ingestion process exists.

Planned adapters:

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
- Local CSV/GeoJSON imports

Known gap:

- Battle-level military/civilian casualty data is not covered well by a single open live API for the Vietnam era. Curated backend snapshots should be used for this until a stronger open source is validated.

## Backend Architecture

Repository mode:

- `local`: local JSON only.

Internal API surface:

- `GET /api/war-data?warId=...`

Historical data is normalized from local files in `src/data`.

## Security Rules

- No API keys in `NEXT_PUBLIC_*`.
- No third-party hostnames or provider query text in frontend code.
- No browser-to-Wikidata/World Bank/LoC requests.
- Do not expose raw SPARQL, raw upstream headers, env values, or provider config in API responses.
- Frontend consumes internal normalized types only.

## Normalized Data Contracts

Use existing domain types:

- `War`
- `Battle`
- `TroopMovement`
- `HistoricalEvent`
- `WeaponDetail`
- `WarDataBundle`

Every historical record should include:

```ts
type SourceCitation = {
  id: string;
  name: string;
  url: string;
  type:
    | "official-archive"
    | "government-dataset"
    | "academic-dataset"
    | "museum-archive"
    | "scholarly-book"
    | "encyclopedia"
    | "curated-sample";
  confidence: "low" | "medium" | "high";
  isEstimate: boolean;
  contested?: boolean;
  methodologyNotes?: string;
  dateAccessed?: string;
  uncertaintyNotes?: string;
};
```

## Next Implementation Steps

0. Add full casualty coverage. (Implemented)
   - `src/data/casualties.json` provides curated range/confidence/source estimates.
   - `npm run test:casualties` validates every map-visible battle, event, and movement.

1. Add security/data-boundary tests. (Implemented)
   - Assert frontend bundle has no third-party provider calls.
   - Assert `/api/war-data` does not leak upstream URLs, raw queries, headers, or env values.

2. Disable live refresh behavior. (Implemented)
   - `POST /api/war-data` and `/api/war-data/refresh` are disabled in the PoC.
   - Future refresh should be an offline reviewed import workflow.

3. Add future provider adapter placeholders. (Implemented)
   - Vietnam official-source families, UCDP, Correlates of War, ACLED, Wikidata, and local CSV/GeoJSON adapters exist as TODO stubs.
   - No adapters call live APIs in the PoC.

4. Surface source citations in UI. (Implemented)
   - Show citations, confidence, estimate labels, and uncertainty notes in the detail panel.
   - Add local curated sample data mode indicator.

5. Improve Vietnam + Indochina coverage. (In progress)
   - Replace curated casualty snapshots with vetted local datasets.
   - Keep Laos and Cambodia explicitly included in cost/context coverage.

## Acceptance Criteria

- Frontend requests only app-origin `/api/*` endpoints.
- API responses contain normalized DTOs only.
- Future provider placeholders do not perform live calls.
- Vietnam War data includes Vietnam, Laos, and Cambodia coverage.
- Local JSON remains a reliable fallback.
- Lint and tests pass.
