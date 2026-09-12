import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { Szene3D } from "../explorer3d/Szene3D";
import { baueTwinSzene } from "./data/szene";
import { leseTwin, addTwinObjekt, loescheTwinObjekt, setzeTwinInfo, toggleTwinVerknuepfung } from "./services/TwinService";

/* ============================================================
 * 🪞 RED Digital Twin — dein Zuhause als anklickbare Szene (Krönung).
 * Objekte selbst anlegen (Zimmer/PC/Werkzeuge/Bücher/Geräte), je mit Info und
 * optionaler Wissens-Verknüpfung. Privat (redOs.twin) — nie an KI/Export.
 * ============================================================ */

const AKZENT = "#e0404d";
const KATEGORIEN = ["Raum", "Gerät", "Werkzeug", "Buch", "Sonstiges"];
const ICONS = ["🛋", "💻", "🔧", "📚", "🪑", "🖥", "📱", "🔌", "🧰", "🎧", "🚪", "🪟"];

const START: { label: string; icon: string; kategorie: string }[] = [
  { label: "Arbeitszimmer", icon: "🚪", kategorie: "Raum" },
  { label: "PC", icon: "💻", kategorie: "Gerät" },
  { label: "Werkzeugkiste", icon: "🧰", kategorie: "Werkzeug" },
  { label: "Bücherregal", icon: "📚", kategorie: "Buch" },
];

export function RedDigitalTwin({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const objekte = leseTwin(db).objekte;
  const modell = useMemo(() => baueTwinSzene(objekte), [objekte]);

  const [label, setLabel] = useState("");
  const [icon, setIcon] = useState(ICONS[0]);
  const [kategorie, setKategorie] = useState(KATEGORIEN[0]);

  const anlegen = () => {
    const l = label.trim();
    if (!l) return;
    update(addTwinObjekt(l, icon, kategorie));
    setLabel("");
    showToast(`Objekt „${l}“ angelegt`);
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🪞 RED Digital Twin</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Dein Zuhause als Szene — Objekte anlegen, antippen, mit Wissen verknüpfen. Alles bleibt privat auf diesem Gerät.
          </div>
        </div>

        {objekte.length === 0 ? (
          <div className="wow-card" style={{ padding: 24, textAlign: "center" }}>
            <div style={{ fontSize: 40 }}>🪞</div>
            <h2 style={{ marginTop: 8 }}>Baue deinen digitalen Zwilling</h2>
            <p style={{ opacity: 0.75, fontSize: 14 }}>
              Lege Objekte deines Alltags an — Zimmer, PC, Werkzeuge, Bücher, Geräte. Jedes bekommt einen Platz in deiner Szene.
            </p>
            <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap", marginTop: 10 }}>
              {START.map((s) => (
                <button key={s.label} className="wow-chip" style={{ fontSize: 13 }}
                  onClick={() => { update(addTwinObjekt(s.label, s.icon, s.kategorie)); showToast(`„${s.label}“ angelegt`); }}>
                  {s.icon} {s.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <Szene3D modell={modell} showToast={showToast} onNavigate={onNavigate} />
        )}

        {/* Objekt anlegen */}
        <div className="wow-card" style={{ padding: 16, marginTop: 14 }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>➕ Neues Objekt</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Name (z. B. Schreibtisch)"
              aria-label="Objektname" onKeyDown={(e) => { if (e.key === "Enter") anlegen(); }}
              style={{ flex: "1 1 180px", minWidth: 140 }} />
            <select value={icon} onChange={(e) => setIcon(e.target.value)} aria-label="Symbol" style={{ fontSize: 16 }}>
              {ICONS.map((i) => <option key={i} value={i}>{i}</option>)}
            </select>
            <select value={kategorie} onChange={(e) => setKategorie(e.target.value)} aria-label="Kategorie">
              {KATEGORIEN.map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
            <button className="wow-btn" style={{ fontWeight: 600 }} onClick={anlegen}>Anlegen</button>
          </div>
        </div>

        {/* Verwaltung */}
        {objekte.length > 0 && (
          <div className="wow-card" style={{ padding: 16, marginTop: 12 }}>
            <div style={{ fontWeight: 700, marginBottom: 10 }}>Deine Objekte ({objekte.length})</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {objekte.map((o) => (
                <div key={o.id} style={{ background: "var(--panel-2, rgba(255,255,255,.04))", borderRadius: 10, padding: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 18 }}>{o.icon}</span>
                    <strong style={{ fontSize: 14 }}>{o.label}</strong>
                    <span className="wow-chip" style={{ fontSize: 10 }}>{o.kategorie}</span>
                    <button className="wow-chip" style={{ marginLeft: "auto", fontSize: 11 }}
                      onClick={() => { update(toggleTwinVerknuepfung(o.id)); showToast(o.verknuepft ? "Verknüpfung entfernt" : "Mit Wissen verknüpft"); }}>
                      {o.verknuepft ? "🔗 verknüpft" : "🔗 mit Wissen verknüpfen"}
                    </button>
                    <button className="wow-chip" style={{ fontSize: 11 }} onClick={() => { update(loescheTwinObjekt(o.id)); showToast("Objekt gelöscht"); }}>löschen</button>
                  </div>
                  <input defaultValue={o.info ?? ""} placeholder="Info / Wartungsnotiz …" aria-label={`Info für ${o.label}`}
                    onBlur={(e) => { if (e.target.value !== (o.info ?? "")) update(setzeTwinInfo(o.id, e.target.value)); }}
                    style={{ width: "100%", marginTop: 8, fontSize: 13 }} />
                  {o.verknuepft && (
                    <button className="wow-btn" style={{ fontSize: 12, marginTop: 8 }} onClick={() => onNavigate("knowledge")}>Verknüpftes Wissen öffnen →</button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 12 }}>
          🔒 Dein digitaler Zwilling ist privat — Objekte und Notizen verlassen dieses Gerät nie.
        </div>
      </div>
    </div>
  );
}
