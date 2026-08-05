import { useMemo } from "react";
import { useDB } from "../../../../hooks/useDB";
import { leseFitness } from "../services/FitnessState";
import { heute, dfmt } from "../../ernaehrung/services/ErnaehrungService";
import { MEAL_PREP, PLAN_META } from "../../ernaehrung/data/ernaehrungsplan";
import {
  naechsterPrepTag, sessionFuer, letzteOffeneSession, aufgabenVon, fortschritt,
  starteSession, toggleAufgabe, entferneSession, prepInKalender, neuePrepSlots, kommendeSlots,
} from "../services/FitnessMealPrepService";
import type { FitnessViewProps } from "./FitnessViewProps";

export default function FitnessPrepView({ showToast, onNavigate }: FitnessViewProps) {
  const [db, update] = useDB();
  const fitness = useMemo(() => leseFitness(db), [db]);
  const heuteDatum = heute();

  const naechster = useMemo(() => naechsterPrepTag(heuteDatum), [heuteDatum]);
  // Aktive Session: die des nächsten Prep-Tags ODER eine noch offene ältere
  // (gestern angefangen → heute weiter abhaken/entfernen können).
  const session = (naechster && sessionFuer(fitness, naechster.datum)) || letzteOffeneSession(fitness);
  const tasks = session ? aufgabenVon(fitness, session.id) : [];
  const prog = session ? fortschritt(fitness, session.id) : null;
  const offeneSlots = useMemo(() => neuePrepSlots(db, heuteDatum).length, [db, heuteDatum]);
  const slotsMoeglich = useMemo(() => kommendeSlots(heuteDatum).length > 0, [heuteDatum]);
  const istHeute = naechster?.datum === heuteDatum;
  const startbar = naechster && !sessionFuer(fitness, naechster.datum);

  const vergangene = useMemo(
    () => fitness.mealPrepSessions
      .filter((s) => s.id !== session?.id)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 6),
    [fitness, session],
  );
  const taeglich = MEAL_PREP.find((p) => p.zeitpunkt === "Täglich");

  return (
    <div className="red-fitness-view-grid">
      <article className="wow-card red-fitness-card">
        <header className="red-fitness-card-heading">
          <div>
            <p className="red-fitness-eyebrow">Meal Prep</p>
            <h2 id="fitness-view-heading">
              {naechster
                ? istHeute
                  ? "Heute ist Prep-Tag 🧑‍🍳"
                  : `Nächster Prep-Tag: ${dfmt(naechster.datum)}`
                : "Meal Prep"}
            </h2>
          </div>
        </header>
        {naechster ? (
          <p className="red-fitness-note">
            Kocht für {naechster.zeile.fuerTage} — Sonntag und Mittwoch vorkochen,
            kalte Toppings getrennt halten.
          </p>
        ) : (
          <p className="red-fitness-note">
            Keine anstehenden Prep-Tage: Der Ernährungsplan läuft vom{" "}
            {dfmt(PLAN_META.start)} bis {dfmt(PLAN_META.ende)} — außerhalb dieses
            Zeitraums plant RED keine Sessions.
          </p>
        )}
        <div className="red-fitness-actions" style={{ marginTop: 8 }}>
          {startbar && (
            <button className="wow-btn" onClick={() => { update(starteSession(naechster.datum)); showToast(`Prep-Session ${dfmt(naechster.datum)} gestartet 🧑‍🍳`); }}>
              ▶ Session starten
            </button>
          )}
          {slotsMoeglich && (
            <button
              className="wow-btn"
              onClick={() => {
                update(prepInKalender(heuteDatum));
                showToast(
                  offeneSlots === 1
                    ? "1 wöchentlicher Prep-Termin im Kalender 📆"
                    : offeneSlots > 1
                      ? `${offeneSlots} wöchentliche Prep-Termine im Kalender 📆`
                      : "Prep-Termine stehen schon im Kalender ✔",
                );
              }}
            >
              📆 Prep-Termine in den Kalender{offeneSlots > 0 ? ` (${offeneSlots})` : ""}
            </button>
          )}
          <button className="wow-btn" onClick={() => onNavigate("ernaehrung")}>Ernährungsplan öffnen →</button>
        </div>
      </article>

      {session && (
        <article className="wow-card red-fitness-card">
          <header className="red-fitness-card-heading">
            <div>
              <p className="red-fitness-eyebrow">{session.zeitpunkt} · {dfmt(session.date)}</p>
              <h3 style={{ margin: 0 }}>Checkliste {session.abgeschlossen ? "✅" : ""}</h3>
            </div>
            {prog && (
              <span style={{ fontSize: 13, fontWeight: 700, whiteSpace: "nowrap" }}>{prog.done}/{prog.total}</span>
            )}
          </header>
          {prog && (
            <div
              className="red-fitness-progress"
              role="progressbar" aria-valuenow={prog.prozent} aria-valuemin={0} aria-valuemax={100}
              aria-label="Prep-Fortschritt"
              aria-valuetext={`${prog.done} von ${prog.total} Aufgaben erledigt`}
              style={{ margin: "6px 0 10px" }}
            >
              <span style={{ width: `${prog.prozent}%` }} />
            </div>
          )}
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 4 }}>
            {tasks.map((t) => (
              <li key={t.id}>
                <label style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "5px 2px", cursor: "pointer", opacity: t.done ? 0.55 : 1 }}>
                  <input type="checkbox" checked={t.done} onChange={() => update(toggleAufgabe(t.id))} style={{ marginTop: 3 }} />
                  <span style={{ fontSize: 13.5, textDecoration: t.done ? "line-through" : "none" }}>{t.text}</span>
                </label>
              </li>
            ))}
          </ul>
          {session.fuerTage.length > 0 && (
            <p className="red-fitness-note" style={{ marginTop: 8 }}>
              Vorbereitet für: {session.fuerTage.map((d) => dfmt(d)).join(" · ")}
            </p>
          )}
          <div className="red-fitness-actions">
            <button
              className="wow-btn"
              onClick={() => { update(entferneSession(session.id)); showToast("Prep-Session entfernt"); }}
              aria-label="Prep-Session entfernen"
            >
              🗑 Session entfernen
            </button>
          </div>
        </article>
      )}

      {taeglich && (
        <article className="wow-card red-fitness-card">
          <header className="red-fitness-card-heading">
            <div>
              <p className="red-fitness-eyebrow">Täglich</p>
              <h3 style={{ margin: 0 }}>Makro-Finisher</h3>
            </div>
          </header>
          <p className="red-fitness-note">{taeglich.gemuese} — {taeglich.ablauf}</p>
        </article>
      )}

      {vergangene.length > 0 && (
        <article className="wow-card red-fitness-card">
          <header className="red-fitness-card-heading">
            <div>
              <p className="red-fitness-eyebrow">Verlauf</p>
              <h3 style={{ margin: 0 }}>Letzte Sessions</h3>
            </div>
          </header>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 2 }}>
            {vergangene.map((s) => {
              const p = fortschritt(fitness, s.id);
              return (
                <li key={s.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 4px", flexWrap: "wrap" }}>
                  <span style={{ flex: 1, minWidth: 140 }}>{dfmt(s.date)} · {s.zeitpunkt}</span>
                  <span style={{ fontSize: 12.5, opacity: 0.75, whiteSpace: "nowrap" }}>
                    {s.abgeschlossen ? "✅ abgeschlossen" : `${p.done}/${p.total} erledigt`}
                  </span>
                  {!s.abgeschlossen && (
                    <button
                      className="wow-btn"
                      style={{ fontSize: 11.5, padding: "2px 8px" }}
                      onClick={() => { update(entferneSession(s.id)); showToast("Prep-Session entfernt"); }}
                      aria-label={`Prep-Session vom ${dfmt(s.date)} entfernen`}
                    >
                      🗑
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </article>
      )}
    </div>
  );
}
