import { useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { dbStore } from "../../../database/store";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { leseSidecars } from "./services/SidecarService";
import { webAufgabe, type WebResult } from "./services/BrowserUseService";
import { neueNotiz } from "../../brain/wissen/services/WissenService";

const AKZENT = "#e0404d";

export function RedWebAgent({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db, update] = useDB();
  const verbunden = !!leseSidecars(db).dienste.browseruse?.url;
  const [task, setTask] = useState("");
  const [allowInternet, setAllowInternet] = useState(true);
  const [maxSteps, setMaxSteps] = useState(20);
  const [busy, setBusy] = useState(false);
  const [erg, setErg] = useState<WebResult | null>(null);
  const [fehler, setFehler] = useState("");

  const starten = async () => {
    if (!task.trim()) return;
    setBusy(true); setFehler(""); setErg(null);
    try {
      const r = await webAufgabe(dbStore.getSnapshot(), task.trim(), { allowInternet, maxSteps });
      setErg(r);
      if (!r.result) setFehler("Leeres Ergebnis — prüfe deinen Browser-Use-Worker.");
    } catch (e) {
      setFehler(e instanceof Error ? e.message : "Fehler beim Lauf.");
    } finally {
      setBusy(false);
    }
  };

  const alsNotiz = () => {
    if (!erg) return;
    const inhalt = `Web-Aufgabe: ${task}\nGelaufen: ${new Date().toLocaleString("de-CH")} (Browser Use)\n\n${erg.result}${erg.steps?.length ? `\n\n## Schritte\n${erg.steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}` : ""}`;
    const { mutator } = neueNotiz(`Web-Agent: ${task.slice(0, 80)}`, "inbox", inhalt);
    update(mutator);
    showToast("📝 Ergebnis als Notiz gespeichert");
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🌐 RED Web-Agent</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>„Mach das für mich im Web" — dein Browser-Use-Worker erledigt die Aufgabe (Session-Isolation, Domain-Policy, Zeitlimit), RED zeigt das Ergebnis und speichert es.</div>
        </div>

        {!verbunden ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.8 }}>
            Browser Use ist nicht verbunden. Richte den Worker zuerst ein:{" "}
            <button className="wow-chip" onClick={() => onNavigate("sidecars")}>🔌 RED Sidecars</button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div className="wow-card" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 8 }}>
              <textarea value={task} onChange={(e) => setTask(e.target.value)} rows={3} placeholder="z.B. Finde die Öffnungszeiten von … und fasse sie zusammen." aria-label="Aufgabe" style={{ width: "100%", resize: "vertical" }} />
              <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                <label style={{ fontSize: 12, display: "flex", gap: 5, alignItems: "center" }}>
                  <input type="checkbox" checked={allowInternet} onChange={(e) => setAllowInternet(e.target.checked)} /> Internet erlauben
                </label>
                <label style={{ fontSize: 12, display: "flex", gap: 5, alignItems: "center" }}>
                  max. Schritte
                  <input type="number" min={1} max={100} value={maxSteps} onChange={(e) => setMaxSteps(Number(e.target.value) || 20)} style={{ width: 64 }} />
                </label>
                <button className="wow-btn" onClick={starten} disabled={busy || !task.trim()}>{busy ? "Läuft…" : "Starten"}</button>
              </div>
            </div>

            {fehler && <div className="wow-card" style={{ padding: 12, color: "#f7a8cf" }}>⚠️ {fehler}</div>}

            {erg && (
              <div className="wow-card" style={{ padding: 14 }}>
                <div style={{ display: "flex", alignItems: "center", marginBottom: 8 }}>
                  <b style={{ fontSize: 13.5 }}>Ergebnis</b>
                  <button className="wow-chip" style={{ marginLeft: "auto" }} onClick={alsNotiz}>📝 Als Notiz speichern</button>
                </div>
                <div style={{ fontSize: 13, whiteSpace: "pre-wrap", opacity: 0.9 }}>{erg.result || "(leer)"}</div>
                {erg.steps && erg.steps.length > 0 && (
                  <details style={{ marginTop: 8 }}>
                    <summary style={{ cursor: "pointer", fontSize: 11.5, opacity: 0.6 }}>{erg.steps.length} Schritte</summary>
                    <ol style={{ fontSize: 12, opacity: 0.8, marginTop: 6 }}>{erg.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
                  </details>
                )}
              </div>
            )}
          </div>
        )}
        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>RED ruft nur deinen selbst gehosteten Browser-Use-Worker. Kein Browser-Automations-Code läuft in RED.</div>
      </div>
    </div>
  );
}
