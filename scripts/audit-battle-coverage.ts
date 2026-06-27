import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import battlesData from "@/data/battles.json";
import { buildWarDataBundle } from "@/lib/server/war-data-service";
import { createWarRepository } from "@/lib/data/warRepository";
import { projectToMap } from "@/lib/mapProjection";
import { LayerType, WarDataBundle } from "@/lib/types";

const root = process.cwd();
const reportPath = join(root, "reports", "battle-coverage-audit.json");
mkdirSync(join(root, "reports"), { recursive: true });

const defaultLayers: LayerType[] = [
  "battles",
  "troopMovements",
  "civilianCasualties",
  "militaryCasualties",
  "financialCosts",
  "weaponsMunitions",
  "historicalEvents",
  "casualtyHeatmap",
];

function hasUsableCoordinates(battle: { location?: { lat?: number; lng?: number } }): boolean {
  const lat = battle.location?.lat;
  const lng = battle.location?.lng;
  return typeof lat === "number" && Number.isFinite(lat) && typeof lng === "number" && Number.isFinite(lng);
}

async function main() {
  const wars = JSON.parse(readFileSync(join(root, "src/data/wars.json"), "utf-8")) as Array<{ id: string; endDate: string }>;
  const bundleByWar = new Map<string, WarDataBundle>();
  for (const war of wars) {
    bundleByWar.set(war.id, await buildWarDataBundle(war.id));
  }

  const allBattles = battlesData as Array<{ id: string; warId?: string; date?: string; location?: { lat?: number; lng?: number } }>;
  const repoByWar = new Map<string, number>();
  const apiByWar = new Map<string, number>();
  const projectedByWar = new Map<string, number>();
  const timelineHiddenByWar = new Map<string, number>();
  const tierHiddenByWar = new Map<string, number>();
  const placeholderByWar = new Map<string, number>();
  const reviewedByWar = new Map<string, number>();
  const sourceEvidenceHiddenByWar = new Map<string, number>();

  for (const war of wars) {
    const bundle = bundleByWar.get(war.id)!;
    const repo = createWarRepository("local", bundle);
    const repoBattles = repo.getBattlesByWar(war.id);
    repoByWar.set(war.id, repoBattles.length);
    apiByWar.set(war.id, bundle.battles.length);

    const projected = projectToMap({
      war: bundle.wars.find((w) => w.id === war.id)!,
      battles: bundle.battles,
      troopMovements: bundle.troopMovements,
      historicalEvents: bundle.historicalEvents,
      weapons: bundle.weapons,
      activeLayers: new Set(defaultLayers),
      untilDate: war.endDate,
    });
    projectedByWar.set(
      war.id,
      projected.points.filter((point) => point.type === "battles").length
    );

    const earliest = repoBattles.reduce((min, battle) => (battle.date < min ? battle.date : min), repoBattles[0]?.date ?? war.endDate);
    const visibleAtEarliest = repo.getBattlesByWar(war.id, earliest).length;
    timelineHiddenByWar.set(war.id, Math.max(repoBattles.length - visibleAtEarliest, 0));
    tierHiddenByWar.set(war.id, bundle.battles.filter((battle) => battle.recordTier === "research-target").length);
    placeholderByWar.set(war.id, bundle.battles.filter((battle) => battle.reviewStatus === "placeholder" || battle.reviewStatus === "unreviewed").length);
    reviewedByWar.set(war.id, bundle.battles.filter((battle) => battle.reviewStatus === "reviewed" || battle.reviewStatus === "partially-reviewed").length);
    sourceEvidenceHiddenByWar.set(
      war.id,
      bundle.battles.filter((battle) => battle.sourceRefs.length === 0 && battle.contextualSourceRefs?.length).length
    );
  }

  const report = {
    generatedAt: new Date().toISOString(),
    totals: {
      battlesInJson: allBattles.length,
      battlesMissingCoordinates: allBattles.filter((battle) => !hasUsableCoordinates(battle)).map((battle) => battle.id),
      battlesMissingDates: allBattles.filter((battle) => !battle.date).map((battle) => battle.id),
      battlesMissingWarId: allBattles.filter((battle) => !battle.warId).map((battle) => battle.id),
      vietnamBattleCount: allBattles.filter((battle) => battle.warId === "vietnam-war").length,
      ww2BattleCount: allBattles.filter((battle) => battle.warId === "ww2-europe").length,
    },
    perWar: wars.map((war) => ({
      warId: war.id,
      repositoryBattles: repoByWar.get(war.id) ?? 0,
      apiBattles: apiByWar.get(war.id) ?? 0,
      projectedBattleMarkers: projectedByWar.get(war.id) ?? 0,
      timelineHidden: timelineHiddenByWar.get(war.id) ?? 0,
      sourceEvidenceIncomplete: sourceEvidenceHiddenByWar.get(war.id) ?? 0,
      tierHidden: tierHiddenByWar.get(war.id) ?? 0,
      placeholderOrUnreviewed: placeholderByWar.get(war.id) ?? 0,
      reviewedOrPartiallyReviewed: reviewedByWar.get(war.id) ?? 0,
    })),
    diagnosis: {
      likelyCause:
        allBattles.length <= 6
          ? "Battle roster currently has only six records in src/data/battles.json (three per war). No truth gate is removing additional roster battles."
          : "Further filtering is likely occurring outside roster size.",
    },
  };

  writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);

  console.log("Battle coverage audit");
  console.log(`- total battles in JSON: ${report.totals.battlesInJson}`);
  console.log(`- vietnam battles: ${report.totals.vietnamBattleCount}`);
  console.log(`- ww2 battles: ${report.totals.ww2BattleCount}`);
  for (const entry of report.perWar) {
    console.log(`- ${entry.warId}: repo=${entry.repositoryBattles} api=${entry.apiBattles} projected=${entry.projectedBattleMarkers} timelineHidden=${entry.timelineHidden}`);
  }
  console.log(`- report: ${reportPath}`);
}

main().catch((error) => {
  console.error("battle:audit failed", error);
  process.exit(1);
});
