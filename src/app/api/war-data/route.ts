import { NextRequest, NextResponse } from "next/server";
import { buildWarDataBundle } from "@/lib/server/war-data-service";

export async function GET(request: NextRequest) {
  const warId = request.nextUrl.searchParams.get("warId");
  const untilDate = request.nextUrl.searchParams.get("untilDate");

  if (!warId) return NextResponse.json({ error: "warId is required" }, { status: 400 });
  if (untilDate && Number.isNaN(new Date(untilDate).getTime())) {
    return NextResponse.json({ error: "invalid untilDate" }, { status: 400 });
  }

  try {
    const bundle = await buildWarDataBundle(warId);
    const filteredBattles = untilDate ? bundle.battles.filter((b) => new Date(b.date).getTime() <= new Date(untilDate).getTime()) : bundle.battles;
    const filteredMovements = untilDate ? bundle.troopMovements.filter((m) => new Date(m.startDate).getTime() <= new Date(untilDate).getTime()) : bundle.troopMovements;
    const filteredEvents = untilDate ? bundle.historicalEvents.filter((e) => new Date(e.date).getTime() <= new Date(untilDate).getTime()) : bundle.historicalEvents;
    return NextResponse.json({
      wars: bundle.wars,
      battles: filteredBattles,
      troopMovements: filteredMovements,
      historicalEvents: filteredEvents,
      weapons: bundle.weapons,
      metadata: {
        warId: bundle.metadata.warId,
        providerMode: bundle.metadata.providerMode,
        generatedAt: bundle.metadata.generatedAt,
        snapshotVersion: bundle.metadata.snapshotVersion,
        snapshotGeneratedAt: bundle.metadata.snapshotGeneratedAt,
        cacheStatus: bundle.metadata.cacheStatus,
        qualityGateCounts: bundle.metadata.qualityGateCounts,
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed to build war data bundle" }, { status: 502 });
  }
}

export async function POST() {
  return NextResponse.json({ error: "Live refresh is disabled in the source-aware local-data PoC." }, { status: 405 });
}
