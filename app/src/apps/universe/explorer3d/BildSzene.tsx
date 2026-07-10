import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import type { SzeneModell } from "./typen";
import { TeilPanel } from "./TeilPanel";

/* ============================================================
 * 🖼 BildSzene — Explorer im „echtes Bild"-Modus. Zeigt eine selbst
 * gezeichnete SVG-Illustration (kein Foto, keine Fremdbilder) und legt
 * antippbare Hotspots darüber; Antippen öffnet dasselbe Wissenspanel wie
 * der 3D-Modus. Schichten blenden Hotspots aus. Ein Umschalter führt
 * bei Bedarf ins drehbare 3D-Modell.
 * ============================================================ */

export function BildSzene({ modell, onNavigate, onModus }: {
  modell: SzeneModell;
  showToast?: (m: string) => void;
  onNavigate?: (tab: TabId) => void;
  onModus?: () => void;
}) {
  const [db] = useDB();
  const akzent = modell.akzent ?? "#7dd3fc";
  const [aus, setAus] = useState<Set<string>>(new Set());
  const [pickId, setPickId] = useState<string | null>(null);

  const hotspots = useMemo(() => modell.teile.filter((t) => t.bild && !aus.has(t.schichtId)), [modell, aus]);
  const pick = pickId ? modell.teile.find((t) => t.id === pickId) ?? null : null;

  return (
    <div>
      {/* Kopf: Schichten + Modus-Umschalter */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8, alignItems: "center" }}>
        {modell.schichten.length > 1 && <span style={{ fontSize: 11, opacity: 0.55 }}>Schichten:</span>}
        {modell.schichten.map((s) => {
          const an = !aus.has(s.id);
          return (
            <button key={s.id} className={an ? "wow-btn" : "wow-chip"} style={{ fontSize: 11.5, borderColor: s.farbe }}
              onClick={() => setAus((prev) => { const n = new Set(prev); if (an) n.add(s.id); else n.delete(s.id); return n; })}>
              {an ? "◉" : "○"} {s.label}
            </button>
          );
        })}
        {onModus && (
          <button className="wow-chip" style={{ fontSize: 11.5, marginLeft: "auto" }} onClick={onModus} data-e2e="szene-modus">
            🧊 3D-Modell
          </button>
        )}
      </div>

      {/* Illustration + Hotspots */}
      <div data-e2e="bild-szene" style={{ position: "relative", width: "100%", borderRadius: 16, overflow: "hidden", border: `1px solid ${akzent}44`, background: "#0b0f1a" }}>
        <svg viewBox={modell.bildViewBox ?? "0 0 400 300"} style={{ width: "100%", height: "auto", display: "block" }}
          role="img" aria-label={`${modell.titel} Illustration`}
          dangerouslySetInnerHTML={{ __html: modell.bildSvg ?? "" }} />
        {hotspots.map((t) => {
          const gepickt = pickId === t.id;
          return (
            <button key={t.id} data-e2e="bild-hotspot" aria-label={t.label}
              onClick={() => setPickId(gepickt ? null : t.id)}
              style={{
                position: "absolute", left: `${t.bild!.x}%`, top: `${t.bild!.y}%`, transform: "translate(-50%,-50%)",
                width: gepickt ? 26 : 20, height: gepickt ? 26 : 20, borderRadius: 999, padding: 0,
                background: t.farbe, border: `2px solid ${gepickt ? "#fff" : "rgba(255,255,255,0.85)"}`,
                boxShadow: `0 0 0 4px ${t.farbe}44, 0 2px 8px rgba(0,0,0,0.5)`, cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#0b0f1a", fontWeight: 800,
                animation: gepickt ? "none" : "bildpuls 2.4s ease-in-out infinite",
              }}>
              +
            </button>
          );
        })}
        <div style={{ position: "absolute", bottom: 8, left: 10, fontSize: 11, opacity: 0.6, color: "#fff", textShadow: "0 1px 3px #000" }}>
          Einen Punkt antippen und lernen
        </div>
      </div>

      {pick && <TeilPanel teil={pick} akzent={akzent} db={db} onClose={() => setPickId(null)} onNavigate={onNavigate} />}
      {modell.hinweis && <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 10 }}>{modell.hinweis}</div>}
    </div>
  );
}
