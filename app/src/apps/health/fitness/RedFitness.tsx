import { useMemo, useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { iso } from "../../../utils/date";
import { leseFitness, aktivesZiel } from "./services/FitnessState";
import { makroSumme, prozent, fettImBand } from "./calculations/FitnessMakroService";
import { letztesGewicht, wasserHeuteMl } from "./services/FitnessGesundheitAdapter";

/* ============================================================
 * 🏋️ RED Fitness — Dach-Modul (Phase 2: Navigation + Shell).
 *
 * EIN Tab `fitness` (health-Domäne) mit internem Ansichten-Umschalter
 * (Muster RedErnaehrung). Nutzt die Phase-1-Datenschicht (leseFitness +
 * Makro-Logik + Gesundheits-Adapter) und rahmt/verlinkt bestehende Bereiche
 * (Ernährungsplan, Körper, Gym), statt sie zu doppeln. Native Ansichten
 * (Verzehr-Log, Vorrat, Training …) folgen in den Phasen 3–8.
 * ============================================================ */

const AKZENT = "#dd7f6e";
type Ansicht =
  | "heute" | "ernaehrung" | "plan" | "rezepte" | "einkauf"
  | "vorrat" | "prep" | "fortschritt" | "training" | "settings";

const ANSICHT_KEY = "redOs.fitnessAnsicht";
function leseAnsicht(): Ansicht {
  try {
    const v = localStorage.getItem(ANSICHT_KEY);
    return (v as Ansicht) || "heute";
  } catch {
    return "heute";
  }
}

const WOCHENTAG = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const TABS: [Ansicht, string][] = [
  ["heute", "🎯 Heute"], ["ernaehrung", "🍽 Ernährung"], ["plan", "📆 Plan"], ["rezepte", "🍳 Rezepte"],
  ["einkauf", "🛒 Einkauf"], ["vorrat", "📦 Vorrat"], ["prep", "🧑‍🍳 Meal Prep"], ["fortschritt", "📈 Fortschritt"],
  ["training", "💪 Training"], ["settings", "⚙️ Einstellungen"],
];

export function RedFitness({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const [ansicht, setAnsichtState] = useState<Ansicht>(leseAnsicht);
  const setAnsicht = (a: Ansicht) => {
    setAnsichtState(a);
    try { localStorage.setItem(ANSICHT_KEY, a); } catch { /* voll */ }
  };

  const f = useMemo(() => leseFitness(db), [db]);
  const ziel = aktivesZiel(f);
  const heuteDatum = iso(new Date());
  const istHeute = useMemo(
    () => makroSumme(f.mealEntries.filter((e) => e.date === heuteDatum)),
    [f, heuteDatum],
  );
  const gewicht = letztesGewicht(db);
  const wasserMl = wasserHeuteMl(db);

  const chip = (aktiv: boolean): React.CSSProperties => ({
    fontSize: 12.5, fontWeight: aktiv ? 800 : 500, padding: "5px 12px", borderRadius: 20,
    opacity: aktiv ? 1 : 0.75, outline: aktiv ? `1px solid ${AKZENT}` : "none",
    background: aktiv ? "rgba(221,127,110,0.14)" : "transparent",
  });

  const MakroBalken = ({ label, ist, ziel: z, einheit, band }: { label: string; ist: number; ziel: number; einheit: string; band?: boolean }) => {
    const pct = Math.min(100, Math.max(0, Math.round(prozent(ist, z))));
    const imBand = band ? fettImBand(ist, ziel.fettMinG, ziel.fettMaxG) : true;
    return (
      <div style={{ flex: "1 1 130px", minWidth: 120 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 3 }}>
          <span style={{ opacity: 0.75 }}>{label}</span>
          <span><strong>{Math.round(ist)}</strong>/{Math.round(z)} {einheit}{band && !imBand ? " ⚠️" : ""}</span>
        </div>
        <div role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${label} ${pct}%`}
          style={{ height: 7, borderRadius: 20, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
          <div style={{ width: `${pct}%`, height: "100%", background: AKZENT, borderRadius: 20 }} />
        </div>
      </div>
    );
  };

  const Platzhalter = ({ titel, text, ziel: zielTab, cta }: { titel: string; text: string; ziel?: TabId; cta?: string }) => (
    <div className="wow-card" style={{ padding: 14, display: "grid", gap: 8 }}>
      <strong style={{ fontSize: 14 }}>{titel}</strong>
      <div style={{ fontSize: 12.5, opacity: 0.8 }}>{text}</div>
      {zielTab && <div><button className="wow-btn" onClick={() => onNavigate(zielTab)}>{cta ?? "Öffnen"} →</button></div>}
    </div>
  );

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 820, margin: "0 auto", padding: "4px 2px 28px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🏋️ RED Fitness</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Ernährung · Meal Prep · Vorrat · Fortschritt · Training — dein Fitness-Dach mit Ziel <strong>{ziel.kcal} kcal</strong> / {ziel.proteinG} g Protein
          </div>
        </div>

        <div style={{ display: "flex", gap: 6, marginBottom: 14, flexWrap: "wrap" }}>
          {TABS.map(([a, l]) => (
            <button key={a} onClick={() => setAnsicht(a)} aria-pressed={ansicht === a} style={chip(ansicht === a)}>{l}</button>
          ))}
        </div>

        {ansicht === "heute" && (
          <div style={{ display: "grid", gap: 12 }}>
            <div className="wow-card" style={{ padding: 14 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
                <strong style={{ fontSize: 16 }}>{WOCHENTAG[new Date().getDay()]}</strong>
                <span style={{ fontSize: 12.5, padding: "2px 9px", borderRadius: 20, background: "rgba(221,127,110,0.16)", color: AKZENT, fontWeight: 700 }}>Ziel: {ziel.name}</span>
              </div>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <MakroBalken label="Kalorien" ist={istHeute.kcal} ziel={ziel.kcal} einheit="kcal" />
                <MakroBalken label="Protein" ist={istHeute.proteinG} ziel={ziel.proteinG} einheit="g" />
                <MakroBalken label="Kohlenhydrate" ist={istHeute.khG} ziel={ziel.khG} einheit="g" />
                <MakroBalken label="Fett" ist={istHeute.fettG} ziel={ziel.fettG} einheit="g" band />
              </div>
              <div style={{ fontSize: 11.5, opacity: 0.6, marginTop: 8 }}>
                Ist-Werte aus deinem Verzehr-Log (Erfassung folgt in Phase 3). Fett-Zielband {ziel.fettMinG}–{ziel.fettMaxG} g.
              </div>
            </div>

            <div className="wow-card" style={{ padding: 12, display: "flex", gap: 16, flexWrap: "wrap" }}>
              <div><div style={{ fontSize: 11, opacity: 0.65 }}>💧 Wasser heute</div><strong>{wasserMl} / {ziel.wasserZielMl} ml</strong></div>
              <div><div style={{ fontSize: 11, opacity: 0.65 }}>⚖️ Gewicht</div><strong>{gewicht != null ? `${gewicht} kg` : "—"}</strong></div>
            </div>

            <div className="wow-card" style={{ padding: 12, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: 12.5, opacity: 0.75, marginRight: 4 }}>Schnellzugriff:</span>
              <button className="wow-btn" onClick={() => onNavigate("ernaehrung")}>🍽 Ernährungsplan</button>
              <button className="wow-btn" onClick={() => onNavigate("koerper")}>🩺 Körper &amp; Gewicht</button>
              <button className="wow-btn" onClick={() => onNavigate("gym")}>💪 Gym</button>
            </div>
          </div>
        )}

        {ansicht === "ernaehrung" && (
          <Platzhalter titel="🍽 Ernährung" text="Der 4000-kcal-Ernährungsplan (Heute/Woche/Alle Tage/Rezepte/Einkauf/Meal Prep) läuft im bestehenden Bereich RED Ernährungsplan. RED Fitness rahmt ihn — kein Doppel." ziel="ernaehrung" cta="Zum Ernährungsplan" />
        )}
        {ansicht === "plan" && (
          <Platzhalter titel="📆 Plan" text="14-Tage-Zyklus, Kalenderzuordnung bis 31.12.2026 und Meal-Prep-Rhythmus stehen im Ernährungsplan. Eigene Planinstanzen/Ersatz-Logik folgen in Phase 4." ziel="ernaehrung" cta="Plan öffnen" />
        )}
        {ansicht === "rezepte" && (
          <Platzhalter titel="🍳 Rezepte" text="Die Rezept-Bibliothek des Plans liegt im Ernährungsplan und in RED Rezepte. Native Rezept-Verwaltung mit rechenbaren Makros folgt in Phase 3/4." ziel="rezepte" cta="Zu RED Rezepte" />
        )}
        {ansicht === "einkauf" && (
          <Platzhalter titel="🛒 Einkauf" text="Wochen-Einkaufslisten (Woche A/B) mit Häkchen und Übernahme sind im Ernährungsplan aktiv. „Das fehlt noch“ mit Vorrats-Abzug + Packungsrundung folgt in Phase 5." ziel="ernaehrung" cta="Einkauf öffnen" />
        )}
        {ansicht === "vorrat" && (
          <Platzhalter titel="📦 Vorrat" text="Vorratshaltung (was ist zu Hause) mit Mindestbestand, Ablauf und Transaktions-Historie — die Datenschicht steht (Phase 1), die Ansicht folgt in Phase 5." />
        )}
        {ansicht === "prep" && (
          <Platzhalter titel="🧑‍🍳 Meal Prep" text="Der Meal-Prep-Rhythmus (So + Mi) mit Aufgabenblock läuft im Ernährungsplan. Sessions mit Timer/Etiketten/Vorrats-Update folgen in Phase 6." ziel="ernaehrung" cta="Meal Prep öffnen" />
        )}
        {ansicht === "fortschritt" && (
          <Platzhalter titel="📈 Fortschritt" text="Gewicht, Wasser, Schlaf und Blutdruck kommen aus deinem Gesundheits-Bereich (eine Quelle der Wahrheit). Körpermaße, Fortschrittsfotos und Diagramme folgen in Phase 7." ziel="koerper" cta="Zu Körper & Gesundheit" />
        )}
        {ansicht === "training" && (
          <Platzhalter titel="💪 Training" text="Kraft-Logs und Rechner laufen im RED Gym. Trainingspläne, Workouts und Volumen-Auswertung binden wir in Phase 8 direkt ein — ohne den Gym-Store zu doppeln." ziel="gym" cta="Zu RED Gym" />
        )}
        {ansicht === "settings" && (
          <div style={{ display: "grid", gap: 10 }}>
            <div className="wow-card" style={{ padding: 14, display: "grid", gap: 6 }}>
              <strong style={{ fontSize: 14 }}>⚙️ Aktives Ziel</strong>
              <div style={{ fontSize: 12.5, opacity: 0.85 }}>
                {ziel.name}: <strong>{ziel.kcal} kcal</strong> · {ziel.proteinG} g Protein · {ziel.khG} g KH · {ziel.fettG} g Fett (Band {ziel.fettMinG}–{ziel.fettMaxG}) · {ziel.wasserZielMl} ml Wasser
              </div>
              <div style={{ fontSize: 11.5, opacity: 0.6 }}>Einheiten: {f.settings.einheitGewicht} / {f.settings.einheitVolumen}. Kalender-Übernahme: {f.settings.kalenderAuto ? "auto" : "manuell"}. KI-Freigabe: {f.settings.kiFreigabe ? "an" : "aus (Standard)"}.</div>
              <div style={{ fontSize: 11.5, opacity: 0.6 }}>Ziele/Einheiten bearbeitbar ab Phase 3. Fitnessdaten sind lokal &amp; KI-tabu ohne ausdrückliche Freigabe.</div>
            </div>
            <div><button className="wow-btn" onClick={() => showToast("Einstellungen folgen in Phase 3 🏗️")}>Bearbeiten (folgt)</button></div>
          </div>
        )}
      </div>
    </div>
  );
}
