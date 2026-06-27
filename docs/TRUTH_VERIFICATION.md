# Truth Verification and Research Packets

War Maps is local-only. Do not use these scripts to fetch, scrape, or infer historical facts. Researchers enter evidence manually into JSON packets after reviewing sources outside the app.

## Workflow

1. Generate the research queue:

```bash
npm run research:queue
```

This writes `reports/research-queue.json` with participant-side claims that still need review.

2. Create evidence packet files in `src/data/research/evidencePackets/`.

Packet filenames can follow the queue's `suggestedPacketPath`. Each packet should include:

```json
{
  "id": "pkt-example",
  "targetType": "battle",
  "targetId": "vn-tet-hue",
  "participantSideId": "part-vn-tet-hue-us-arvn",
  "claimType": "loss-total-military",
  "status": "draft",
  "claimStatus": "not-reviewed",
  "confidence": "low",
  "proposedValue": {
    "lossEstimate": {
      "status": "not-reviewed",
      "label": "Not reviewed"
    }
  },
  "sourceRefs": [],
  "contextualSourceRefs": ["src-nara-vietnam-war-guide"],
  "methodologyNotes": "Describe how the source was reviewed.",
  "uncertaintyNotes": "Required for low-confidence, unknown, estimated, range, or contested claims."
}
```

3. Validate packets:

```bash
npm run research:validate
```

4. Review coverage:

```bash
npm run research:coverage
```

5. Promote reviewed claims:

```bash
npm run research:promote
```

Promotion first validates every packet. Only `reviewed` packets with valid claim-level evidence are promoted.

## Status Model

Use explicit statuses instead of `N/A`:

- `unknown`
- `not-reviewed`
- `not-applicable`
- `known`
- `estimated`
- `range`
- `contested`

## Source Rules

`sourceRefs` are canonical evidence references. A source can prove a claim only when its source record has:

- `evidenceScope: "claim-level"`
- `supportedClaimTypes` containing the packet claim type, or `casualty` for loss claims
- no placeholder/source-family status

`contextualSourceRefs` are broad or background references. They can guide research but cannot prove casualty, loss, participant, commander, leader, or unit claims.

`citations` are compatibility-only and must be derived from canonical `sourceRefs`; do not maintain them manually.

## Claim Types

Side-specific research claims include:

- `participant`
- `commander`
- `leader`
- `unit`
- `loss-killed`
- `loss-wounded`
- `loss-missing`
- `loss-captured`
- `loss-total-military`
- `loss-civilian`
- `loss-equipment`

## Promotion Rules

Promotion updates `src/data/battleParticipants.json` only. It does not create battles, events, movements, source records, casualty numbers, commanders, leaders, or units on its own.

To promote reviewed data, fill the evidence packet with the reviewed value and source IDs. If validation passes, `research:promote` copies that reviewed value into the matching participant-side row.
