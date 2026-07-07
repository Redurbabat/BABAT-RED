import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { baueQuiz, type QuizFrage } from "../lernen/services/LernenService";
import { parseBulk, parseCloze, importiereKarten, stelleWerkstattFach } from "./services/WerkstattService";

/* ============================================================
 * 🛠 RED Kartenwerkstatt — Karten bauen (Bulk/Cloze) + Prüfungs-Trainer.
 * ============================================================ */

const AKZENT = "#f59e0b";
type Modus = "bulk" | "cloze" | "pruefung";

export function RedKartenwerkstatt({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const [modus, setModus] = useState<Modus>("bulk");

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 760, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🛠 RED Kartenwerkstatt</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Karten schnell erzeugen — und im Prüfungs-Trainer testen.</div>
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
          {([["bulk", "📋 Bulk-Import"], ["cloze", "🧩 Lückentext"], ["pruefung", "⏱ Prüfungs-Trainer"]] as [Modus, string][]).map(([m, l]) => (
            <button key={m} className={modus === m ? "wow-btn" : "wow-chip"} onClick={() => setModus(m)}
              style={modus === m ? { fontWeight: 700 } : undefined}>{l}</button>
          ))}
        </div>

        {modus === "bulk" && <BulkPanel db={db} update={update} showToast={showToast} onNavigate={onNavigate} />}
        {modus === "cloze" && <ClozePanel db={db} update={update} showToast={showToast} />}
        {modus === "pruefung" && <PruefungsPanel db={db} showToast={showToast} onNavigate={onNavigate} />}
      </div>
    </div>
  );
}

type PanelProps = { db: ReturnType<typeof useDB>[0]; update?: ReturnType<typeof useDB>[1]; showToast: (m: string) => void; onNavigate?: (t: TabId) => void };

function BulkPanel({ update, showToast, onNavigate }: PanelProps) {
  const [text, setText] = useState("");
  const entwuerfe = useMemo(() => parseBulk(text), [text]);
  const importieren = () => {
    if (!entwuerfe.length) return;
    update?.((d) => { const f = stelleWerkstattFach(d); importiereKarten(entwuerfe, f)(d); });
    showToast(`${entwuerfe.length} Karten erstellt`);
    setText("");
  };
  return (
    <div className="wow-card" style={{ padding: 16 }}>
      <div style={{ fontSize: 13, opacity: 0.75, marginBottom: 8 }}>
        Eine Karte pro Zeile — Trenner <b>|</b>, <b>–</b> oder <b>:</b>. Beispiel: <code>Ohm | Einheit des Widerstands</code>
      </div>
      <textarea value={text} onChange={(e) => setText(e.target.value)} aria-label="Bulk-Eingabe"
        placeholder={"Ohm | Einheit des Widerstands\nAmpere: Einheit der Stromstärke\n- Volt: Einheit der Spannung"}
        style={{ width: "100%", minHeight: 150, fontFamily: "ui-monospace, monospace", fontSize: 13 }} />
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10, flexWrap: "wrap" }}>
        <button className="wow-btn" style={{ fontWeight: 600 }} onClick={importieren} disabled={!entwuerfe.length}>
          {entwuerfe.length} Karten erstellen
        </button>
        {onNavigate && <button className="wow-chip" onClick={() => onNavigate("flashcards")}>Zu den Karten →</button>}
      </div>
      {entwuerfe.length > 0 && (
        <div style={{ marginTop: 10, fontSize: 12, opacity: 0.7 }}>
          Vorschau: {entwuerfe.slice(0, 3).map((e) => `„${e.front}" → „${e.back}"`).join(" · ")}{entwuerfe.length > 3 ? " …" : ""}
        </div>
      )}
    </div>
  );
}

