import { useDB } from "../../../../../hooks/useDB";
import { useToast } from "../../../../../hooks/useToast";
import { EL_THEMEN, EL_WERKZEUGE } from "../../data/elektrikerData";
import { elDB, faelligeElektroKarten, fuegeAlleElektroKartenHinzu, neueElektroKartenGesamt, tippDesTages } from "../../services/ElektrikerService";
import type { Mode } from "./types";

export function Dashboard({ onGo }: { onGo: (m: Mode) => void }) {
  const [db, update] = useDB();
  const { showToast } = useToast();
  const d = elDB(db);
  const gelernt = Object.keys(d.fortschritt || {}).length;
  const pct = Math.round((gelernt / EL_THEMEN.length) * 100);
  const neuGesamt = neueElektroKartenGesamt(db); // kuratiert: fehlende SM-2-Karten
  const faellig = faelligeElektroKarten(db);      // kuratiert: heute fällige Elektro-Karten

  const cards: { lbl: string; sub: string; view: Mode }[] = [
    { lbl: "📚 Theorie", sub: `${EL_THEMEN.length} Themen`, view: "theorie" },
    { lbl: "🧮 Berechnungen", sub: "Ohm · Leistung · mehr", view: "berechnungen" },
    { lbl: "🏋️ Formeltrainer", sub: "Übungsaufgaben", view: "formeltrainer" },
    { lbl: "🔌 Schaltungssim.", sub: "Interaktiv", view: "simulator" },
    { lbl: "🔧 Werkzeuge", sub: `${EL_WERKZEUGE.length} Werkzeuge`, view: "werkzeuge" },
    { lbl: "📋 Vorschriften", sub: "NIN & NIV", view: "vorschriften" },
    { lbl: "📝 Prüfungen", sub: "Quiz & Tests", view: "pruefungen" },
  ];

  return (
    <div>
      <h2>⚡ Elektriker — Lernzentrum</h2>
      <div style={{ marginBottom: 12 }}>
        Lernfortschritt: {pct}% ({gelernt}/{EL_THEMEN.length} Themen) · 🔥 {d.streak || 0} Tage-Streak ·
        ⏱️ {d.lernzeit || 0} Min · 📝 {d.pruefungen.length} Prüfungen · 🧮 {d.berechnungen || 0} Berechnungen
      </div>
      {/* Leerzustand MIT Aktion (Nachtschicht Block 4): 0/14 bekommt einen klaren Start */}
      {gelernt === 0 && (
        <button onClick={() => onGo("theorie")} data-e2e="elektro-start"
          style={{ marginBottom: 14, fontWeight: 600, borderColor: "#f59e0b", color: "#f59e0b" }}>
          🚀 Erstes Thema starten — jedes Thema hat jetzt ein 10-Fragen-Quiz
        </button>
      )}
      {/* Block 3 / kuratiert: alle fehlenden Elektro-Karten (Quiz + Formeln, Anzahl dynamisch) in 1 Klick ins SM-2 */}
      {(neuGesamt > 0 || faellig > 0) && (
        <div style={{ marginBottom: 14, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          {neuGesamt > 0 && (
            <button data-e2e="elektro-alle-sm2" style={{ fontWeight: 600 }}
              onClick={() => { update(fuegeAlleElektroKartenHinzu()); showToast(`🃏 ${neuGesamt} Elektro-Karten ins SM-2-Wiederholen übernommen`); }}>
              🃏 Alle {neuGesamt} Elektro-Karten ins SM-2
            </button>
          )}
          {faellig > 0 && (
            <span data-e2e="elektro-faellig" style={{ fontSize: 13, color: "#f59e0b", fontWeight: 600 }}>
              🔁 {faellig} Elektro-Karten heute fällig — im Recall/Lernen wiederholen
            </span>
          )}
        </div>
      )}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
        {cards.map((c) => (
          <button key={c.view} onClick={() => onGo(c.view)}>
            {c.lbl} <span style={{ color: "var(--muted-c)" }}>({c.sub})</span>
          </button>
        ))}
        <button onClick={() => onGo("statistiken")}>📊 Statistiken</button>
      </div>
      <div style={{ padding: 12, background: "rgba(245,158,11,.16)", borderRadius: 8 }}>
        <strong>💡 Tipp des Tages:</strong> {tippDesTages()}
      </div>
    </div>
  );
}
