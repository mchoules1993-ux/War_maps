import { Battle, HistoricalEvent, LayerType, MapLine, MapPoint, ProjectionOutput, TroopMovement, War, WeaponDetail } from "@/lib/types";

type Inputs = {
  war: War;
  battles: Battle[];
  troopMovements: TroopMovement[];
  historicalEvents: HistoricalEvent[];
  weapons: WeaponDetail[];
  activeLayers: Set<LayerType>;
  untilDate?: string;
};

function movementProgress(startDate: string, endDate: string | undefined, untilDate: string | undefined): number {
  if (!untilDate || !endDate) return 1;
  const start = new Date(startDate).getTime();
  const end = new Date(endDate).getTime();
  const current = new Date(untilDate).getTime();
  if (current <= start) return 0.2;
  if (current >= end) return 1;
  return Math.max(0.2, Math.min((current - start) / (end - start), 1));
}

function partialRoute(route: [number, number][], progress: number): [number, number][] {
  if (route.length <= 2 || progress >= 1) return route;
  const visibleCount = Math.max(2, Math.ceil(route.length * progress));
  return route.slice(0, visibleCount);
}

function casualtyBest(value?: { best?: number; min?: number; max?: number }): number | undefined {
  if (!value) return undefined;
  if (typeof value.best === "number") return value.best;
  if (typeof value.min === "number" && typeof value.max === "number") return Math.round((value.min + value.max) / 2);
  return undefined;
}

function heatWeight(battle: Battle): number | undefined {
  const total = casualtyBest(battle.casualtyEstimate?.total);
  return total ?? ((battle.militaryCasualties ?? 0) + (battle.civilianCasualties ?? 0) || undefined);
}

