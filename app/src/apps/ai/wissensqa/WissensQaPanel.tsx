import type React from "react";
import { useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { WissenNotiz } from "../../../database/schema";
import type { TabId } from "../../../app/redOsSpaces";
import { relevanteWissensNotizen, frageAnWissen } from "../../brain/wissen/services/DenkpartnerService";
import { KiFehler } from "../agenten/services/OllamaService";
import { KiOfflineHinweis } from "../agenten/components/KiOfflineHinweis";
import { Markdown } from "../../brain/wissen/components/Markdown";

/* ============================================================
 * 🔎 Frag dein Wissen — Q&A mit Quellen-Links (500er #386)
 *
 * Der Nutzer stellt eine Frage; RED beantwortet sie AUSSCHLIESSLICH
 * aus den eigenen Wissen-Notizen und zeigt IMMER, welche Notizen als
 * Quelle dienten (Titel als Chips). Klick auf einen Chip springt in den
 * Wissen-Bereich (die einzelne Notiz lässt sich von außen nicht vorwählen
 * → ehrlicher Teil-Sprung + Titel; ein reiner Titel bleibt, wenn keine
 * Navigation verfügbar ist).
 *
 * Wiederverwendung — NICHTS neu gebaut:
 *   · Retrieval  = relevanteWissensNotizen()  (BM25 über utils/textRelevanz)
 *   · Antwort    = frageAnWissen()            (geerdet auf dieselben Notizen, kiChat)
 * Beide stammen aus dem Wissens-Space; hier kommt nur die AI-Oberfläche
 * mit der Quellen-Anzeige dazu.
 *
 * Privates bleibt außen vor: Quelle sind NUR Wissen-Notizen (Tresor/Tagebuch/
 * Intima sind eigene Speicher und tauchen hier nie auf); baueKontext() in der
 * KI-Weiche ist zusätzlich consent-gefiltert (Tresor/Tagebuch existieren dort
 * gar nicht). Ohne KI: einheitlicher KiOfflineHinweis — Quellen zeigt RED trotzdem.
 * ============================================================ */

const panel: React.CSSProperties = { background: "var(--panel)", border: "1px solid var(--border-c)", borderRadius: 10, padding: 16 };
const panelTitle: React.CSSProperties = { fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 };

/** Verbindungs-/Auth-Probleme → einheitlicher Offline-Hinweis; alles andere
 * (leere Antwort, Modell fehlt) als konkrete Fehlermeldung. Muster wie BatchKartenGenerator. */
function istOffline(e: unknown): boolean {
  return e instanceof KiFehler && (e.art === "netzwerk" || e.art === "auth");
}

export function WissensQaPanel({
  showToast,
  onNavigate,
}: {
  showToast: (m: string) => void;
  onNavigate?: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const [frage, setFrage] = useState("");
  const [laedt, setLaedt] = useState(false);
  const [antwort, setAntwort] = useState("");
  const [quellen, setQuellen] = useState<WissenNotiz[]>([]);
  const [offline, setOffline] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [gefragt, setGefragt] = useState(false);

  const oeffneWissen = () => {
    if (!onNavigate) return;
    onNavigate("wissen");
  };

  const fragen = async () => {
    const q = frage.trim();
    if (!q || laedt) return;
    // Quellen zuerst bestimmen (BM25) — werden IMMER gezeigt, auch offline (#85).
    const gefunden = relevanteWissensNotizen(db, q, 6);
    setGefragt(true);
    setQuellen(gefunden);
    setAntwort("");
    setOffline(false);
    setFehler(null);
    if (!gefunden.length) {
      // Nichts zum Erden — ehrlich, kein KI-Aufruf.
      showToast("Keine deiner Notizen passt zu dieser Frage.");
      return;
    }
    setLaedt(true);
    try {
      // frageAnWissen erdet auf dieselben Notizen (gleiche Retrieval-Funktion) und streamt.
      await frageAnWissen(db, q, (bisher) => setAntwort(bisher));
    } catch (e) {
      if (istOffline(e)) setOffline(true);
      else setFehler(e instanceof Error ? e.message : "Unbekannter Fehler.");
    } finally {
      setLaedt(false);
    }
  };

  return (
    <div style={{ ...panel, marginTop: 16 }} data-e2e="wissens-qa">
      <div style={panelTitle}>🔎 Frag dein Wissen — Antwort mit Quellen</div>
      <div style={{ fontSize: 12.5, color: "var(--muted-c)", marginBottom: 10, lineHeight: 1.5 }}>
        Stell eine Frage — RED beantwortet sie <b>nur aus deinen eigenen Notizen</b> und zeigt dir, welche als
        Quelle dienten. Tresor, Tagebuch und Intima bleiben außen vor.
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <input
          value={frage}
          onChange={(e) => setFrage(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !laedt) fragen(); }}
          aria-label="Frage an dein Wissen"
          placeholder="z. B. Was habe ich mir zu Stern-Dreieck-Schaltungen notiert?"
          style={{ flex: 1, minWidth: 200 }}
        />
        <button
          onClick={fragen}
          disabled={laedt || !frage.trim()}
          style={{ background: "var(--accent-c)", color: "#fff", whiteSpace: "nowrap" }}
          data-e2e="qa-fragen"
        >
          {laedt ? "⏳ sucht…" : "🔎 Fragen"}
        </button>
      </div>

      {/* Quellen — immer sichtbar, sobald gefragt wurde (auch offline). */}
      {gefragt && (
        quellen.length ? (
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 11.5, color: "var(--muted-c)", marginBottom: 6 }}>
              📎 Als Quelle herangezogen · {quellen.length} {quellen.length === 1 ? "Notiz" : "Notizen"}
              {onNavigate ? " — Klick öffnet den Wissen-Bereich" : ""}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {quellen.map((n) => {
                const chip: React.CSSProperties = {
                  fontSize: 11.5,
                  padding: "3px 10px",
                  borderRadius: 999,
                  border: "1px solid rgba(201,167,106,0.5)",
                  background: "rgba(201,167,106,0.1)",
                  color: "#c9a76a",
                  maxWidth: 240,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                };
                const label = `📄 ${n.titel || "Ohne Titel"}`;
                return onNavigate ? (
                  <button
                    key={n.id}
                    onClick={oeffneWissen}
                    title="Im Wissen-Bereich öffnen"
                    style={{ ...chip, cursor: "pointer" }}
                    data-e2e="qa-quelle"
                  >
                    {label}
                  </button>
                ) : (
                  <span key={n.id} title={n.titel} style={chip} data-e2e="qa-quelle">
                    {label}
                  </span>
                );
              })}
            </div>
          </div>
        ) : (
          <div style={{ marginTop: 12, fontSize: 12.5, color: "var(--muted-c)" }} data-e2e="qa-keine-quellen">
            Keine deiner Notizen passt zu dieser Frage. Halte dein Wissen im Bereich <b>Wissen</b> fest — dann
            beantworte ich Fragen daraus mit Quellenangabe.
          </div>
        )
      )}

      {/* Antwort */}
      {antwort && (
        <div
          style={{ marginTop: 12, padding: "10px 12px", borderRadius: 10, border: "1px solid var(--border-c)", background: "var(--panel-2)", lineHeight: 1.6, fontSize: 13.5 }}
          data-e2e="qa-antwort"
        >
          <Markdown text={antwort} onWikilink={() => onNavigate?.("wissen")} />
        </div>
      )}

      {fehler && (
        <div style={{ marginTop: 10, padding: "8px 10px", borderRadius: 10, border: "1px solid rgba(181,103,95,0.5)", background: "rgba(181,103,95,0.1)", fontSize: 12.5 }}>
          ❌ {fehler}
        </div>
      )}
      {/* Panel liegt bereits auf der RED-AI-Seite (KI-Anbieter = Abschnitt weiter unten) →
          kein Selbst-Sprung, nur der dezente Text-Pfad. */}
      {offline && !laedt && <KiOfflineHinweis kompakt />}
    </div>
  );
}
