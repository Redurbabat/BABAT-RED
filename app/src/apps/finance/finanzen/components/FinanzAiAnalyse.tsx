import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { useToast } from "../../../../hooks/useToast";
import { findAgent } from "../../../ai/agenten/data/agents";
import { Markdown } from "../../../brain/wissen/components/Markdown";
import { kiFinanzAnalyse, baueFinanzKontext } from "../services/FinanzAiService";

interface FinanzAiAnalyseProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

/** KI-Finanzanalyse (MINT): Ausgaben-/Budgetauffälligkeiten, Spartipps,
 * Prognose — auf Basis der echten, lokal berechneten Zahlen. Nichts wird
 * automatisch gespeichert oder ausgeführt, rein informativ. */
export function FinanzAiAnalyse({ showToast }: FinanzAiAnalyseProps) {
  const [db] = useDB();
  const mint = findAgent("finance");
  const [offen, setOffen] = useState(false);
  const [laedt, setLaedt] = useState(false);
  const [analyse, setAnalyse] = useState("");
  const [zeigeKontext, setZeigeKontext] = useState(false);

  async function erstellen() {
    setLaedt(true);
    setAnalyse("");
    try {
      const text = await kiFinanzAnalyse(db);
      setAnalyse(text);
    } catch (e) {
      showToast(`❌ ${e instanceof Error ? e.message : "KI nicht verbunden"} — RED AI → KI-Anbieter.`);
    } finally {
      setLaedt(false);
    }
  }

  return (
    <div className="panel">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
          {mint?.emoji ?? "🧠"} KI-Finanzanalyse {mint?.name ? `(${mint.name})` : ""}
        </div>
        <button onClick={() => setOffen(!offen)}>{offen ? "Schließen" : "Öffnen"}</button>
      </div>

      {offen && (
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 12, color: "var(--muted-c)", marginBottom: 10 }}>
            Analysiert Ausgaben, Budget-Status, Abos, Konten, Kredite und Sparziele des aktuellen
            Monats und schlägt konkrete Spartipps vor. Läuft über den in RED AI konfigurierten
            KI-Anbieter (kein eigener Server) — Tresor/Tagebuch fließen nie ein.
          </div>

          <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
            <button onClick={erstellen} disabled={laedt}>{laedt ? "Analysiere…" : "🧠 Analyse erstellen"}</button>
            <button onClick={() => setZeigeKontext(!zeigeKontext)} style={{ fontSize: 12 }}>
              {zeigeKontext ? "Datengrundlage verbergen" : "Datengrundlage anzeigen"}
            </button>
          </div>

          {/* Transparenz-Chips (500er #271): welche Daten-Blöcke gehen an die KI? */}
          <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 10 }}>
            <span style={{ fontSize: 11, color: "var(--muted-c)", alignSelf: "center" }}>📤 Das geht raus:</span>
            {baueFinanzKontext(db).split("\n").map((zeile) => {
              const label = zeile.split(":")[0].replace(/ \d{4}-\d{2}$/, "").slice(0, 28);
              return label ? (
                <span key={label} style={{ fontSize: 11, padding: "2px 8px", borderRadius: 99, background: "var(--panel-2)", color: "var(--muted-c)" }}>
                  {label}
                </span>
              ) : null;
            })}
            <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 99, background: "var(--panel-2)", color: "#3fb950" }}>
              🔒 nie: Tresor · Tagebuch · Namen
            </span>
          </div>

          {zeigeKontext && (
            <pre style={{ fontSize: 11, color: "var(--muted-c)", whiteSpace: "pre-wrap", background: "var(--panel-2)", padding: 10, borderRadius: 8, marginBottom: 10 }}>
              {baueFinanzKontext(db)}
            </pre>
          )}

          {analyse && (
            <div style={{ fontSize: 13.5, lineHeight: 1.6, background: "var(--panel-2)", padding: 12, borderRadius: 10 }}>
              <Markdown text={analyse} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
