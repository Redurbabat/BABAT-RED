import type React from "react";
import { useState } from "react";
import { dbStore } from "../../../../database/store";
import { baueWochenZusammenfassung } from "../services/MemoryService";
import { ollamaEinzelAnfrage, KiFehler } from "../services/OllamaService";
import { KiOfflineHinweis } from "./KiOfflineHinweis";

/* ============================================================
 * 📊 Wochen-KI-Report (500er #398), opt-in.
 * Auf Knopfdruck fasst RED die vorhandenen Wochen-Kennzahlen
 * (baueWochenZusammenfassung — Finanzen/Gewohnheiten/Lernen,
 * NICHTS Privates) via kiChat (→ ollamaEinzelAnfrage) zu EINEM
 * kurzen Absatz „Deine Woche" zusammen. Ehrlich als KI-generiert
 * markiert, wird NICHT gespeichert, läuft nie automatisch.
 * Ohne KI: einheitlicher KiOfflineHinweis.
 * ============================================================ */

const panel: React.CSSProperties = { background: "var(--panel)", border: "1px solid var(--border-c)", borderRadius: 10, padding: 16 };
const panelTitle: React.CSSProperties = { fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 };

function istOffline(e: unknown): boolean {
  return e instanceof KiFehler && (e.art === "netzwerk" || e.art === "auth");
}

export function WochenReport({ showToast }: { showToast: (m: string) => void }) {
  const [laedt, setLaedt] = useState(false);
  const [offline, setOffline] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [report, setReport] = useState<string | null>(null);
  const [basis, setBasis] = useState<string | null>(null);

  const erzeugen = async () => {
    if (laedt) return;
    setLaedt(true);
    setOffline(false);
    setFehler(null);
    setReport(null);
    const kennzahlen = baueWochenZusammenfassung(dbStore.getSnapshot());
    setBasis(kennzahlen);
    try {
      const text = await ollamaEinzelAnfrage(
        dbStore.getSnapshot(),
        "Du schreibst einen kurzen, motivierenden Wochenrückblick für den Nutzer von BABAT RED. Nutze AUSSCHLIESSLICH die gegebenen Kennzahlen, erfinde nichts dazu. 2 bis 4 deutsche Sätze, direkte Anrede (du), ehrlich und konkret. Keine Aufzählung, keine Floskeln.",
        `Kennzahlen dieser Woche:\n${kennzahlen}`,
      );
      setReport(text.trim());
      showToast("📊 Wochen-Report erstellt.");
    } catch (e) {
      if (istOffline(e)) setOffline(true);
      else setFehler(e instanceof Error ? e.message : "Unbekannter Fehler.");
    } finally {
      setLaedt(false);
    }
  };

  return (
    <div style={panel} data-e2e="wochen-report">
      <div style={panelTitle}>📊 Deine Woche (KI-Report)</div>
      <div style={{ fontSize: 12.5, color: "var(--muted-c)", marginBottom: 10, lineHeight: 1.5 }}>
        Auf Knopfdruck fasst RED deine Wochen-Kennzahlen (Finanzen, Gewohnheiten, Lernen — nichts Privates) zu einem kurzen Absatz zusammen. Opt-in, wird nicht gespeichert.
      </div>

      <button onClick={erzeugen} disabled={laedt} style={{ fontSize: 12.5 }}>
        {laedt ? "⏳ erstellt…" : "✨ Woche zusammenfassen"}
      </button>

      {report && (
        <div style={{ marginTop: 12 }} data-e2e="wochen-report-text">
          <div style={{ border: "1px solid rgba(201,167,106,0.4)", background: "rgba(201,167,106,0.08)", borderRadius: 10, padding: "10px 12px" }}>
            <div style={{ fontSize: 10.5, color: "#c9a76a", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 5 }}>🤖 KI-generiert · nicht gespeichert</div>
            <div style={{ fontSize: 13.5, lineHeight: 1.6 }}>{report}</div>
          </div>
          {basis && (
            <div style={{ fontSize: 11, color: "var(--muted-c)", marginTop: 7, lineHeight: 1.5 }}>
              <b>Datengrundlage:</b> {basis}
            </div>
          )}
        </div>
      )}

      {fehler && (
        <div style={{ marginTop: 10, padding: "8px 10px", borderRadius: 10, border: "1px solid rgba(181,103,95,0.5)", background: "rgba(181,103,95,0.1)", fontSize: 12.5 }}>
          ❌ {fehler}
        </div>
      )}
      {offline && !laedt && <KiOfflineHinweis kompakt />}
    </div>
  );
}
