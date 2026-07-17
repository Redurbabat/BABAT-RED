import type React from "react";
import { useRef, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { KiFehler, istAbbruch } from "../agenten/services/OllamaService";
import { KiOfflineHinweis } from "../agenten/components/KiOfflineHinweis";
import { Markdown } from "../../brain/wissen/components/Markdown";
import {
  hybridKontext,
  frageMitHybrid,
  gruendlichGliederung,
  gruendlichAntwort,
  type HybridQuelle,
} from "./HybridQaService";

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
 * INTELLIGENTER (diese Runde):
 *   1) 🔗 Hybrid-RAG — der Antwort-Kontext ist nicht mehr nur der reine
 *      BM25-Stichworttreffer, sondern PLUS dessen Graph-Nachbarn
 *      ([[Wikilinks]]/Backlinks). Verbundene Notizen sind als „🔗 verbunden"
 *      markiert. Auswahl = reine Funktion hybridKontext() im HybridQaService.
 *   2) 🧠 Gründlich-Modus (Standard AUS) — statt einem kiChat-Aufruf zwei:
 *      erst eine kurze Gliederung/Teilfragen, dann die finale Antwort, die
 *      diese Gliederung abarbeitet. Ehrlich benannt (kein echtes Tool-Calling),
 *      sequenziell, mit ⏹ Stopp. Der einfache Modus bleibt ein Aufruf (schnell).
 *
 * Wiederverwendung — NICHTS neu gebaut:
 *   · Retrieval  = relevanteWissensNotizen()  (BM25 über utils/textRelevanz)
 *   · Graph      = parseWikilinks/backlinks    (WissenService)
 *   · Antwort    = kiChat()                     (der EINE Choke-Point)
 *
 * Privates bleibt außen vor: Quelle sind NUR Wissen-Notizen (Tresor/Tagebuch/
 * Intima sind eigene Speicher und tauchen hier nie auf). Ohne KI: einheitlicher
 * KiOfflineHinweis — Quellen zeigt RED trotzdem.
 * ============================================================ */

const panel: React.CSSProperties = { background: "var(--panel)", border: "1px solid var(--border-c)", borderRadius: 10, padding: 16 };
const panelTitle: React.CSSProperties = { fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 };

/** Verbindungs-/Auth-Probleme → einheitlicher Offline-Hinweis; alles andere
 * (leere Antwort, Modell fehlt) als konkrete Fehlermeldung. Muster wie BatchKartenGenerator. */
function istOffline(e: unknown): boolean {
  return e instanceof KiFehler && (e.art === "netzwerk" || e.art === "auth");
}

