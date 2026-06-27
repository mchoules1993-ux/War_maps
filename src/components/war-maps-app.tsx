"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { DetailPanel } from "@/components/DetailPanel";
import { LayerControls } from "@/components/LayerControls";
import { Legend } from "@/components/Legend";
import { StatsPanel } from "@/components/StatsPanel";
import { TimelineSlider } from "@/components/TimelineSlider";
import { WarSelector } from "@/components/WarSelector";
import { createWarRepository } from "@/lib/data/warRepository";
import { projectToMap } from "@/lib/mapProjection";
import { DetailRecord, LayerType, WarDataBundle } from "@/lib/types";

const MapView = dynamic(() => import("@/components/MapView").then((m) => m.MapView), { ssr: false });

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

export function WarMapsApp() {
  const [bundle, setBundle] = useState<WarDataBundle | null>(null);
  const repository = useMemo(() => createWarRepository("local", bundle ?? undefined), [bundle]);
  const wars = useMemo(() => repository.getWars(), [repository]);
  const [warId, setWarId] = useState(wars[0]?.id ?? "");
  const selectedWar = wars.find((w) => w.id === warId) ?? wars[0];
  const [activeLayers, setActiveLayers] = useState(new Set<LayerType>(defaultLayers));
  const [selectedDetail, setSelectedDetail] = useState<DetailRecord | null>(null);
  const keyDates = useMemo(() => {
    if (!selectedWar) return [];
    const battles = repository.getBattlesByWar(selectedWar.id).map((b) => b.date);
    const movements = repository.getTroopMovementsByWar(selectedWar.id).map((m) => m.startDate);
    const events = repository.getHistoricalEventsByWar(selectedWar.id).map((e) => e.date);
    return [...new Set([selectedWar.startDate, ...battles, ...movements, ...events, selectedWar.endDate])].sort(
      (a, b) => new Date(a).getTime() - new Date(b).getTime()
    );
  }, [repository, selectedWar]);
  const [timelineIndex, setTimelineIndex] = useState(Math.max(keyDates.length - 1, 0));
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const initialWarId = "vietnam-war";
    fetch(`/api/war-data?warId=${encodeURIComponent(initialWarId)}`, { method: "GET" })
      .then(async (res) => {
        const data = (await res.json()) as WarDataBundle | { error?: string };
        if (!res.ok || !("wars" in data)) throw new Error(("error" in data && data.error) || "Failed loading internal API data");
        setBundle(data);
        setWarId(initialWarId);
      })
      .catch((err: unknown) => {
        setLoadError(err instanceof Error ? err.message : "Failed loading war data");
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setTimelineIndex((prev) => {
        if (prev >= keyDates.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1300);
    return () => clearInterval(timer);
  }, [isPlaying, keyDates.length]);

  if (!selectedWar) return null;

  const untilDate = keyDates[timelineIndex] ?? selectedWar.endDate;
  const battles = repository.getBattlesByWar(selectedWar.id, untilDate);
  const troopMovements = repository.getTroopMovementsByWar(selectedWar.id, untilDate);
  const historicalEvents = repository.getHistoricalEventsByWar(selectedWar.id, untilDate);
  const weapons = repository.getWeaponsByWar(selectedWar.id);
  const stats = repository.getAggregates(selectedWar.id, untilDate);
  const projection = projectToMap({ war: selectedWar, battles, troopMovements, historicalEvents, weapons, activeLayers, untilDate });
  const contextCards = historicalEvents.slice(-4).reverse();

  function toggleLayer(layer: LayerType) {
    setActiveLayers((prev) => {
      const next = new Set(prev);
      if (next.has(layer)) next.delete(layer);
      else next.add(layer);
      return next;
    });
  }

  function handleWarChange(nextWarId: string) {
    const nextWar = wars.find((w) => w.id === nextWarId);
    if (!nextWar) return;
    const allDates = [
      nextWar.startDate,
      ...repository.getBattlesByWar(nextWar.id).map((b) => b.date),
      ...repository.getTroopMovementsByWar(nextWar.id).map((m) => m.startDate),
      ...repository.getHistoricalEventsByWar(nextWar.id).map((e) => e.date),
      nextWar.endDate,
    ];
    const nextDateCount = new Set(allDates).size;
    setWarId(nextWarId);
    setTimelineIndex(Math.max(nextDateCount - 1, 0));
    setSelectedDetail(null);
    setIsPlaying(false);
    setLoading(true);
    setLoadError(null);
    fetch(`/api/war-data?warId=${encodeURIComponent(nextWarId)}`, { method: "GET" })
      .then(async (res) => {
        const data = (await res.json()) as WarDataBundle | { error?: string };
        if (!res.ok || !("wars" in data)) throw new Error(("error" in data && data.error) || "Failed loading internal API data");
        setBundle(data);
      })
      .catch((err: unknown) => setLoadError(err instanceof Error ? err.message : "Failed loading war data"))
      .finally(() => setLoading(false));
  }

  return (
    <main className="flex h-screen w-screen text-slate-100">
      <aside className="w-[340px] min-w-[340px] space-y-3 overflow-y-auto border-r border-cyan-900/30 bg-[#060a10]/95 p-4 backdrop-blur-sm">
        <div className="wm-panel p-3">
          <p className="wm-kicker">War Maps</p>
          <h1 className="text-xl font-semibold text-cyan-100">Historical Conflict Explorer</h1>
          <p className="mt-2 text-xs text-slate-400">{selectedWar.description}</p>
        </div>
        <WarSelector wars={wars} value={selectedWar.id} onChange={handleWarChange} />
        <LayerControls activeLayers={activeLayers} onToggle={toggleLayer} />
        <StatsPanel stats={stats} />
        <Legend />
        <div className="wm-panel p-3 text-xs text-slate-300">
          <p className="wm-panel-title mb-2">Historical Context</p>
          <div className="space-y-2">
            {contextCards.map((event) => (
              <div key={event.id} className="rounded-md border border-slate-800 bg-[#0f1728] p-2">
                <p className="text-slate-100">{event.name}</p>
                <p className="text-[11px] text-slate-400">{event.date}</p>
                <p className="mt-1 text-[11px] leading-4 text-slate-300">{event.overview ?? event.summary}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="wm-panel p-3 text-xs text-slate-300">
          <p className="wm-panel-title mb-2">Data Status</p>
          <p>Mode: local curated sample</p>
          <p>Cache: {bundle?.metadata.cacheStatus ?? "none"}</p>
          <p>Snapshot: {bundle?.metadata.snapshotVersion ?? "N/A"}</p>
          {bundle?.metadata.qualityGateCounts && (
            <>
              <p>Events accepted: {bundle.metadata.qualityGateCounts.eventsAccepted}</p>
              <p>Events rejected: {bundle.metadata.qualityGateCounts.eventsRejectedOverviewTooShort}</p>
              <p>Casualties known: {bundle.metadata.qualityGateCounts.casualtiesKnown}</p>
              <p>Casualties partial: {bundle.metadata.qualityGateCounts.casualtiesPartial}</p>
              <p>Casualties unknown: {bundle.metadata.qualityGateCounts.casualtiesUnknown}</p>
            </>
          )}
        </div>
        <p className="rounded-md border border-amber-600/30 bg-amber-900/20 p-2 text-xs text-amber-200">
          War Maps is an educational historical visualization tool. Data shown in this prototype is sample data and should not be treated as authoritative.
        </p>
        {loading && <p className="text-xs text-cyan-300">Loading backend data...</p>}
        {loadError && <p className="text-xs text-rose-300">{loadError}</p>}
      </aside>

      <section className="relative flex min-w-0 flex-1 flex-col">
        <div className="absolute left-3 top-3 z-[1000] rounded-md border border-cyan-700/40 bg-black/60 px-3 py-2 text-xs text-cyan-100 backdrop-blur-sm">
          {selectedWar.startDate} to {selectedWar.endDate}
        </div>
        <div className="min-h-0 flex-1">
          <MapView
            center={selectedWar.mapCenter}
            zoom={selectedWar.mapZoom}
            points={projection.points}
            lines={projection.lines}
            heat={projection.heat}
            activeLayers={activeLayers}
            onSelect={setSelectedDetail}
          />
        </div>
        <TimelineSlider
          value={timelineIndex}
          max={keyDates.length - 1}
          dateLabel={untilDate}
          isPlaying={isPlaying}
          onChange={setTimelineIndex}
          onPlayPause={() => setIsPlaying((v) => !v)}
          onReset={() => {
            setTimelineIndex(0);
            setIsPlaying(false);
          }}
        />
      </section>

      <DetailPanel selected={selectedDetail} />
    </main>
  );
}