export function projectToMap({ war, battles, troopMovements, historicalEvents, weapons, activeLayers, untilDate }: Inputs): ProjectionOutput {
  const factionById = new Map(war.factions.map((f) => [f.id, f.name]));
  const weaponById = new Map(weapons.map((w) => [w.id, w.name]));
  const points: MapPoint[] = [];
  const lines: MapLine[] = [];
  const heat: [number, number, number][] = [];

  for (const battle of battles) {
    if (battle.recordTier === "research-target") continue;
    const factions = battle.factions.map((f) => factionById.get(f) ?? f);
    const weaponNames = (battle.weaponsUsed ?? []).map((w) => weaponById.get(w) ?? w);
    const detail = {
      id: battle.id,
      type: "battle" as const,
      name: battle.name,
      date: battle.date,
      summary: battle.summary,
      factions,
      militaryCasualties: battle.militaryCasualties,
      civilianCasualties: battle.civilianCasualties,
      financialCostEstimateUsd: battle.financialCostEstimateUsd,
      weaponsUsed: weaponNames,
      historicalContext: battle.outcome,
      citations: battle.citations,
      sourceRefs: battle.sourceRefs,
      contextualSourceRefs: battle.contextualSourceRefs,
      claimVerification: battle.claimVerification,
      participantSides: battle.participantSides,
      reviewStatus: battle.reviewStatus,
      recordTier: battle.recordTier,
      casualtyStatus: battle.casualtyStatus,
      confidence: battle.confidence,
      casualtyEstimate: battle.casualtyEstimate,
      isEstimate: battle.isEstimate,
      contested: battle.contested,
      methodologyNotes: battle.methodologyNotes,
      uncertaintyNotes: battle.uncertaintyNotes,
    };
    if (activeLayers.has("battles")) {
      points.push({
        id: `battle-${battle.id}`,
        type: "battles" as const,
        date: battle.date,
        position: [battle.location.lat, battle.location.lng] as [number, number],
        title: battle.name,
        detail,
      });
    }
    if (activeLayers.has("militaryCasualties") && (battle.militaryCasualties ?? 0) > 0) {
      points.push({
        id: `mil-${battle.id}`,
        type: "militaryCasualties" as const,
        date: battle.date,
        position: [battle.location.lat, battle.location.lng] as [number, number],
        title: `${battle.name} (Military casualties)`,
        detail,
        weight: battle.militaryCasualties,
      });
    }
    if (activeLayers.has("civilianCasualties") && (battle.civilianCasualties ?? 0) > 0) {
      points.push({
        id: `civ-${battle.id}`,
        type: "civilianCasualties" as const,
        date: battle.date,
        position: [battle.location.lat, battle.location.lng] as [number, number],
        title: `${battle.name} (Civilian casualties)`,
        detail,
        weight: battle.civilianCasualties,
      });
    }
    if (activeLayers.has("financialCosts") && (battle.financialCostEstimateUsd ?? 0) > 0) {
      points.push({
        id: `fin-${battle.id}`,
        type: "financialCosts" as const,
        date: battle.date,
        position: [battle.location.lat, battle.location.lng] as [number, number],
        title: `${battle.name} (Financial cost)`,
        detail,
        weight: battle.financialCostEstimateUsd,
      });
    }
    if (activeLayers.has("casualtyHeatmap")) {
      const military = activeLayers.has("militaryCasualties") ? battle.militaryCasualties ?? 0 : 0;
      const civilian = activeLayers.has("civilianCasualties") ? battle.civilianCasualties ?? 0 : 0;
      const estimateTotal = heatWeight(battle);
      const combined = military + civilian || estimateTotal || 0;
      if (combined > 0) {
        heat.push([battle.location.lat, battle.location.lng, Math.min(combined / 200000, 1)]);
      }
    }
  }

  if (activeLayers.has("troopMovements")) {
    for (const movement of troopMovements) {
      const faction = factionById.get(movement.factionId) ?? movement.factionId;
      const fullRoute = (movement.route?.length ? movement.route : [movement.from, movement.to]).map((p) => [p.lat, p.lng] as [number, number]);
      const progress = movementProgress(movement.startDate, movement.endDate, untilDate);
      const positions = partialRoute(fullRoute, progress);
      lines.push({
        id: `move-${movement.id}`,
        type: "troopMovements" as const,
        date: movement.startDate,
        title: movement.name,
        positions,
        progress,
        detail: {
          id: movement.id,
          type: "movement" as const,
          name: movement.name,
          date: movement.startDate,
          summary: movement.summary,
          factions: [faction],
          confidence: "medium",
          citations: movement.citations,
          sourceRefs: movement.sourceRefs,
          contextualSourceRefs: movement.contextualSourceRefs,
          claimVerification: movement.claimVerification,
          participantSides: movement.participantSides,
          casualtyEstimate: movement.casualtyEstimate,
          casualtyStatus: movement.casualtyEstimate?.status === "range" ? "partial" : movement.casualtyEstimate?.status,
          isEstimate: movement.isEstimate,
          contested: movement.contested,
          methodologyNotes: movement.methodologyNotes,
          uncertaintyNotes: movement.uncertaintyNotes,
        },
      });
      points.push({
        id: `move-head-${movement.id}`,
        type: "troopMovements" as const,
        date: movement.startDate,
        title: `${movement.name} current position`,
        position: positions[positions.length - 1],
        detail: {
          id: movement.id,
          type: "movement" as const,
          name: movement.name,
          date: movement.startDate,
          summary: `${movement.summary} Progress shown: ${Math.round(progress * 100)}%.`,
          factions: [faction],
          confidence: "medium",
          citations: movement.citations,
          sourceRefs: movement.sourceRefs,
          contextualSourceRefs: movement.contextualSourceRefs,
          claimVerification: movement.claimVerification,
          participantSides: movement.participantSides,
          casualtyEstimate: movement.casualtyEstimate,
          casualtyStatus: movement.casualtyEstimate?.status === "range" ? "partial" : movement.casualtyEstimate?.status,
          isEstimate: movement.isEstimate,
          contested: movement.contested,
          methodologyNotes: movement.methodologyNotes,
          uncertaintyNotes: movement.uncertaintyNotes,
        },
      });
    }
  }

  if (activeLayers.has("historicalEvents")) {
    for (const event of historicalEvents) {
      if (!event.location) continue;
      points.push({
        id: `event-${event.id}`,
        type: "historicalEvents" as const,
        date: event.date,
        title: event.name,
        position: [event.location.lat, event.location.lng],
        detail: {
          id: event.id,
          type: "event" as const,
          name: event.name,
          date: event.date,
          summary: event.summary,
          factions: [],
          historicalContext: event.overview ?? event.type,
          citations: event.citations,
          sourceRefs: event.sourceRefs,
          contextualSourceRefs: event.contextualSourceRefs,
          claimVerification: event.claimVerification,
          participantSides: event.participantSides,
          confidence: event.confidence,
          casualtyEstimate: event.casualtyEstimate,
          casualtyStatus: event.casualtyEstimate?.status === "range" ? "partial" : event.casualtyEstimate?.status,
          isEstimate: event.isEstimate,
          contested: event.contested,
          methodologyNotes: event.methodologyNotes,
          uncertaintyNotes: event.uncertaintyNotes,
        },
      });
    }
  }

  if (activeLayers.has("weaponsMunitions")) {
    for (const battle of battles.filter((b) => (b.weaponsUsed ?? []).length > 0)) {
      const detail = {
        id: `${battle.id}-weapons`,
        type: "event" as const,
        name: `${battle.name} Weapons`,
        date: battle.date,
        summary: "Weapon and munition usage noted in this battle.",
        factions: battle.factions.map((f) => factionById.get(f) ?? f),
        weaponsUsed: (battle.weaponsUsed ?? []).map((w) => weaponById.get(w) ?? w),
        citations: battle.citations,
        sourceRefs: battle.sourceRefs,
        contextualSourceRefs: battle.contextualSourceRefs,
        claimVerification: battle.claimVerification,
        participantSides: battle.participantSides,
        confidence: battle.confidence,
        casualtyEstimate: battle.casualtyEstimate,
        casualtyStatus: battle.casualtyStatus,
        isEstimate: battle.isEstimate,
        contested: battle.contested,
        methodologyNotes: battle.methodologyNotes,
        uncertaintyNotes: battle.uncertaintyNotes,
      };
      points.push({
        id: `wpn-${battle.id}`,
        type: "weaponsMunitions" as const,
        date: battle.date,
        title: `${battle.name} Weapon Activity`,
        position: [battle.location.lat, battle.location.lng],
        detail,
      });
    }
  }

  return { points, lines, heat };
}
