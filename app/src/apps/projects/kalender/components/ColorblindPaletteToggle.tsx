interface ColorblindPaletteToggleProps {
  aktiv: boolean;
  onToggle: () => void;
}

/**
 * Rein präsentationaler Umschalter für die farbenblind-sichere Kalender-Palette.
 */
export function ColorblindPaletteToggle({ aktiv, onToggle }: ColorblindPaletteToggleProps) {
  return (
    <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
      <input type="checkbox" checked={aktiv} onChange={onToggle} />
      <span>🎨 Farbenblind-sichere Palette</span>
    </label>
  );
}
