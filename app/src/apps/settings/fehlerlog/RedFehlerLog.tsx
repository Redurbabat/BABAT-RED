import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { leseFehlerLog, leereFehlerLog, konsolenFangAn, setzeKonsolenFang } from "./services/FehlerLogService";
import { ladeJsonHerunter } from "../../../utils/portabel";
import { RED_VERSION } from "../../../app/version";
import { iso } from "../../../utils/date";

const AKZENT = "#f87171";

export function RedFehlerLog({ showToast }: { showToast: (m: string) => void }) {
  const [stand, setStand] = useState(0); // erzwingt Re-Read nach Leeren
  const eintraege = leseFehlerLog();
  void stand;

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>🩺 Fehler-Log</h1>
            <div style={{ fontSize: 12.5, opacity: 0.65 }}>Die letzten {eintraege.length} Fehler dieser App — nur lokal, nie im Backup, nie an KI.</div>
          </div>
          {eintraege.length > 0 && (
            <span style={{ display: "flex", gap: 6 }}>
              {/* 500er #447: Export für Bug-Reports an sich selbst */}
              <button className="wow-btn" data-e2e="fehler-export" onClick={() => {
                ladeJsonHerunter(`red-fehlerlog-${iso(new Date())}.json`, { version: RED_VERSION, exportiert: new Date().toISOString(), fehler: eintraege });
                showToast("📤 Fehler-Log als JSON exportiert");
              }}>📤 Export</button>
              <button className="wow-btn" onClick={() => { leereFehlerLog(); setStand((s) => s + 1); showToast("Fehler-Log geleert"); }}>🗑 Leeren</button>
            </span>
          )}
        </div>

        {/* 500er #466: console.error/warn zusätzlich sammeln (Opt-in) */}
        <label className="wow-card" title="Auch console.error/console.warn aufzeichnen (für die Fehlersuche — Standard aus)" style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0, padding: "8px 12px", marginBottom: 10, fontSize: 12.5, cursor: "pointer", flexWrap: "wrap" }}>
          <input type="checkbox" checked={konsolenFangAn()}
            onChange={(e) => { setzeKonsolenFang(e.target.checked); setStand((s) => s + 1); }}
            data-e2e="konsole-schalter" />
          Auch <code>console.error</code>/<code>console.warn</code> aufzeichnen (für die Fehlersuche — Standard aus)
        </label>

        {eintraege.length === 0 ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.72 }}>
            🟢 Keine Fehler aufgezeichnet — alles läuft rund.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {eintraege.map((e, i) => (
              <div key={i} className="wow-card" style={{ padding: 10, fontSize: 12, fontFamily: "ui-monospace, monospace" }}>
                <div style={{ opacity: 0.55, fontSize: 10.5, marginBottom: 3 }}>
                  {e.zeit.replace("T", " ").slice(0, 19)} · {e.art === "promise" ? "Promise" : e.art === "konsole" ? "Konsole" : "Fehler"}{e.quelle ? ` · ${e.quelle}` : ""}
                </div>
                <div style={{ wordBreak: "break-word" }}>{e.text}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
