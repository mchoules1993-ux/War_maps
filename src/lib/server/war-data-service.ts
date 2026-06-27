import battlesData from "@/data/battles.json";
import participantsData from "@/data/battleParticipants.json";
import casualtiesData from "@/data/casualties.json";
import eventsData from "@/data/historicalEvents.json";
import troopMovementsData from "@/data/troopMovements.json";
import warsData from "@/data/wars.json";
import weaponsData from "@/data/weapons.json";
import {
  Battle,
  CasualtyEstimate,
  ClaimVerification,
  HistoricalEvent,
  ParticipantSide,
  SourceCitation,
  SupportedClaimType,
  TroopMovement,
  WarDataBundle,
  WeaponDetail,
} from "@/lib/types";

const EVENT_MIN_OVERVIEW_WORDS = 120;

function generatedAt(): string {
  return new Date().toISOString();
}

function countWords(text?: string): number {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function defaultCitation(id: string, name: string): SourceCitation {
  return {
    id: `src-${id}`,
    name,
    url: "https://www.archives.gov/research/vietnam-war",
    type: "curated-sample",
    confidence: "low",
    isEstimate: true,
    evidenceScope: "placeholder",
    supportedClaimTypes: [],
    contested: false,
    methodologyNotes: "Placeholder citation used only until this record is matched to a vetted archive, dataset, or book source.",
    dateAccessed: "2026-05-26",
    uncertaintyNotes: "Curated sample placeholder pending replacement with vetted dataset citation.",
  };
}

function normalizeSourceRef(source: SourceCitation): SourceCitation {
  return {
    ...source,
    evidenceScope: source.evidenceScope ?? (source.type === "curated-sample" || source.name.toLowerCase().includes("placeholder") ? "placeholder" : "record-context"),
    supportedClaimTypes: source.supportedClaimTypes ?? [],
    contested: source.contested ?? false,
    methodologyNotes:
      source.methodologyNotes ??
      "Legacy curated sample citation. Replace with a vetted source record containing method notes before production use.",
    dateAccessed: source.dateAccessed ?? "2026-05-26",
  };
}

function isClaimEvidence(source: SourceCitation, claimType: SupportedClaimType): boolean {
  return (
    (source.evidenceScope === "claim-level" || source.evidenceScope === "specific-claim") &&
    !source.name.toLowerCase().includes("placeholder") &&
    (source.supportedClaimTypes ?? []).includes(claimType)
  );
}

function splitRefs(sourceRefs: SourceCitation[]): { evidenceRefs: SourceCitation[]; contextualRefs: SourceCitation[] } {
  const evidenceRefs = sourceRefs.filter(
    (source) => (source.evidenceScope === "claim-level" || source.evidenceScope === "specific-claim") && !source.name.toLowerCase().includes("placeholder")
  );
  return {
    evidenceRefs,
    contextualRefs: sourceRefs.filter((source) => !evidenceRefs.includes(source)),
  };
}

function deriveClaimVerification(sourceRefs: SourceCitation[], contextualRefs: SourceCitation[], claimTypes: SupportedClaimType[]): ClaimVerification[] {
  return claimTypes.map((claimType) => {
    const supporting = sourceRefs.filter((source) => isClaimEvidence(source, claimType));
    const contextual = contextualRefs.filter((source) => (source.supportedClaimTypes ?? []).includes(claimType) || source.evidenceScope !== "claim-level");
    return {
      claimType,
      status: supporting.length ? "verified" : contextual.length ? "context-only" : "unverified",
      supportingSourceRefIds: supporting.map((source) => source.id),
      contextualSourceRefIds: contextual.map((source) => source.id),
      notes: supporting.length
        ? "Claim has claim-level evidence in the curated local sourceRefs."
        : contextual.length
          ? "Only broad/contextual source references are attached; this does not verify the claim."
          : "No source reference attached that can support this claim type.",
    };
  });
}

function withSourceRefs<T extends { id: string; name?: string; sourceRefs?: SourceCitation[]; contextualSourceRefs?: SourceCitation[]; citations?: SourceCitation[] }>(
  record: T,
  claimTypes: SupportedClaimType[]
): T & { sourceRefs: SourceCitation[]; contextualSourceRefs: SourceCitation[]; citations: SourceCitation[]; claimVerification: ClaimVerification[] } {
  const refs = (record.sourceRefs?.length ? record.sourceRefs : record.citations?.length ? record.citations : [defaultCitation(record.id, record.name ?? record.id)]).map(
    normalizeSourceRef
  );
  const explicitContext = (record.contextualSourceRefs ?? []).map(normalizeSourceRef);
  const { evidenceRefs, contextualRefs } = splitRefs(refs);
  const allContextualRefs = [...contextualRefs, ...explicitContext];
  return {
    ...record,
    sourceRefs: evidenceRefs,
    contextualSourceRefs: allContextualRefs,
    citations: evidenceRefs,
    claimVerification: deriveClaimVerification(evidenceRefs, allContextualRefs, claimTypes),
  };
}

function casualtyFor(targetType: CasualtyEstimate["targetType"], targetId: string): CasualtyEstimate | undefined {
  const estimate = (casualtiesData as CasualtyEstimate[]).find((item) => item.targetType === targetType && item.targetId === targetId);
  if (!estimate) return undefined;
  const refs = (estimate.sourceRefs?.length ? estimate.sourceRefs : estimate.citations).map(normalizeSourceRef);
  const { evidenceRefs, contextualRefs } = splitRefs(refs);
  return {
    ...estimate,
    sourceRefs: evidenceRefs,
    contextualSourceRefs: contextualRefs,
    citations: evidenceRefs,
    sources: estimate.sources.map((source) => ({
      ...source,
      evidenceScope: source.evidenceScope ?? "placeholder",
      supportedClaimTypes: source.supportedClaimTypes ?? [],
      contested: source.contested ?? false,
      methodologyNotes:
        source.methodologyNotes ??
        "Legacy curated sample casualty source. Replace with dataset row identifiers and methodology before production use.",
      dateAccessed: source.dateAccessed ?? "2026-05-26",
    })),
  };
}

function unknownCasualty(targetType: CasualtyEstimate["targetType"], targetId: string, name: string): CasualtyEstimate {
  const citation = defaultCitation(`unknown-${targetType}-${targetId}`, "War Maps casualty completeness gate");
  return {
    id: `unknown-${targetType}-${targetId}`,
    targetType,
    targetId,
    scope: "unknown",
    military: { status: "unknown" },
    civilian: { status: "unknown" },
    total: { status: "unknown" },
    status: "unknown",
    confidence: "low",
    sources: [
      {
        name: citation.name,
        url: citation.url,
        type: citation.type,
        confidence: citation.confidence,
        isEstimate: citation.isEstimate,
        contested: citation.contested,
        methodologyNotes: citation.methodologyNotes,
        dateAccessed: citation.dateAccessed,
        note: citation.uncertaintyNotes,
      },
    ],
    sourceRefs: [],
    contextualSourceRefs: [citation],
    citations: [],
    notes: `${name} has no validated casualty estimate in the current curated sample. The point is retained with explicit unknown casualty fields.`,
  };
}

function bestValue(value: CasualtyEstimate["total"]): number | undefined {
  if (typeof value.best === "number") return value.best;
  if (typeof value.min === "number" && typeof value.max === "number") return Math.round((value.min + value.max) / 2);
  return undefined;
}

function casualtyStatus(estimate: CasualtyEstimate): "known" | "partial" | "unknown" {
  if (estimate.status === "known") return "known";
  if (estimate.status === "range" || estimate.status === "partial") return "partial";
  return "unknown";
}

function enrichContextOverview(summary: string, name: string): string {
  return `${name} is included as curated sample context for War Maps. ${summary} This overview is intentionally explanatory rather than authoritative, because the current PoC uses local mock data while the source-aware schema is prepared for later vetted datasets. The text explains why the point matters in the timeline, how it connects to political or military developments, and where uncertainty may remain. It should be replaced or confirmed with archival, academic, or dataset-backed citations before production use. For now, the record is useful for interface testing, hover behavior, timeline filtering, and source display without pretending to be a definitive historical account.`;
}

function attachBattleCasualties(battles: Battle[]): Battle[] {
  return battles.map((battle) => {
    const cited = withSourceRefs(battle, ["date", "location", "summary", "casualty", "weapon", "cost"]);
    const estimate = casualtyFor("battle", battle.id) ?? unknownCasualty("battle", battle.id, battle.name);
    const hasClaimReviewed = cited.claimVerification.some((claim) => claim.status === "verified");
    const hasPlaceholderEvidence = cited.contextualSourceRefs.some((source) => source.evidenceScope === "placeholder" || source.name.toLowerCase().includes("placeholder"));
    return {
      ...cited,
      recordTier: battle.recordTier ?? "map-roster",
      reviewStatus: battle.reviewStatus ?? (hasClaimReviewed ? "partially-reviewed" : hasPlaceholderEvidence ? "placeholder" : "unreviewed"),
      casualtyEstimate: estimate,
      casualtyStatus: casualtyStatus(estimate),
      confidence: estimate.confidence,
      isEstimate: cited.isEstimate ?? estimate.status !== "known",
      uncertaintyNotes: cited.uncertaintyNotes ?? estimate.notes,
      militaryCasualties: battle.militaryCasualties ?? bestValue(estimate.military),
      civilianCasualties: battle.civilianCasualties ?? bestValue(estimate.civilian),
    };
  });
}

function attachEventCasualties(events: HistoricalEvent[]): HistoricalEvent[] {
  return events.map((event) => {
    const cited = withSourceRefs(event, ["date", "location", "summary", "context"]);
    const overview = event.overview && event.overview.trim().length > 0 ? event.overview : enrichContextOverview(event.summary, event.name);
    const estimate = casualtyFor("event", event.id) ?? unknownCasualty("event", event.id, event.name);
    return {
      ...cited,
      overview,
      overviewWordCount: countWords(overview),
      casualtyEstimate: estimate,
      confidence: estimate.confidence,
      isEstimate: cited.isEstimate ?? estimate.status !== "known",
      uncertaintyNotes: cited.uncertaintyNotes ?? estimate.notes,
    };
  });
}

function attachMovementCasualties(movements: TroopMovement[]): TroopMovement[] {
  return movements.map((movement) => {
    const cited = withSourceRefs(movement, ["date", "location", "movement", "summary"]);
    const estimate = casualtyFor("movement", movement.id) ?? unknownCasualty("movement", movement.id, movement.name);
    return {
      ...cited,
      casualtyEstimate: estimate,
      confidence: estimate.confidence,
      isEstimate: cited.isEstimate ?? estimate.status !== "known",
      uncertaintyNotes: cited.uncertaintyNotes ?? estimate.notes,
    };
  });
}

function attachWeaponCitations(weapons: WeaponDetail[]): WeaponDetail[] {
  return weapons.map((weapon) => withSourceRefs(weapon, ["weapon", "date", "summary"]));
}

type RawParticipantSide = Omit<ParticipantSide, "sourceRefs" | "contextualSourceRefs" | "citations" | "claimVerification"> & {
  sourceRefs: string[];
  contextualSourceRefs?: string[];
};

const sourceRecordById = new Map<string, SourceCitation>();

async function loadSourceRecordMap(): Promise<Map<string, SourceCitation>> {
  if (sourceRecordById.size) return sourceRecordById;
  const sourceRecords = (await import("@/data/sourceRecords.json")).default as SourceCitation[];
  for (const source of sourceRecords) sourceRecordById.set(source.id, normalizeSourceRef(source));
  return sourceRecordById;
}

async function normalizeParticipantSides(warId: string): Promise<ParticipantSide[]> {
  const sourceMap = await loadSourceRecordMap();
  return ((participantsData as RawParticipantSide[]).filter((side) => side.warId === warId)).map((side) => {
    const sourceRefs = side.sourceRefs.map((id) => sourceMap.get(id) ?? defaultCitation(id, id));
    const contextualSourceRefs = (side.contextualSourceRefs ?? []).map((id) => sourceMap.get(id) ?? defaultCitation(id, id));
    const normalized = withSourceRefs({ ...side, sourceRefs, contextualSourceRefs }, ["casualty", "participant"]);
    return {
      ...side,
      sourceRefs: normalized.sourceRefs,
      contextualSourceRefs: normalized.contextualSourceRefs,
      citations: normalized.citations,
      claimVerification: normalized.claimVerification,
    };
  });
}

function attachParticipantSides<T extends { id: string; participantSides?: ParticipantSide[] }>(
  records: T[],
  recordType: ParticipantSide["recordType"],
  participantSides: ParticipantSide[]
): T[] {
  return records.map((record) => ({
    ...record,
    participantSides: participantSides.filter((side) => side.recordType === recordType && side.recordId === record.id),
  }));
}

export async function buildWarDataBundle(warId: string): Promise<WarDataBundle> {
  const participantSides = await normalizeParticipantSides(warId);
  const battles = attachParticipantSides(attachBattleCasualties((battlesData as Battle[]).filter((b) => b.warId === warId)), "battle", participantSides);
  const troopMovements = attachParticipantSides(
    attachMovementCasualties((troopMovementsData as TroopMovement[]).filter((m) => m.warId === warId)),
    "troopMovement",
    participantSides
  );
  const historicalEvents = attachParticipantSides(attachEventCasualties((eventsData as HistoricalEvent[]).filter((e) => e.warId === warId)), "historicalEvent", participantSides).filter(
    (event) => (event.overviewWordCount ?? 0) >= EVENT_MIN_OVERVIEW_WORDS
  );
  const weapons = attachWeaponCitations((weaponsData as WeaponDetail[]).filter((w) => w.warId === warId));

  const casualtiesKnown = battles.filter((b) => b.casualtyStatus === "known").length;
  const casualtiesPartial = battles.filter((b) => b.casualtyStatus === "partial").length;
  const casualtiesUnknown = battles.filter((b) => b.casualtyStatus === "unknown").length;

  return {
    wars: warsData as WarDataBundle["wars"],
    battles,
    troopMovements,
    historicalEvents,
    weapons,
    participantSides,
    metadata: {
      warId,
      providerMode: "local",
      generatedAt: generatedAt(),
      snapshotVersion: "local-curated-sample",
      snapshotGeneratedAt: generatedAt(),
      cacheStatus: "none",
      qualityGateCounts: {
        eventsAccepted: historicalEvents.length,
        eventsRejectedOverviewTooShort: (eventsData as HistoricalEvent[]).filter((e) => e.warId === warId).length - historicalEvents.length,
        casualtiesKnown,
        casualtiesPartial,
        casualtiesUnknown,
        casualtyEstimatesAttached: battles.length + troopMovements.length + historicalEvents.length,
      },
    },
  };
}

export function isRefreshThrottled(): boolean {
  return false;
}
