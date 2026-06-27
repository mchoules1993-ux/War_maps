import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type EvidenceScope = "claim-level" | "specific-claim" | "record-context" | "source-family" | "placeholder";
type ClaimType =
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

type SourceRef = {
  id: string;
  name: string;
  evidenceScope?: EvidenceScope;
  supportedClaimTypes?: ClaimType[];
};

type RecordWithSources = {
  id: string;
  name?: string;
  citations?: SourceRef[];
  sourceRefs?: SourceRef[];
  contextualSourceRefs?: SourceRef[];
};

type ParticipantRecord = Omit<RecordWithSources, "sourceRefs" | "contextualSourceRefs"> & {
  sourceRefs?: string[];
  contextualSourceRefs?: string[];
  confidence?: "low" | "medium" | "high";
  uncertaintyNotes?: string;
};

const root = process.cwd();
const failures: string[] = [];

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(join(root, path), "utf-8")) as T;
}

function normalize(source: SourceRef): SourceRef {
  const lowerName = source.name?.toLowerCase() ?? "";
  return {
    ...source,
    evidenceScope: source.evidenceScope ?? (lowerName.includes("placeholder") ? "placeholder" : "record-context"),
    supportedClaimTypes: source.supportedClaimTypes ?? [],
  };
}

function claimTypesFor(path: string, row: RecordWithSources): ClaimType[] {
  if (path.endsWith("battles.json")) return ["date", "location", "summary", "casualty", "weapon", "cost"];
  if (path.endsWith("troopMovements.json")) return ["date", "location", "movement", "summary"];
  if (path.endsWith("historicalEvents.json")) return ["date", "location", "summary", "context"];
  if (path.endsWith("weapons.json")) return ["weapon", "date", "summary"];
  if (path.endsWith("casualties.json")) return ["casualty"];
  return row.id ? ["summary"] : [];
}

function canSupportClaim(source: SourceRef, claimType: ClaimType): boolean {
  const normalized = normalize(source);
  return (
    (normalized.evidenceScope === "claim-level" || normalized.evidenceScope === "specific-claim") &&
    !normalized.name.toLowerCase().includes("placeholder") &&
    normalized.supportedClaimTypes!.includes(claimType)
  );
}

const files = ["src/data/battles.json", "src/data/troopMovements.json", "src/data/historicalEvents.json", "src/data/weapons.json", "src/data/casualties.json"];
const records = [];
const sourceRecords = readJson<SourceRef[]>("src/data/sourceRecords.json").map(normalize);
const sourceById = new Map(sourceRecords.map((source) => [source.id, source]));

for (const file of files) {
  for (const row of readJson<RecordWithSources[]>(file)) {
    const legacyRefs = (row.sourceRefs?.length ? row.sourceRefs : row.citations ?? []).map(normalize);
    const evidenceRefs = legacyRefs.filter(
      (source) => ["claim-level", "specific-claim"].includes(normalize(source).evidenceScope ?? "") && !source.name.toLowerCase().includes("placeholder")
    );
    const contextualRefs = [
      ...legacyRefs.filter((source) => !evidenceRefs.includes(source)),
      ...(row.contextualSourceRefs ?? []).map(normalize),
    ];

    const claims = claimTypesFor(file, row).map((claimType) => {
      const supporting = evidenceRefs.filter((source) => canSupportClaim(source, claimType));
      const contextual = contextualRefs.filter((source) => (source.supportedClaimTypes ?? []).includes(claimType) || source.evidenceScope !== "claim-level");
      return {
        claimType,
        status: supporting.length ? "verified" : contextual.length ? "context-only" : "unverified",
        supportingSourceRefIds: supporting.map((source) => source.id),
        contextualSourceRefIds: contextual.map((source) => source.id),
      };
    });

    for (const source of legacyRefs) {
      const normalized = normalize(source);
      if ((normalized.evidenceScope === "source-family" || normalized.evidenceScope === "placeholder") && evidenceRefs.some((evidence) => evidence.id === source.id)) {
        failures.push(`${file}:${row.id} uses ${source.id} as claim evidence despite scope ${normalized.evidenceScope}`);
      }
    }

    records.push({
      file,
      id: row.id,
      name: row.name,
      evidenceSourceRefs: evidenceRefs.map((source) => source.id),
      contextualSourceRefs: contextualRefs.map((source) => source.id),
      claims,
    });
  }
}

