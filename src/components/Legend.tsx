export function Legend() {
  const items = [
    ["#ffd166", "Battles"],
    ["#8ecae6", "Troop movements"],
    ["#ff9f1c", "Civilian casualties"],
    ["#ef476f", "Military casualties"],
    ["#cdb4db", "Financial costs"],
    ["#06d6a0", "Weapons/munitions"],
    ["#f1fa8c", "Historical events"],
  ];

  return (
    <div className="wm-panel p-3 text-sm">
      <p className="wm-panel-title mb-2">Legend</p>
      <div className="space-y-1.5">
        {items.map(([color, label]) => (
          <div key={label} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full shadow-[0_0_8px_currentColor]" style={{ backgroundColor: color, color }} />
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
