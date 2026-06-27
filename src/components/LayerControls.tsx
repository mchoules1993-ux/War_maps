import { LayerType } from "@/lib/types";

const layers: { id: LayerType; label: string }[] = [
  { id: "battles", label: "Battles" },
  { id: "troopMovements", label: "Troop Movements" },
  { id: "civilianCasualties", label: "Civilian Casualties" },
  { id: "militaryCasualties", label: "Military Casualties" },
  { id: "financialCosts", label: "Financial Costs" },
  { id: "weaponsMunitions", label: "Weapons & Munitions" },
  { id: "historicalEvents", label: "Historical Events" },
  { id: "casualtyHeatmap", label: "Casualty Heatmap" },
];

export function LayerControls({ activeLayers, onToggle }: { activeLayers: Set<LayerType>; onToggle: (layer: LayerType) => void }) {
  return (
    <div className="wm-panel p-3 text-sm">
      <p className="wm-panel-title mb-2">Layers</p>
      <div className="grid gap-1.5">
        {layers.map((layer) => (
          <label key={layer.id} className="flex items-center gap-2 rounded-md px-2 py-1.5 transition hover:bg-cyan-950/30">
            <input type="checkbox" checked={activeLayers.has(layer.id)} onChange={() => onToggle(layer.id)} className="h-4 w-4 accent-cyan-400" />
            <span>{layer.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
