import { useDB } from "../../../../../hooks/useDB";
import { EL_THEMEN, EL_WERKZEUGE } from "../../data/elektrikerData";
import { elDB, tippDesTages, neueElektroKartenGesamt, fuegeAlleElektroKartenHinzu, faelligeElektroKarten } from "../../services/ElektrikerService";
import { Button } from "../../../../../touch";
import type { Mode } from "./types";

export function Dashboard({ onGo }: { onGo: (m: Mode) => void }) {
  const [db, update] = useDB();
  const d = elDB(db);
  const gelernt = Object.keys(d.fortschritt || {}).length;
  const pct = Math.round((gelernt / EL_THEMEN.length) * 100);

  const cards: { lbl: string; sub: string; view: Mode }[] = [
    { lbl: "📚 Theorie", sub: `${EL_THEMEN.length} Themen`, view: "theorie" },
    { lbl: "🧮 Berechnungen", sub: "6 Rechner", view: "berechnungen" },
    { lbl: "🏋️ Formeltrainer", sub: "Übungsaufgaben", view: "formeltrainer" },
    { lbl: "🔌 Schaltungssim.", sub: "Interaktiv", view: "simulator" },
    { lbl: "🔧 Werkzeuge", sub: `${EL_WERKZEUGE.length} Werkzeuge`, view: "werkzeuge" },
    { lbl: "📋 Vorschriften", sub: "NIN & NIV", view: "vorschriften" },
    { lbl: "📝 Prüfungen", sub: "Quiz & Tests", view: "pruefungen" },
  ];

  return (
    <div>
      <h2>⚡ Elektriker — Lernzentrum</h2>
      <div className="red-touch-scope ui-touch-root" data-e2e="elektro-alle-karten">
        <p>{faelligeElektroKarten(db)} kuratierte Elektro-Karten sind heute fällig.</p>
        <Button variant="tinted" disabled={neueElektroKartenGesamt(db) === 0} onClick={() => update(fuegeAlleElektroKartenHinzu())}>
          {neueElektroKartenGesamt(db)} fehlende Elektro-Karten übernehmen
        </Button>
      </div>
      <div style={{ marginBottom: 12 }}>
        Lernfortschritt: {pct}% ({gelernt}/{EL_THEMEN.length} Themen) · 🔥 {d.streak || 0} Tage-Streak ·
        ⏱️ {d.lernzeit || 0} Min · 📝 {d.pruefungen.length} Prüfungen · 🧮 {d.berechnungen || 0} Berechnungen
      </div>
      {/* Leerzustand MIT Aktion (Nachtschicht Block 4): 0/14 bekommt einen klaren Start */}
      {gelernt === 0 && (
        <button onClick={() => onGo("theorie")} data-e2e="elektro-start"
          style={{ marginBottom: 14, fontWeight: 600, borderColor: "#f59e0b", color: "var(--red-ink-warn)" }}>
          🚀 Erstes Thema starten — jedes Thema hat jetzt ein 10-Fragen-Quiz
        </button>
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
