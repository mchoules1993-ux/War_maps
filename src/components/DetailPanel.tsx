import { DetailRecord } from "@/lib/types";
import { formatCasualtyValue } from "@/lib/casualtyFormat";

function usd(value?: number): string | null {
  if (!value) return null;
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 }).format(value);
}

function lossValue(loss?: { value?: number; min?: number; max?: number; label?: string; status: string; notes?: string }): string {
  if (!loss) return "not-reviewed";
  if (loss.label) return `${loss.label} (${loss.status})`;
  if (typeof loss.value === "number") return `${loss.value.toLocaleString()} (${loss.status})`;
  if (typeof loss.min === "number" && typeof loss.max === "number") return `${loss.min.toLocaleString()}-${loss.max.toLocaleString()} (${loss.status})`;
  return loss.status;
}

function badge(text: string, tone: "ok" | "warn" | "muted" = "muted") {
  const toneClass = tone === "ok" ? "border-emerald-700 text-emerald-200" : tone === "warn" ? "border-amber-700 text-amber-200" : "border-slate-700 text-slate-300";
  return <span className={`mr-1 inline-block border px-1 py-0.5 text-[10px] uppercase tracking-wide ${toneClass}`}>{text}</span>;
}

export function DetailPanel({ selected }: { selected: DetailRecord | null }) {
  const sourceRefs = selected?.sourceRefs ?? [];
  const contextualSourceRefs = selected?.contextualSourceRefs ?? [];

  return (
    <aside className="hidden w-[320px] border-l border-cyan-900/40 bg-[#060a10] p-4 lg:block">
      <div className="border border-slate-700/70 bg-[#0b1220] p-3 text-sm">
        <p className="mb-2 text-cyan-200">Detail</p>
        {!selected ? (
          <p className="text-slate-400">Click a marker or movement line to inspect historical details.</p>
        ) : (
          <div className="space-y-2 text-slate-300">
            <p className="text-base font-semibold text-slate-100">{selected.name}</p>
            <p className="text-xs text-slate-400">{selected.date}</p>
            <p>{selected.summary}</p>
            <p>Type: {selected.type}</p>
            {selected.recordTier && <p>Record tier: {selected.recordTier}</p>}
            {selected.reviewStatus && <p>Review status: {selected.reviewStatus}</p>}
            {selected.recordTier === "map-roster" && selected.reviewStatus !== "reviewed" && (
              <p className="text-amber-200">Warning: This battle is map-visible but not fully claim-reviewed.</p>
            )}
            <p>Factions: {selected.factions.length ? selected.factions.join(", ") : "N/A"}</p>
            <p>Military casualties: {formatCasualtyValue(selected.casualtyEstimate?.military)}</p>
            <p>Civilian casualties: {formatCasualtyValue(selected.casualtyEstimate?.civilian)}</p>
            <p>Total casualties: {formatCasualtyValue(selected.casualtyEstimate?.total)}</p>
            <p>Casualty status: {selected.casualtyEstimate?.status ?? selected.casualtyStatus ?? "unknown"}</p>
            <p>Casualty scope: {selected.casualtyEstimate?.scope ?? "unknown"}</p>
            <p>Financial cost: {usd(selected.financialCostEstimateUsd) ?? "N/A"}</p>
            <p>Weapons: {selected.weaponsUsed?.length ? selected.weaponsUsed.join(", ") : "N/A"}</p>
            <p>Historical context: {selected.historicalContext ?? "N/A"}</p>
            <p>Map location: selected marker or movement geometry</p>
            <p>Confidence: {selected.casualtyEstimate?.confidence ?? selected.confidence ?? "Unknown"}</p>
            {(selected.isEstimate || selected.contested) && (
              <p className="text-amber-200">{selected.contested ? "Contested" : "Estimated"} data</p>
            )}
            {selected.methodologyNotes && <p>Methodology: {selected.methodologyNotes}</p>}
            {selected.uncertaintyNotes && <p>Uncertainty: {selected.uncertaintyNotes}</p>}
            {selected.claimVerification?.length ? (
              <div className="border-t border-slate-700 pt-2 text-xs text-slate-400">
                <p className="text-cyan-200">Claim verification</p>
                {selected.claimVerification.map((claim) => (
                  <p key={claim.claimType}>
                    {claim.claimType}: {claim.status}
                  </p>
                ))}
              </div>
            ) : null}
            {selected.participantSides?.length ? (
              <div className="border-t border-slate-700 pt-2 text-xs text-slate-400">
                <p className="text-cyan-200">Losses by side</p>
                <div className="space-y-2">
                  {selected.participantSides.map((side) => (
                    <div key={side.id} className="border border-slate-800 p-2">
                      <p className="text-slate-200">
                        {side.sideName}
                      </p>
                      <p>
                        {badge(side.sourceRefs.length ? "reviewed evidence" : "placeholder", side.sourceRefs.length ? "ok" : "warn")}
                        {badge(side.confidence)}
                        {side.isEstimate ? badge("estimated", "warn") : null}
                        {side.isContested ? badge("contested", "warn") : null}
                      </p>
                      <p>Military: {lossValue(side.losses.totalMilitaryCasualties)}</p>
                      <p>Civilian: {lossValue(side.losses.civilianCasualties)}</p>
                      <p>Killed: {lossValue(side.losses.killed)}</p>
                      <p>Wounded: {lossValue(side.losses.wounded)}</p>
                      <p>Missing: {lossValue(side.losses.missing)}</p>
                      <p>Captured: {lossValue(side.losses.captured)}</p>
                      <p>Aircraft: {lossValue(side.losses.aircraftLost)}</p>
                      <p>Tanks: {lossValue(side.losses.tanksLost)}</p>
                      {side.uncertaintyNotes && <p className="text-amber-200">Warning: {side.uncertaintyNotes}</p>}
                      {!side.sourceRefs.length && <p className="text-amber-200">No reviewed claim-level evidence has been promoted for this side.</p>}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
            {selected.participantSides?.length ? (
              <div className="border-t border-slate-700 pt-2 text-xs text-slate-400">
                <p className="text-cyan-200">Leaders and commanders</p>
                <div className="space-y-2">
                  {selected.participantSides.map((side) => (
                    <div key={`${side.id}-leaders`}>
                      <p className="text-slate-200">{side.sideShortName ?? side.sideName}</p>
                      {side.politicalLeaders?.map((leader) => (
                        <p key={`${side.id}-${leader.name}-${leader.role}`}>
                          {leader.name}: {leader.role}
                        </p>
                      ))}
                      {side.commanders?.map((commander) => (
                        <p key={`${side.id}-${commander.name}-${commander.role}`}>
                          {commander.name}: {commander.rank ? `${commander.rank}, ` : ""}
                          {commander.role}
                        </p>
                      ))}
                      {side.claimVerification.map((claim) => (
                        <p key={`${side.id}-${claim.claimType}`} className={claim.status === "verified" ? "text-emerald-200" : "text-amber-200"}>
                          {claim.claimType} evidence: {claim.status}
                        </p>
                      ))}
                      {!side.commanders?.length && <p>Commanders: not reviewed</p>}
                      {!side.politicalLeaders?.length && <p>Leaders: not reviewed</p>}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
            {selected.casualtyEstimate && (
              <div className="border-t border-slate-700 pt-2 text-xs text-slate-400">
                <p>Casualty notes: {selected.casualtyEstimate.notes}</p>
                <p>Casualty sources: {selected.casualtyEstimate.sources.map((source) => source.name).join(", ")}</p>
              </div>
            )}
            <div className="border-t border-slate-700 pt-2 text-xs text-slate-400">
              <p className="text-cyan-200">Evidence sources</p>
              {sourceRefs.length ? (
                sourceRefs.map((source) => (
                  <p key={source.id}>
                    {source.name} ({source.type}, {source.confidence}){source.isEstimate ? " - estimate" : ""}
                    {source.contested ? " - contested" : ""}
                    {source.dateAccessed ? ` - accessed ${source.dateAccessed}` : ""}
                  </p>
                ))
              ) : (
                <p>No claim-level evidence source attached.</p>
              )}
            </div>
            <div className="border-t border-slate-700 pt-2 text-xs text-slate-400">
              <p className="text-cyan-200">Contextual sources</p>
              {contextualSourceRefs.length ? (
                contextualSourceRefs.map((source) => (
                  <p key={source.id}>
                    {source.name} ({source.evidenceScope ?? "context"}, {source.confidence}){source.isEstimate ? " - estimate" : ""}
                    {source.contested ? " - contested" : ""}
                    {source.dateAccessed ? ` - accessed ${source.dateAccessed}` : ""}
                  </p>
                ))
              ) : (
                <p>No contextual source attached.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