function ClozePanel({ update, showToast }: PanelProps) {
  const [satz, setSatz] = useState("");
  const entwurf = useMemo(() => parseCloze(satz), [satz]);
  const erstellen = () => {
    if (!entwurf) return;
    update?.((d) => { const f = stelleWerkstattFach(d); importiereKarten([entwurf], f)(d); });
    showToast("Lückentext-Karte erstellt");
    setSatz("");
  };
  return (
    <div className="wow-card" style={{ padding: 16 }}>
      <div style={{ fontSize: 13, opacity: 0.75, marginBottom: 8 }}>
        Markiere die Lücke mit <b>{"{{doppelten Klammern}}"}</b>. Beispiel:
        <br /><code>Die Einheit der Spannung ist {"{{Volt}}"}.</code>
      </div>
      <input value={satz} onChange={(e) => setSatz(e.target.value)} aria-label="Cloze-Eingabe"
        placeholder="Die Einheit der Spannung ist {{Volt}}." style={{ width: "100%", fontSize: 14, padding: "10px 12px" }} />
      {entwurf && (
        <div style={{ marginTop: 10, padding: 10, borderRadius: 10, background: "var(--panel-2)", fontSize: 13 }}>
          Vorderseite: <b>{entwurf.front}</b><br />Rückseite: <b>{entwurf.back}</b>
        </div>
      )}
      <button className="wow-btn" style={{ fontWeight: 600, marginTop: 10 }} onClick={erstellen} disabled={!entwurf}>Karte erstellen</button>
    </div>
  );
}

function PruefungsPanel({ db, showToast, onNavigate }: PanelProps) {
  const faecher = db.faecher || [];
  const [fachId, setFachId] = useState<string>("");
  const [quiz, setQuiz] = useState<QuizFrage[] | null>(null);
  const [i, setI] = useState(0);
  const [richtig, setRichtig] = useState(0);
  const [gewaehlt, setGewaehlt] = useState<number | null>(null);

  const starten = () => {
    const q = baueQuiz(db.flashcards || [], fachId || null, 10);
    if (q.length < 2) { showToast("Zu wenige Karten für eine Prüfung"); return; }
    setQuiz(q); setI(0); setRichtig(0); setGewaehlt(null);
  };
  const antworten = (idx: number) => {
    if (gewaehlt !== null || !quiz) return;
    setGewaehlt(idx);
    if (idx === quiz[i].richtig) setRichtig((r) => r + 1);
  };
  const weiter = () => {
    if (!quiz) return;
    if (i + 1 >= quiz.length) { showToast(`Ergebnis: ${richtig}/${quiz.length}`); setQuiz(null); return; }
    setI(i + 1); setGewaehlt(null);
  };

  if (!quiz) {
    return (
      <div className="wow-card" style={{ padding: 16 }}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>⏱ Prüfungs-Trainer</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <select value={fachId} onChange={(e) => setFachId(e.target.value)} style={{ width: "auto" }} aria-label="Fach wählen">
            <option value="">Alle Fächer</option>
            {faecher.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
          <button className="wow-btn" style={{ fontWeight: 600 }} onClick={starten}>Prüfung starten (10 Fragen)</button>
        </div>
        {(db.flashcards || []).length < 2 && (
          <div style={{ fontSize: 12.5, opacity: 0.7, marginTop: 10 }}>
            Noch zu wenige Karten. {onNavigate && <button className="wow-chip" onClick={() => onNavigate("flashcards")}>Karten anlegen →</button>}
          </div>
        )}
      </div>
    );
  }

  const f = quiz[i];
  return (
    <div className="wow-card" style={{ padding: 16 }}>
      <div style={{ fontSize: 12, opacity: 0.6, marginBottom: 6 }}>Frage {i + 1}/{quiz.length} · Richtig: {richtig}</div>
      <h2 style={{ margin: "4px 0 12px" }}>{f.frage}</h2>
      <div style={{ display: "grid", gap: 8 }}>
        {f.optionen.map((o, idx) => {
          const istRichtig = gewaehlt !== null && idx === f.richtig;
          const istFalsch = gewaehlt === idx && idx !== f.richtig;
          return (
            <button key={idx} onClick={() => antworten(idx)} disabled={gewaehlt !== null}
              style={{ textAlign: "left", padding: "10px 12px", borderColor: istRichtig ? "#4ade80" : istFalsch ? "#f87171" : undefined,
                background: istRichtig ? "#4ade8022" : istFalsch ? "#f8717122" : undefined }}>
              {istRichtig ? "✓ " : istFalsch ? "✗ " : ""}{o}
            </button>
          );
        })}
      </div>
      {gewaehlt !== null && <button className="wow-btn" style={{ marginTop: 12, fontWeight: 600 }} onClick={weiter}>{i + 1 >= quiz.length ? "Ergebnis" : "Weiter →"}</button>}
    </div>
  );
}
