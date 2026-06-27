export function TimelineSlider({
  value,
  max,
  dateLabel,
  isPlaying,
  onChange,
  onPlayPause,
  onReset,
}: {
  value: number;
  max: number;
  dateLabel: string;
  isPlaying: boolean;
  onChange: (n: number) => void;
  onPlayPause: () => void;
  onReset: () => void;
}) {
  return (
    <div className="border-t border-cyan-700/40 bg-[#060b14]/95 p-3">
      <div className="mb-2 flex items-center justify-between text-xs text-slate-300">
        <span>Timeline</span>
        <span>{dateLabel}</span>
      </div>
      <input type="range" min={0} max={Math.max(max, 0)} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-cyan-400" />
      <div className="mt-2 flex gap-2">
        <button type="button" onClick={onPlayPause} className="border border-cyan-600/60 bg-[#0e1f35] px-3 py-1 text-xs text-cyan-100">
          {isPlaying ? "Pause" : "Play"}
        </button>
        <button type="button" onClick={onReset} className="border border-slate-600/60 bg-[#131a27] px-3 py-1 text-xs text-slate-200">
          Reset
        </button>
      </div>
    </div>
  );
}
