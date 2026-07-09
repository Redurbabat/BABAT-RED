interface DurationFilterSliderProps {
  minuten: number; // aktueller Schwellwert, 0 = kein Filter
  onChange: (minuten: number) => void;
  max?: number; // Slider-Maximum, Standard 240 (4 Stunden)
}

export function DurationFilterSlider({ minuten, onChange, max = 240 }: DurationFilterSliderProps) {
  const anzeige =
    minuten === 0
      ? "Aus"
      : minuten < 60
        ? `${minuten}min`
        : minuten % 60 === 0
          ? `${Math.floor(minuten / 60)}h`
          : `${Math.floor(minuten / 60)}h ${minuten % 60}min`;

  return (
    <div className="duration-filter-slider" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
      <label>⏱️ Mindestdauer:</label>
      <input
        type="range"
        min={0}
        max={max}
        step={15}
        value={minuten}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <span>{anzeige}</span>
    </div>
  );
}
