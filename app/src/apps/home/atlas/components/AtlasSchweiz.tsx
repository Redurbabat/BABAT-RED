import { useMemo, useState } from "react";
import { RedPanel } from "../../../../components/red-os/RedOsUi";
import { alleKantone, schweizGesamt } from "../services/AtlasService";

/* ============================================================
 * RED Atlas — Schweiz (Phase „Switzerland", Stufe 1).
 * Alle 26 Kantone als ruhige Fakten-Karten (Einwohner, Fläche,
 * Hauptort, Sprachen) mit Suche. Statische, echte Kennzahlen aus
 * atlasSwissData; die Geometrie dazu zeichnet bereits die Karte
 * (data/geo/kantone.json). Kein API-Bedarf.
 * ============================================================ */
export function AtlasSchweiz({ onKarte }: { onKarte: () => void }) {
  const [suche, setSuche] = useState("");
  const kantone = useMemo(() => alleKantone(suche), [suche]);
  const gesamt = schweizGesamt();
  const fmt = (n: number) => n.toLocaleString("de-CH");

  return (
    <div className="atlas-stack">
      <RedPanel eyebrow="Switzerland" title="Die Schweiz in Zahlen">
        <div className="atlas-stationen-raster" style={{ marginBottom: 12 }}>
          <div className="atlas-station-karte" style={{ cursor: "default" }}>
            <strong>🇨🇭 {gesamt.kantone} Kantone</strong>
            <small className="red-muted">4 Landessprachen</small>
          </div>
          <div className="atlas-station-karte" style={{ cursor: "default" }}>
            <strong>👥 {fmt(Math.round(gesamt.einwohner / 100000) / 10)} Mio.</strong>
            <small className="red-muted">Einwohner (gerundet)</small>
          </div>
          <div className="atlas-station-karte" style={{ cursor: "default" }}>
            <strong>📐 {fmt(gesamt.flaecheKm2)} km²</strong>
            <small className="red-muted">Fläche</small>
          </div>
          <div className="atlas-station-karte" onClick={onKarte} role="button" tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && onKarte()}>
            <strong>🗺️ Zur Karte</strong>
            <small className="red-muted">Kantone mit echter Geometrie</small>
          </div>
        </div>
        <input
          value={suche}
          onChange={(e) => setSuche(e.target.value)}
          placeholder="🔍 Kanton oder Hauptort suchen…"
          style={{ width: "100%", marginBottom: 12 }}
          aria-label="Kantone durchsuchen"
        />
        <div className="atlas-stationen-raster">
          {kantone.map((k) => (
            <div key={k.id} className="atlas-station-karte" style={{ cursor: "default" }}>
              <strong>{k.id} · {k.name}</strong>
              <small className="red-muted">Hauptort: {k.hauptort}</small>
              <small>👥 {fmt(k.einwohner)} · 📐 {fmt(k.flaecheKm2)} km²</small>
              <small className="red-muted">🗣️ {k.sprachen.join(", ")}</small>
            </div>
          ))}
          {!kantone.length && <p className="red-muted">Kein Kanton gefunden.</p>}
        </div>
      </RedPanel>
    </div>
  );
}