for (const row of readJson<ParticipantRecord[]>("src/data/battleParticipants.json")) {
  const refs = (row.sourceRefs ?? []).map((id) => sourceById.get(id)).filter((source): source is SourceRef => Boolean(source)).map(normalize);
  const contextualRefs = (row.contextualSourceRefs ?? []).map((id) => sourceById.get(id)).filter((source): source is SourceRef => Boolean(source)).map(normalize);

  for (const id of row.sourceRefs ?? []) if (!sourceById.has(id)) failures.push(`src/data/battleParticipants.json:${row.id} unresolved sourceRef ${id}`);
  for (const id of row.contextualSourceRefs ?? []) if (!sourceById.has(id)) failures.push(`src/data/battleParticipants.json:${row.id} unresolved contextualSourceRef ${id}`);
  if (row.confidence === "low" && !row.uncertaintyNotes) failures.push(`src/data/battleParticipants.json:${row.id} low-confidence claim missing uncertaintyNotes`);

  const evidenceRefs = refs.filter((source) => ["claim-level", "specific-claim"].includes(source.evidenceScope ?? "") && !source.name.toLowerCase().includes("placeholder"));
  const contextRefs = [...refs.filter((source) => !evidenceRefs.includes(source)), ...contextualRefs];
  const claims = (["casualty", "participant"] as ClaimType[]).map((claimType) => {
    const supporting = evidenceRefs.filter((source) => canSupportClaim(source, claimType));
    const contextual = contextRefs.filter((source) => (source.supportedClaimTypes ?? []).includes(claimType) || source.evidenceScope !== "claim-level");
    return {
      claimType,
      status: supporting.length ? "verified" : contextual.length ? "context-only" : "unverified",
      supportingSourceRefIds: supporting.map((source) => source.id),
      contextualSourceRefIds: contextual.map((source) => source.id),
    };
  });

  records.push({
    file: "src/data/battleParticipants.json",
    id: row.id,
    name: row.name,
    evidenceSourceRefs: evidenceRefs.map((source) => source.id),
    contextualSourceRefs: contextRefs.map((source) => source.id),
    claims,
  });
}

for (const source of sourceRecords) {
  const normalized = normalize(source);
  if (!normalized.evidenceScope) failures.push(`src/data/sourceRecords.json:${source.id} missing evidenceScope`);
  if (!Array.isArray(normalized.supportedClaimTypes)) failures.push(`src/data/sourceRecords.json:${source.id} missing supportedClaimTypes`);
  if ((normalized.evidenceScope === "source-family" || normalized.evidenceScope === "placeholder") && normalized.supportedClaimTypes?.some((claim) => claim !== "context")) {
    failures.push(`src/data/sourceRecords.json:${source.id} has broad scope but claim-specific supportedClaimTypes`);
  }
}

const report = {
  generatedAt: new Date().toISOString(),
  summary: {
    recordsAudited: records.length,
    verifiedClaims: records.flatMap((record) => record.claims).filter((claim) => claim.status === "verified").length,
    contextOnlyClaims: records.flatMap((record) => record.claims).filter((claim) => claim.status === "context-only").length,
    unverifiedClaims: records.flatMap((record) => record.claims).filter((claim) => claim.status === "unverified").length,
    failures: failures.length,
  },
  records,
  failures,
};

mkdirSync(join(root, "reports"), { recursive: true });
writeFileSync(join(root, "reports/truth-scope-audit.json"), `${JSON.stringify(report, null, 2)}\n`);

if (failures.length) {
  console.error("Truth-scope validation failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("Truth-scope validation passed.");
