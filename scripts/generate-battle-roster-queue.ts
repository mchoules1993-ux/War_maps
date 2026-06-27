import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const seedsDir = join(root, "data", "research", "battle-seeds");
const packetsDir = join(root, "src", "data", "research", "evidencePackets");
const reportPath = join(root, "reports", "battle-roster-queue.json");

type BattleSeed = {
  seedId: string;
  warId?: string;
  name?: string;
  candidateRecordId?: string;
  status?: string;
  sourceRefs?: string[];
  contextualSourceRefs?: string[];
  notes?: string;
  date?: string;
  dateRange?: { start?: string; end?: string };
  locationName?: string;
  coordinates?: { lat?: number; lng?: number };
  reviewStatus?: string;
};

mkdirSync(join(root, "reports"), { recursive: true });
mkdirSync(seedsDir, { recursive: true });

const wars = JSON.parse(readFileSync(join(root, "src/data/wars.json"), "utf-8")) as Array<{ id: string }>;
const battles = JSON.parse(readFileSync(join(root, "src/data/battles.json"), "utf-8")) as Array<{ id: string; warId: string; sourceRefs?: unknown[]; reviewStatus?: string }>;
const seeds = readdirSync(seedsDir)
  .filter((file) => file.endsWith(".json"))
  .map((file) => JSON.parse(readFileSync(join(seedsDir, file), "utf-8")) as BattleSeed);
const packets = readdirSync(packetsDir)
  .filter((file) => file.endsWith(".json"))
  .map((file) => JSON.parse(readFileSync(join(packetsDir, file), "utf-8")) as { targetType?: string; targetId?: string });

function hasCoordinates(seed: BattleSeed): boolean {
  return typeof seed.coordinates?.lat === "number" && typeof seed.coordinates?.lng === "number";
}

const warCounts = wars.map((war) => ({ warId: war.id, battleCount: battles.filter((battle) => battle.warId === war.id).length }));
const warsWithFewBattles = warCounts.filter((entry) => entry.battleCount < 5);

const seedChecks = seeds.map((seed) => ({
  seedId: seed.seedId,
  warId: seed.warId ?? "",
  name: seed.name ?? "",
  candidateRecordId: seed.candidateRecordId ?? "",
  missingDate: !seed.date && !seed.dateRange?.start,
  missingCoordinates: !hasCoordinates(seed),
  missingSourceRefs: !(seed.sourceRefs?.length),
  readyForPromotion:
    Boolean(seed.warId && seed.name && seed.candidateRecordId) &&
    Boolean(seed.date || seed.dateRange?.start) &&
    hasCoordinates(seed) &&
    Boolean(seed.sourceRefs?.length || seed.status === "curated-sample") &&
    seed.reviewStatus !== "draft",
}));

const seedNotMapVisible = seedChecks.filter((seed) => !battles.some((battle) => battle.id === seed.candidateRecordId));
const mapBattlesMissingEvidencePackets = battles
  .filter((battle) => battle.reviewStatus !== "reviewed")
  .filter((battle) => !packets.some((packet) => packet.targetType === "battle" && packet.targetId === battle.id))
  .map((battle) => battle.id);

const report = {
  generatedAt: new Date().toISOString(),
  warsWithTooFewBattles: warsWithFewBattles,
  researchTargetsNotMapVisible: seedNotMapVisible,
  seedsMissingDate: seedChecks.filter((seed) => seed.missingDate).map((seed) => seed.seedId),
  seedsMissingCoordinates: seedChecks.filter((seed) => seed.missingCoordinates).map((seed) => seed.seedId),
  seedsMissingSourceRefs: seedChecks.filter((seed) => seed.missingSourceRefs).map((seed) => seed.seedId),
  seedsReadyForPromotion: seedChecks.filter((seed) => seed.readyForPromotion).map((seed) => seed.seedId),
  existingMapBattlesMissingEvidencePackets: mapBattlesMissingEvidencePackets,
};

writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
console.log(`Battle roster queue generated: ${reportPath}`);
