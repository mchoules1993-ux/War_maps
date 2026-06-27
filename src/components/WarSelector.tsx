import { War } from "@/lib/types";

export function WarSelector({ wars, value, onChange }: { wars: War[]; value: string; onChange: (warId: string) => void }) {
  return (
    <div className="wm-panel p-3">
      <label className="wm-panel-title mb-2 block">Select War</label>
      <select
        className="w-full rounded-md border border-cyan-800/50 bg-[#0a1526] px-2 py-2 text-sm text-slate-100 outline-none ring-0 transition focus:border-cyan-500/70 focus:shadow-[0_0_0_1px_rgba(73,212,255,0.25)]"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {wars.map((war) => (
          <option key={war.id} value={war.id}>
            {war.name}
          </option>
        ))}
      </select>
    </div>
  );
}
