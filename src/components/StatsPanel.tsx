import { WarStats } from "@/lib/types";

function compactUsd(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 }).format(value);
}

export function StatsPanel({ stats }: { stats: WarStats }) {
  return (
    <div className="wm-panel p-3 text-sm">
      <p className="wm-panel-title mb-2">Stats (Estimated)</p>
      <div className="space-y-1.5 text-slate-300">
        <p>Battles shown: {stats.totalDisplayedBattles}</p>
        <p>Civilian casualties: {stats.civilianCasualtiesSoFar.toLocaleString()}</p>
        <p>Military casualties: {stats.militaryCasualtiesSoFar.toLocaleString()}</p>
        <p>Financial cost: {compactUsd(stats.financialCostSoFarUsd)}</p>
        <p>Major events shown: {stats.majorEventsShown}</p>
        <p>Top weapon category: {stats.topWeaponCategory}</p>
      </div>
    </div>
  );
}
