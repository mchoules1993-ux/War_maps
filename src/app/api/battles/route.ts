import { NextRequest, NextResponse } from "next/server";
import { buildWarDataBundle } from "@/lib/server/war-data-service";

export async function GET(request: NextRequest) {
  const warId = request.nextUrl.searchParams.get("warId");
  const limitRaw = request.nextUrl.searchParams.get("limit") ?? "80";
  const limit = Math.min(Math.max(Number(limitRaw), 1), 200);

  if (!warId) {
    return NextResponse.json({ error: "warId is required" }, { status: 400 });
  }

  try {
    const bundle = await buildWarDataBundle(warId);
    return NextResponse.json({ events: bundle.battles.slice(0, Number.isFinite(limit) ? limit : 80), source: "local-curated-sample" });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unknown fetch error",
      },
      { status: 502 }
    );
  }
}
