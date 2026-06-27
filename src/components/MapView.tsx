"use client";

import { useEffect } from "react";
import type { ComponentProps, ComponentType } from "react";
import L from "leaflet";
import "leaflet.heat";
import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { DetailRecord, LayerType, MapLine, MapPoint } from "@/lib/types";
import { formatCasualtyValue, primaryCasualtySource } from "@/lib/casualtyFormat";

type MapViewProps = {
  center: [number, number];
  zoom: number;
  points: MapPoint[];
  lines: MapLine[];
  heat: [number, number, number][];
  activeLayers: Set<LayerType>;
  onSelect: (detail: DetailRecord) => void;
};

const LeafletMapContainer = MapContainer as ComponentType<ComponentProps<typeof MapContainer> & { center: [number, number]; zoom: number; className: string }>;
const LeafletTileLayer = TileLayer as ComponentType<ComponentProps<typeof TileLayer> & { attribution: string; url: string }>;
const LeafletCircleMarker = CircleMarker as ComponentType<
  ComponentProps<typeof CircleMarker> & {
    center: [number, number];
    radius: number;
    pathOptions: Record<string, unknown>;
    eventHandlers: { click: () => void };
  }
>;
const LeafletPolyline = Polyline as ComponentType<
  ComponentProps<typeof Polyline> & {
    positions: [number, number][];
    pathOptions: Record<string, unknown>;
    eventHandlers: { click: () => void };
  }
>;
const LeafletTooltip = Tooltip as ComponentType<ComponentProps<typeof Tooltip> & { direction: "top" | "center" }>;

function HeatLayer({ points, visible }: { points: [number, number, number][]; visible: boolean }) {
  const map = useMap();
  useEffect(() => {
    if (!visible || points.length === 0) return;
    const layer = L.heatLayer(points, { radius: 28, blur: 20, maxZoom: 8, minOpacity: 0.35 });
    layer.addTo(map);
    return () => {
      map.removeLayer(layer);
    };
  }, [map, points, visible]);
  return null;
}

function color(type: LayerType): string {
  const palette: Record<LayerType, string> = {
    battles: "#ffd166",
    troopMovements: "#8ecae6",
    civilianCasualties: "#ff9f1c",
    militaryCasualties: "#ef476f",
    financialCosts: "#cdb4db",
    weaponsMunitions: "#06d6a0",
    historicalEvents: "#f1fa8c",
    casualtyHeatmap: "#ff6b6b",
  };
  return palette[type];
}

export function MapView({ center, zoom, points, lines, heat, activeLayers, onSelect }: MapViewProps) {
  const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  const mapboxStyle = process.env.NEXT_PUBLIC_MAPBOX_STYLE_ID ?? "mapbox/dark-v11";
  const tileUrl = mapboxToken
    ? `https://api.mapbox.com/styles/v1/${mapboxStyle}/tiles/256/{z}/{x}/{y}@2x?access_token=${mapboxToken}`
    : "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";
  const attribution = mapboxToken
    ? '&copy; <a href="https://www.mapbox.com/about/maps/">Mapbox</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

  return (
    <LeafletMapContainer center={center} zoom={zoom} className="h-full w-full">
      <LeafletTileLayer attribution={attribution} url={tileUrl} />
      {points.map((point) => {
        const isMovementHead = point.id.startsWith("move-head-");
        const estimate = point.detail.casualtyEstimate;
        const casualtyStatus = estimate?.status ?? point.detail.casualtyStatus ?? "unknown";
        const confidence = estimate?.confidence ?? point.detail.confidence ?? "unknown";
        return (
          <LeafletCircleMarker
            key={point.id}
            center={point.position}
            radius={isMovementHead ? 8 : point.type === "battles" ? 7 : 5}
            pathOptions={{
              color: color(point.type),
              fillColor: color(point.type),
              fillOpacity: isMovementHead ? 1 : 0.85,
              weight: isMovementHead ? 2 : 1,
            }}
            eventHandlers={{ click: () => onSelect(point.detail) }}
          >
            <LeafletTooltip direction="top">
              <div className="text-xs">
                <p>{point.title}</p>
                <p>{point.detail.date}</p>
                <p>Military: {formatCasualtyValue(estimate?.military)}</p>
                <p>Civilian: {formatCasualtyValue(estimate?.civilian)}</p>
                <p>Total: {formatCasualtyValue(estimate?.total)}</p>
                <p>Casualty status: {casualtyStatus}</p>
                <p>Confidence: {confidence}</p>
                {point.detail.isEstimate && <p>Estimated/disputed</p>}
                <p>Source: {primaryCasualtySource(estimate)}</p>
              </div>
            </LeafletTooltip>
          </LeafletCircleMarker>
        );
      })}
      {lines.map((line) => (
        <LeafletPolyline
          key={line.id}
          positions={line.positions}
          pathOptions={{ color: color(line.type), weight: 4, opacity: 0.35 + line.progress * 0.55, dashArray: line.progress < 1 ? "6 8" : undefined }}
          eventHandlers={{ click: () => onSelect(line.detail) }}
        >
          <LeafletTooltip direction="center">{`${line.title} ${Math.round(line.progress * 100)}%`}</LeafletTooltip>
        </LeafletPolyline>
      ))}
      <HeatLayer points={heat} visible={activeLayers.has("casualtyHeatmap")} />
    </LeafletMapContainer>
  );
}
