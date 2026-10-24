import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { getLook, setLook, useRedLook } from "../../../../settings/redLook";
import { ableiten, istMix, setzeMix, setzePalette, wendeDomaenenMix, wendePaletteAn } from "../../palette/PaletteService";
import type { TabId } from "../../../../app/redOsSpaces";
import "./RedionAppearanceControls.css";

/** A compact, persistent colour control that uses BABAT RED's existing
 * RedLook + RED Palette stores rather than introducing another theme store.
 * For the complete set of swatches, the existing Palette page remains the
 * single source of truth. */
const COLORS = [
  { name: "Rot", hex: "#e0404d" },
  { name: "Blau", hex: "#477eeb" },
  { name: "Türkis", hex: "#20b5a6" },
  { name: "Violett", hex: "#9064e8" },
  { name: "Grün", hex: "#35a874" },
  { name: "Gold", hex: "#c39a47" },
] as const;

export function RedionAppearanceControls({ onNavigate }: { onNavigate?: (tab: TabId) => void }) {
  const [, update] = useDB();
  const look = useRedLook();
  const [mixed, setMixed] = useState(() => istMix());
  const [custom, setCustom] = useState(() => getLook().akzent ?? "#9064e8");

  const choose = (hex: string) => {
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
    // One global palette: turn off domain-specific overrides before applying.
    setzeMix(false);
    setMixed(false);
    setLook({ akzent: hex });
    const palette = ableiten(hex);
    update(setzePalette(palette));
    wendePaletteAn(palette);
    setCustom(hex);
  };

  const setMixedMode = (next: boolean) => {
    setzeMix(next);
    setMixed(next);
    if (next) wendeDomaenenMix("settings");
    else {
      const accent = look.akzent;
      setLook({ akzent: accent });
      wendePaletteAn(accent ? ableiten(accent) : null);
    }
  };

  return (
    <div className="redion-appearance" data-e2e="redion-appearance">
      <p>Die Akzentfarbe gilt für Dock, Navigation und Oberflächen – im Web und in der iPhone-App. Du kannst jederzeit wechseln.</p>
      <div className="redion-appearance-swatches" role="group" aria-label="Akzentfarbe">
        {COLORS.map(({ name, hex }) => (
          <button key={name} type="button" title={name}
            aria-label={"Akzentfarbe " + name} aria-pressed={!mixed && look.akzent === hex}
            className={!mixed && look.akzent === hex ? "is-selected" : ""}
            onClick={() => choose(hex)} style={{ background: hex, color: ["Gold", "Grün", "Türkis"].includes(name) ? "#141414" : "#ffffff" }}>
            {!mixed && look.akzent === hex ? "✓" : ""}
          </button>
        ))}
        <label className="redion-appearance-custom">
          <span>Eigene Farbe</span>
          <input type="color" aria-label="Eigene Akzentfarbe" value={custom}
            onChange={(event) => choose(event.currentTarget.value)} />
        </label>
      </div>
      <div className="redion-appearance-nav">
        <div className="redion-appearance-nav-head">
          <strong>Desktop-Navigation</strong>
          <small>Die iPhone-App verwendet immer das kompakte Redion-Dock.</small>
        </div>
        <div className="redion-appearance-nav-options" role="group" aria-label="Desktop-Navigation auswählen">
          {([
            { id: "sidebar", label: "Seitenleiste" },
            { id: "dock", label: "Schwebendes Dock" },
            { id: "grid", label: "App-Grid" },
          ] as const).map((option) => (
            <button key={option.id} type="button" aria-pressed={look.nav === option.id}
              className={look.nav === option.id ? "is-selected" : ""}
              onClick={() => setLook({ nav: option.id })}>
              {option.label}
            </button>
          ))}
        </div>
      </div>
      <label className="redion-appearance-mix">
        <span>
          <strong>Eigene Farben je Bereich</strong>
          <small>Gesundheit, Lernen, Wissen und weitere Bereiche individuell gestalten.</small>
        </span>
        <input type="checkbox" checked={mixed} onChange={(event) => setMixedMode(event.currentTarget.checked)} />
      </label>
      {onNavigate && (
        <button type="button" className="redion-appearance-more" onClick={() => onNavigate("palette")}>
          Alle Farbwelten und Bereichsfarben bearbeiten
        </button>
      )}
    </div>
  );
}
