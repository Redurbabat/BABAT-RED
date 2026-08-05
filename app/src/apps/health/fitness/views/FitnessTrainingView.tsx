import { useMemo, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { fmtDate, iso } from "../../../../utils/date";
import { leseFitness } from "../services/FitnessState";
import { gymWochenStatistik } from "../../gym/services/GymService";
import { planUebungIds } from "../../gym/data/trainingsplaene";
import {
  planVorschlag, zuletztTrainiert, persoenlicheRekorde, trainingsTagHinweis, uebungName,
  belegteTrainingstage, trainingInKalender, trainingAusKalender, kalenderFilterAktiv,
  WOCHENTAGE, WOCHENTAG_LANG,
} from "../services/FitnessTrainingService";
import type { FitnessViewProps } from "./FitnessViewProps";

export default function FitnessTrainingView({ showToast, onNavigate }: FitnessViewProps) {
  const [db, update] = useDB();
  const fitness = useMemo(() => leseFitness(db), [db]);
  const [gewaehlt, setGewaehlt] = useState<number[]>([]);

  const plan = useMemo(() => planVorschlag(db), [db]);
  const letztes = useMemo(() => zuletztTrainiert(db), [db]);
  const woche = useMemo(() => gymWochenStatistik(db), [db]);
  const rekorde = useMemo(() => persoenlicheRekorde(db, 5), [db]);
  const hinweis = useMemo(() => trainingsTagHinweis(db, fitness), [db, fitness]);
  const belegt = useMemo(() => belegteTrainingstage(db), [db]);
  const neueTage = gewaehlt.filter((wd) => !belegt.has(wd));

  const toggleTag = (wd: number) =>
    setGewaehlt((g) => (g.includes(wd) ? g.filter((x) => x !== wd) : [...g, wd]));

  return (
    <div className="red-fitness-view-grid">
      <article className="wow-card red-fitness-card">
        <header className="red-fitness-card-heading">
          <div>
            <p className="red-fitness-eyebrow">Training</p>
            <h2 id="fitness-view-heading">Nächste Einheit: {plan.name}</h2>
          </div>
        </header>
        <p className="red-fitness-note">
          {plan.fokus} · {plan.dauer} · {planUebungIds(plan).length} Übungen — {plan.beschreibung}
          {letztes && <> Zuletzt trainiert: <strong>{letztes.vorTagen === 0 ? "heute" : `vor ${letztes.vorTagen} Tag${letztes.vorTagen === 1 ? "" : "en"}`}</strong> ({fmtDate(letztes.datum)}).</>}
        </p>
        <div className="red-fitness-actions" style={{ marginTop: 6 }}>
          <button className="wow-btn primary" onClick={() => onNavigate("gym")}>🏋️ Im RED Gym loggen →</button>
          <button className="wow-btn" onClick={() => onNavigate("kraftrechner")}>🧮 Kraft-Rechner (1RM)</button>
        </div>
      </article>

      <article className="wow-card red-fitness-card">
        <header className="red-fitness-card-heading">
          <div>
            <p className="red-fitness-eyebrow">Diese Woche</p>
            <h3 style={{ margin: 0 }}>Volumen & Einheiten</h3>
          </div>
        </header>
        <p className="red-fitness-note">
          <strong>{woche.einheiten}</strong> Einheiten · <strong>{woche.saetze}</strong> Sätze ·{" "}
          <strong>{woche.volumen.toLocaleString("de-CH")}</strong> kg Volumen (7 Tage).
        </p>
        {hinweis && (
          <p className="red-fitness-note">
            {hinweis.istTrainingstag ? "💪 Heute ist Trainingstag — Protein im Blick:" : "Heute:"}{" "}
            <strong>{hinweis.proteinIst}/{hinweis.proteinZiel} g Protein</strong> ·{" "}
            {hinweis.kcalIst}/{hinweis.kcalZiel} kcal.
          </p>
        )}
      </article>

      {rekorde.length > 0 && (
        <article className="wow-card red-fitness-card">
          <header className="red-fitness-card-heading">
            <div>
              <p className="red-fitness-eyebrow">Bestwerte</p>
              <h3 style={{ margin: 0 }}>Persönliche Rekorde</h3>
            </div>
          </header>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 2 }}>
            {rekorde.map((r) => (
              <li key={r.uebungId} style={{ display: "flex", alignItems: "center", gap: 10, padding: "5px 4px", flexWrap: "wrap" }}>
                <span style={{ flex: 1, minWidth: 140 }}>{r.name}</span>
                <span style={{ fontSize: 13, fontWeight: 700, whiteSpace: "nowrap" }}>
                  {r.gewicht > 0 ? `${r.gewicht} kg × ${r.wdh}` : `${r.wdh} Wdh`}
                </span>
                {r.einRm > 0 && (
                  <span style={{ fontSize: 12, opacity: 0.75, whiteSpace: "nowrap" }}>≈ 1RM {r.einRm} kg</span>
                )}
                <span style={{ fontSize: 11.5, opacity: 0.6, whiteSpace: "nowrap" }}>{fmtDate(r.datum)}</span>
              </li>
            ))}
          </ul>
        </article>
      )}

      <article className="wow-card red-fitness-card">
        <header className="red-fitness-card-heading">
          <div>
            <p className="red-fitness-eyebrow">Routine</p>
            <h3 style={{ margin: 0 }}>Feste Trainingstage</h3>
          </div>
        </header>
        <p className="red-fitness-note">
          Wähle Wochentage — RED legt je Tag EINEN wöchentlichen Kalender-Termin an
          (editier- und löschbar). Eingeplante Tage sind markiert, Klick entfernt sie wieder.
        </p>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
          {[1, 2, 3, 4, 5, 6, 0].map((wd) => {
            const istBelegt = belegt.has(wd);
            const aktiv = gewaehlt.includes(wd);
            return (
              <button
                key={wd}
                onClick={() => {
                  if (istBelegt) {
                    if (!window.confirm(`${WOCHENTAG_LANG[wd]}-Training aus dem Kalender entfernen? Eigene Anpassungen am Termin gehen verloren.`)) return;
                    update(trainingAusKalender(wd));
                    showToast(`${WOCHENTAGE[wd]}-Training aus dem Kalender entfernt`);
                  } else {
                    toggleTag(wd);
                  }
                }}
                aria-pressed={istBelegt || aktiv}
                aria-label={
                  istBelegt
                    ? `${WOCHENTAG_LANG[wd]} — eingeplant, Klick entfernt den wöchentlichen Kalender-Termin`
                    : aktiv
                      ? `${WOCHENTAG_LANG[wd]} — ausgewählt, Klick wählt ab`
                      : `${WOCHENTAG_LANG[wd]} als Trainingstag auswählen`
                }
                title={istBelegt ? "Eingeplant — klicken zum Entfernen" : aktiv ? "Ausgewählt" : "Auswählen"}
                style={{
                  fontSize: 13, fontWeight: istBelegt || aktiv ? 800 : 500,
                  padding: "6px 12px", borderRadius: 20,
                  outline: istBelegt ? "1px solid #dd7f6e" : aktiv ? "1px dashed #dd7f6e" : "none",
                  background: istBelegt ? "rgba(221,127,110,0.18)" : aktiv ? "rgba(221,127,110,0.08)" : "transparent",
                }}
              >
                {istBelegt ? "✓ " : ""}{WOCHENTAGE[wd]}
              </button>
            );
          })}
        </div>
        {neueTage.length > 0 && (
          <div className="red-fitness-actions" style={{ marginTop: 8 }}>
            <button
              className="wow-btn"
              onClick={() => {
                update(trainingInKalender(neueTage, iso(new Date())));
                const filterHinweis = kalenderFilterAktiv() ? " — im Kalender ggf. den Kategorie-Chip „🏋️ Training“ aktivieren" : "";
                showToast((neueTage.length === 1 ? "1 wöchentlicher Trainingstag im Kalender 📆" : `${neueTage.length} wöchentliche Trainingstage im Kalender 📆`) + filterHinweis);
                setGewaehlt([]);
              }}
            >
              📆 {neueTage.length === 1 ? "Trainingstag" : `${neueTage.length} Trainingstage`} in den Kalender
            </button>
          </div>
        )}
      </article>

      <article className="wow-card red-fitness-card">
        <header className="red-fitness-card-heading">
          <div>
            <p className="red-fitness-eyebrow">Plan-Katalog</p>
            <h3 style={{ margin: 0 }}>Übungen der nächsten Einheit</h3>
          </div>
        </header>
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 2 }}>
          {planUebungIds(plan).map((id) => (
            <li key={id} style={{ padding: "4px 2px", fontSize: 13.5 }}>{uebungName(id)}</li>
          ))}
        </ul>
      </article>
    </div>
  );
}
