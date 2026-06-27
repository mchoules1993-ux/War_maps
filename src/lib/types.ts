export type ConfidenceLevel = "low" | "medium" | "high";
export type SourceType =
  | "official-archive"
  | "government"
  | "government-dataset"
  | "academic-dataset"
  | "museum-archive"
  | "scholarly-book"
  | "encyclopedia"
  | "curated-sample";
export type EvidenceScope = "claim-level" | "specific-claim" | "record-context" | "source-family" | "placeholder";
export type SupportedClaimType =
  | "date"
  | "location"
  | "casualty"
  | "movement"
  | "weapon"
  | "summary"
  | "event-summary"
  | "context"
  | "cost"
  | "participant"
  | "classification"
  | "commander"
  | "leader"
  | "unit"
  | "loss-killed"
  | "loss-wounded"
  | "loss-missing"
  | "loss-captured"
  | "loss-total-military"
  | "loss-civilian"
  | "loss-equipment";
export type ResearchClaimStatus = "unknown" | "not-reviewed" | "not-applicable" | "known" | "estimated" | "range" | "contested";

export type LayerType =
  | "battles"
  | "troopMovements"
  | "civilianCasualties"
  | "militaryCasualties"
  | "financialCosts"
  | "weaponsMunitions"
  | "historicalEvents"
  | "casualtyHeatmap";

export type SourceCitation = {
  id: string;
  name: string;
  url: string;
  type: SourceType;
  confidence: ConfidenceLevel;
  isEstimate: boolean;
  evidenceScope?: EvidenceScope;
  supportedClaimTypes?: SupportedClaimType[];
  contested?: boolean;
  methodologyNotes?: string;
  dateAccessed?: string;
  uncertaintyNotes?: string;
};

export type Faction = {
  id: string;
  name: string;
  color: string;
};

export type War = {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  description: string;
  mapCenter: [number, number];
  mapZoom: number;
  factions: Faction[];
};

export type CasualtySource = {
  name: string;
  url: string;
  type: SourceType;
  confidence: ConfidenceLevel;
  isEstimate: boolean;
  evidenceScope?: EvidenceScope;
  supportedClaimTypes?: SupportedClaimType[];
  contested?: boolean;
  methodologyNotes?: string;
  dateAccessed?: string;
  note?: string;
};

export type CasualtyValue = {
  min?: number;
  max?: number;
  best?: number;
  status: "known" | "range" | "partial" | "unknown";
};

export type CasualtyEstimate = {
  id: string;
  targetType: "battle" | "event" | "movement";
  targetId: string;
  scope: "battle-level" | "campaign-level" | "country-year" | "war-total" | "not-casualty-event" | "unknown";
  military: CasualtyValue;
  civilian: CasualtyValue;
  total: CasualtyValue;
  status: "known" | "range" | "partial" | "unknown";
  confidence: ConfidenceLevel;
  sources: CasualtySource[];
  sourceRefs: SourceCitation[];
  contextualSourceRefs?: SourceCitation[];
  citations: SourceCitation[];
  notes: string;
};

export type LossEstimate = {
  value?: number;
  min?: number;
  max?: number;
  label?: string;
  status: ResearchClaimStatus;
  notes?: string;
};

export type LossBreakdown = {
  killed?: LossEstimate;
  wounded?: LossEstimate;
  missing?: LossEstimate;
  captured?: LossEstimate;
  totalMilitaryCasualties?: LossEstimate;
  civilianCasualties?: LossEstimate;
  aircraftLost?: LossEstimate;
  tanksLost?: LossEstimate;
  shipsLost?: LossEstimate;
  otherEquipmentLosses?: LossEstimate[];
};

export type LeaderRef = {
  name: string;
  role: string;
  countryOrFaction?: string;
  startDate?: string;
  endDate?: string;
};

export type CommanderRole = {
  name: string;
  role: "head-of-state" | "political-leader" | "theatre-commander" | "field-commander" | "unit-commander" | "unknown";
  rank?: string;
  countryOrFaction?: string;
  notes?: string;
};

export type UnitRef = {
  name: string;
  countryOrFaction?: string;
  notes?: string;
};

export type ParticipantSide = {
  id: string;
  warId: string;
  recordType: "battle" | "historicalEvent" | "troopMovement";
  recordId: string;
  sideName: string;
  sideShortName?: string;
  allianceGroup?: string;
  politicalLeaders?: LeaderRef[];
  commanders?: CommanderRole[];
  units?: UnitRef[];
  losses: LossBreakdown;
  sourceRefs: SourceCitation[];
  contextualSourceRefs?: SourceCitation[];
  citations: SourceCitation[];
  claimVerification: ClaimVerification[];
  confidence: ConfidenceLevel;
  isEstimate: boolean;
  isContested: boolean;
  uncertaintyNotes?: string;
};

export type EvidencePacketProposedValue = {
  lossEstimate?: LossEstimate;
  leader?: LeaderRef;
  commander?: CommanderRole;
  unit?: UnitRef;
  note?: string;
};

