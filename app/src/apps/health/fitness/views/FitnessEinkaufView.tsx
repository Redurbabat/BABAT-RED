import { useMemo, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { addEintrag } from "../../../finance/finanzen/services/FinanzenService";
import { leseFitness } from "../services/FitnessState";
import { heute, zyklusTag, istWocheA } from "../../ernaehrung/services/ErnaehrungService";
import { EINKAUF_A, EINKAUF_B } from "../../ernaehrung/data/ernaehrungsplan";
import { fehltNoch, fehlendeAufEinkaufsliste, einkaufInVorrat, offeneFehlmenge, fmtMenge } from "../services/FitnessEinkaufService";
import type { FitnessViewProps } from "./FitnessViewProps";

export default function FitnessEinkaufView({ showToast, onNavigate }: FitnessViewProps) {
  const [db, update] = useDB();
  const fitness = useMemo(() => leseFitness(db), [db]);
  const [woche, setWoche] = useState<"A" | "B">(istWocheA(zyklusTag(heute())) ? "A" : "B");
  const [betrag, setBetrag] = useState("");

  const alsAusgabe = () => {
    const wert = Number(betrag.replace(",", "."));
    if (!Number.isFinite(wert) || wert <= 0) { showToast("Bitte einen gültigen Betrag eingeben"); return; }
    update(addEintrag({ betrag: Math.round(wert * 100) / 100, typ: "aus", kat: "Fitness", date: heute(), note: `Wochen-Einkauf ${woche} (Ernährungsplan)` }));
    setBetrag("");
    showToast(`CHF ${wert.toFixed(2)} als Fitness-Ausgabe gebucht 💰`);
  };

  const positionen = woche === "A" ? EINKAUF_A : EINKAUF_B;
  const fehl = useMemo(() => fehltNoch(fitness, positionen), [fitness, positionen]);
  const offen = useMemo(() => offeneFehlmenge(db, fitness, positionen), [db, fitness, positionen]);
  const nochZuKaufen = fehl.filter((x) => x.fehlt > 0).length;

  const chip = (aktiv: boolean): React.CSSProperties => ({
    fontSize: 12.5, fontWeight: aktiv ? 800 : 500, padding: "5px 12px", borderRadius: 20,
    opacity: aktiv ? 1 : 0.75, outline: aktiv ? "1px solid #dd7f6e" : "none",
    background: aktiv ? "rgba(221,127,110,0.14)" : "transparent",
  });

  return (
    <div className="red-fitness-view-grid">
      <article className="wow-card red-fitness-card">
        <header className="red-fitness-card-heading">
          <div>
            <p className="red-fitness-eyebrow">Einkauf</p>
            <h2 id="fitness-view-heading">Das fehlt noch</h2>
          </div>
        </header>
        <p className="red-fitness-note">Wochen-Einkauf minus deinem Vorrat. {nochZuKaufen} von {positionen.length} Positionen noch zu kaufen.</p>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginTop: 6 }}>
          <button onClick={() => setWoche("A")} aria-pressed={woche === "A"} style={chip(woche === "A")}>Woche A (Tag 1–7)</button>
          <button onClick={() => setWoche("B")} aria-pressed={woche === "B"} style={chip(woche === "B")}>Woche B (Tag 8–14)</button>
        </div>
        <div className="red-fitness-actions" style={{ marginTop: 8 }}>
          <button className="wow-btn" onClick={() => { update(fehlendeAufEinkaufsliste(positionen)); showToast(offen > 0 ? `${offen} fehlende Zutaten auf die Einkaufsliste 🛒` : "Nichts Fehlendes offen ✔"); }}>
            🛒 Fehlende auf Einkaufsliste{offen > 0 ? ` (${offen})` : ""}
          </button>
          <button className="wow-btn" onClick={() => { update(einkaufInVorrat(positionen)); showToast(`Woche ${woche} in den Vorrat übernommen 📦`); }}>
            📦 Woche in Vorrat übernehmen
          </button>
          <button className="wow-btn" onClick={() => onNavigate("ernaehrung")}>Wochen-Einkauf öffnen →</button>
        </div>
        {/* 💰 Finanz-Brücke (Phase 9e): klick-getrieben, NIE automatisch (finance-Audit).
            Betrag kommt vom Kassenzettel — der Plan kennt keine Preise. */}
        <div className="red-fitness-actions" style={{ marginTop: 8 }}>
          <input
            type="text" inputMode="decimal" placeholder="Betrag CHF" aria-label="Einkaufs-Betrag in CHF"
            value={betrag} onChange={(e) => setBetrag(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") alsAusgabe(); }}
            style={{ width: 110 }}
          />
          <button className="wow-btn" onClick={alsAusgabe}>💰 Einkauf als Ausgabe buchen</button>
        </div>
      </article>

      <article className="wow-card red-fitness-card">
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 2 }}>
          {fehl.map((p) => (
            <li key={p.name} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 4px", opacity: p.fehlt > 0 ? 1 : 0.55, flexWrap: "wrap" }}>
              <span style={{ flex: 1, minWidth: 120, textDecoration: p.fehlt > 0 ? "none" : "line-through" }}>{p.name}</span>
              {p.vorhanden > 0 && (
                <span style={{ fontSize: 11.5, opacity: 0.7, whiteSpace: "nowrap" }}>Vorrat {Math.round(p.vorhanden)} {p.einheit}</span>
              )}
              <span style={{ fontSize: 13, fontWeight: 700, whiteSpace: "nowrap", color: p.fehlt > 0 ? "#dd7f6e" : undefined }}>
                {p.fehlt > 0 ? `${fmtMenge(p.fehlt)} ${p.einheit}` : "genug ✔"}
              </span>
              {p.packAnzahl != null && (
                <span style={{ fontSize: 11.5, opacity: 0.75, whiteSpace: "nowrap" }}>
                  → {p.packAnzahl} Pack à {fmtMenge(p.packGroesse ?? 0)} {p.einheit}
                </span>
              )}
            </li>
          ))}
        </ul>
      </article>
    </div>
  );
}