type Phase = "" | "gliederung" | "antwort";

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
  const [gruendlich, setGruendlich] = useState(false); // 🧠 leichte Reasoning-Kette, Standard AUS
  const [antwort, setAntwort] = useState("");
  const [gliederung, setGliederung] = useState(""); // Zwischenschritt im Gründlich-Modus
  const [phase, setPhase] = useState<Phase>("");
  const [quellen, setQuellen] = useState<HybridQuelle[]>([]);
  const [offline, setOffline] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [gefragt, setGefragt] = useState(false);
  const abbruchRef = useRef<AbortController | null>(null); // ⏹ laufende(n) Schritt(e) stoppen

  const verbunden = quellen.filter((q) => q.graph).length;

  const oeffneWissen = () => {
    if (!onNavigate) return;
    onNavigate("wissen");
  };

  const fragen = async () => {
    const q = frage.trim();
    if (!q || laedt) return;
    // Hybrid-Retrieval: BM25-Kern + Graph-Nachbarn ([[Wikilinks]]/Backlinks).
    // Quellen werden IMMER gezeigt, auch offline (#85).
    const gefunden = hybridKontext(db, q, 8);
    setGefragt(true);
    setQuellen(gefunden);
    setAntwort("");
    setGliederung("");
    setPhase("");
    setOffline(false);
    setFehler(null);
    if (!gefunden.length) {
      // Nichts zum Erden — ehrlich, kein KI-Aufruf.
      showToast("Keine deiner Notizen passt zu dieser Frage.");
      return;
    }
    setLaedt(true);
    const controller = new AbortController();
    abbruchRef.current = controller;
    try {
      if (gruendlich) {
        // Schritt (a): Gliederung/Teilfragen — sichtbar streamen.
        setPhase("gliederung");
        const gl = await gruendlichGliederung(db, q, gefunden, (b) => setGliederung(b), controller.signal);
        // Schritt (b): finale Antwort entlang der Gliederung.
        setPhase("antwort");
        await gruendlichAntwort(db, q, gefunden, gl, (b) => setAntwort(b), controller.signal);
      } else {
        // Einfacher Modus: EIN Aufruf, aber mit Hybrid-Kontext (schnell wie bisher).
        setPhase("antwort");
        await frageMitHybrid(db, q, gefunden, (b) => setAntwort(b), controller.signal);
      }
    } catch (e) {
      if (istAbbruch(e)) showToast("⏹ Antwort gestoppt.");
      else if (istOffline(e)) setOffline(true);
      else setFehler(e instanceof Error ? e.message : "Unbekannter Fehler.");
    } finally {
      abbruchRef.current = null;
      setLaedt(false);
      setPhase("");
    }
  };

  return (
    <div style={{ ...panel, marginTop: 16 }} data-e2e="wissens-qa">
      <div style={panelTitle}>🔎 Frag dein Wissen — Antwort mit verbundenen Quellen</div>
      <div style={{ fontSize: 12.5, color: "var(--muted-c)", marginBottom: 10, lineHeight: 1.5 }}>
        Stell eine Frage — RED beantwortet sie <b>nur aus deinen eigenen Notizen</b> und bezieht dabei
        über <b>[[Wikilinks]]</b> verbundenes Wissen ein. Die genutzten Quellen zeigt RED immer.
        Tresor, Tagebuch und Intima bleiben außen vor.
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
          {laedt ? (phase === "gliederung" ? "⏳ gliedert…" : "⏳ sucht…") : "🔎 Fragen"}
        </button>
        {laedt && (
          <button
            onClick={() => abbruchRef.current?.abort()}
            data-e2e="qa-stopp"
            title="Antwort stoppen"
            aria-label="Antwort stoppen"
            style={{ background: "#b5675f", color: "#fff", fontWeight: 650, whiteSpace: "nowrap" }}
          >
            ⏹ Stopp
          </button>
        )}
      </div>

      {/* 🧠 Gründlich-Schalter — zwei Schritte statt einem. Standard AUS. */}
      <label
        style={{ display: "inline-flex", alignItems: "center", gap: 7, marginTop: 10, fontSize: 12.5, color: "var(--muted-c)", cursor: laedt ? "default" : "pointer" }}
        title="Erst eine kurze Gliederung/Teilfragen, dann die finale Antwort — gründlicher, aber langsamer (zwei KI-Schritte)."
      >
        <input
          type="checkbox"
          checked={gruendlich}
          disabled={laedt}
          onChange={(e) => setGruendlich(e.target.checked)}
          data-e2e="qa-gruendlich"
          style={{ width: "auto", minWidth: 0 }}
        />
        🧠 <b>Gründlich</b> — erst gliedern, dann beantworten <span style={{ opacity: 0.8 }}>(zwei Schritte, langsamer)</span>
      </label>

      {/* Quellen — immer sichtbar, sobald gefragt wurde (auch offline). */}
      {gefragt && (
        quellen.length ? (
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 11.5, color: "var(--muted-c)", marginBottom: 6 }}>
              📎 Als Quelle herangezogen · {quellen.length} {quellen.length === 1 ? "Notiz" : "Notizen"}
              {verbunden ? ` · 🔗 ${verbunden} über Verknüpfungen` : ""}
              {onNavigate ? " — Klick öffnet den Wissen-Bereich" : ""}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {quellen.map(({ notiz: n, graph }) => {
                const chip: React.CSSProperties = {
                  fontSize: 11.5,
                  padding: "3px 10px",
                  borderRadius: 999,
                  border: graph ? "1px solid rgba(143,165,174,0.5)" : "1px solid rgba(201,167,106,0.5)",
                  background: graph ? "rgba(143,165,174,0.1)" : "rgba(201,167,106,0.1)",
                  color: graph ? "#8fa5ae" : "#c9a76a",
                  maxWidth: 240,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                };
                const label = `${graph ? "🔗" : "📄"} ${n.titel || "Ohne Titel"}`;
                const tip = graph ? "🔗 verbunden — über [[Wikilinks]] dazugeholt" : n.titel;
                return onNavigate ? (
                  <button
                    key={n.id}
                    onClick={oeffneWissen}
                    title={graph ? "🔗 verbunden — im Wissen-Bereich öffnen" : "Im Wissen-Bereich öffnen"}
                    style={{ ...chip, cursor: "pointer" }}
                    data-e2e="qa-quelle"
                  >
                    {label}
                  </button>
                ) : (
                  <span key={n.id} title={tip} style={chip} data-e2e="qa-quelle">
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

      {/* 🧠 Gliederung (nur Gründlich-Modus): der sichtbare Zwischenschritt. */}
      {gliederung && (
        <div
          style={{ marginTop: 12, padding: "10px 12px", borderRadius: 10, border: "1px dashed rgba(141,108,60,0.5)", background: "rgba(141,108,60,0.06)", lineHeight: 1.6, fontSize: 12.5 }}
          data-e2e="qa-gliederung"
        >
          <div style={{ fontSize: 11, color: "var(--muted-c)", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.05em" }}>
            🧠 Schritt 1 — Gliederung{phase === "antwort" ? "" : " (läuft…)"}
          </div>
          <Markdown text={gliederung} onWikilink={() => onNavigate?.("wissen")} />
        </div>
      )}

      {/* Antwort */}
      {antwort && (
        <div
          style={{ marginTop: 12, padding: "10px 12px", borderRadius: 10, border: "1px solid var(--border-c)", background: "var(--panel-2)", lineHeight: 1.6, fontSize: 13.5 }}
          data-e2e="qa-antwort"
        >
          {gruendlich && (
            <div style={{ fontSize: 11, color: "var(--muted-c)", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              🧠 Schritt 2 — Antwort
            </div>
          )}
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