export type EvidencePacket = {
  id: string;
  targetType: "battle" | "historicalEvent" | "troopMovement";
  targetId: string;
  participantSideId?: string;
  claimType: SupportedClaimType;
  status: "draft" | "reviewed" | "rejected";
  claimStatus: ResearchClaimStatus;
  confidence: ConfidenceLevel;
  proposedValue?: EvidencePacketProposedValue;
  sourceRefs: string[];
  contextualSourceRefs?: string[];
  reviewedBy?: string;
  reviewedAt?: string;
  methodologyNotes?: string;
  uncertaintyNotes?: string;
};

export type SourceAware = {
  sourceRefs: SourceCitation[];
  contextualSourceRefs?: SourceCitation[];
  citations: SourceCitation[];
  claimVerification?: ClaimVerification[];
  confidence?: ConfidenceLevel;
  isEstimate?: boolean;
  contested?: boolean;
  methodologyNotes?: string;
  uncertaintyNotes?: string;
};

export type ClaimVerification = {
  claimType: SupportedClaimType;
  status: "verified" | "context-only" | "unverified";
  supportingSourceRefIds: string[];
  contextualSourceRefIds: string[];
  notes: string;
};

export type Battle = SourceAware & {
  id: string;
  warId: string;
  name: string;
  date: string;
  location: { lat: number; lng: number };
  factions: string[];
  summary: string;
  militaryCasualties?: number;
  civilianCasualties?: number;
  financialCostEstimateUsd?: number;
  weaponsUsed?: string[];
  outcome?: string;
  recordTier?: "map-roster" | "claim-reviewed" | "research-target";
  reviewStatus?: "unreviewed" | "partially-reviewed" | "reviewed" | "placeholder";
  casualtyStatus?: "known" | "partial" | "unknown";
  casualtyEstimate?: CasualtyEstimate;
  participantSides?: ParticipantSide[];
};

export type TroopMovement = SourceAware & {
  id: string;
  warId: string;
  name: string;
  startDate: string;
  endDate?: string;
  factionId: string;
  from: { lat: number; lng: number };
  to: { lat: number; lng: number };
  route?: Array<{ lat: number; lng: number }>;
  summary: string;
  casualtyEstimate?: CasualtyEstimate;
  participantSides?: ParticipantSide[];
};

export type HistoricalEvent = SourceAware & {
  id: string;
  warId: string;
  name: string;
  date: string;
  location?: { lat: number; lng: number };
  type: "political" | "diplomatic" | "social" | "economic" | "military";
  summary: string;
  overview?: string;
  overviewWordCount?: number;
  casualtyEstimate?: CasualtyEstimate;
  participantSides?: ParticipantSide[];
};

export type WeaponDetail = SourceAware & {
  id: string;
  warId: string;
  name: string;
  category: string;
  factionsUsedBy: string[];
  description: string;
  firstUsedDate?: string;
};

export type MapItemType = "battle" | "movement" | "event";

export type DetailRecord = {
  id: string;
  type: MapItemType;
  name: string;
  date: string;
  summary: string;
  factions: string[];
  militaryCasualties?: number;
  civilianCasualties?: number;
  financialCostEstimateUsd?: number;
  weaponsUsed?: string[];
  historicalContext?: string;
  citations?: SourceCitation[];
  sourceRefs?: SourceCitation[];
  contextualSourceRefs?: SourceCitation[];
  claimVerification?: ClaimVerification[];
  participantSides?: ParticipantSide[];
  recordTier?: "map-roster" | "claim-reviewed" | "research-target";
  reviewStatus?: "unreviewed" | "partially-reviewed" | "reviewed" | "placeholder";
  casualtyStatus?: "known" | "partial" | "unknown";
  confidence?: ConfidenceLevel;
  casualtyEstimate?: CasualtyEstimate;
  isEstimate?: boolean;
  contested?: boolean;
  methodologyNotes?: string;
  uncertaintyNotes?: string;
};

export type MapPoint = {
  id: string;
  type: LayerType;
  date: string;
  position: [number, number];
  title: string;
  detail: DetailRecord;
  weight?: number;
};

export type MapLine = {
  id: string;
  type: LayerType;
  date: string;
  positions: [number, number][];
  title: string;
  detail: DetailRecord;
  progress: number;
};

export type ProjectionOutput = {
  points: MapPoint[];
  lines: MapLine[];
  heat: [number, number, number][];
};

export type WarStats = {
  totalDisplayedBattles: number;
  civilianCasualtiesSoFar: number;
  militaryCasualtiesSoFar: number;
  financialCostSoFarUsd: number;
  majorEventsShown: number;
  topWeaponCategory: string;
};

export type WarDataBundle = {
  wars: War[];
  battles: Battle[];
  troopMovements: TroopMovement[];
  historicalEvents: HistoricalEvent[];
  weapons: WeaponDetail[];
  participantSides?: ParticipantSide[];
  metadata: {
    warId: string;
    providerMode: "local";
    generatedAt: string;
    snapshotVersion?: string;
    snapshotGeneratedAt?: string;
    cacheStatus?: "none" | "hit" | "written";
    qualityGateCounts?: {
      eventsAccepted: number;
      eventsRejectedOverviewTooShort: number;
      casualtiesKnown: number;
      casualtiesPartial: number;
      casualtiesUnknown: number;
      casualtyEstimatesAttached?: number;
    };
  };
};
