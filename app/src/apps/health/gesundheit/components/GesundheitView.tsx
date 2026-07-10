import { useState } from "react";
import { GesundheitWoche } from "./GesundheitWoche";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import {
  addWasser,
  resetWasser,
  wasserStreak,
  addGewicht,
  deleteGewicht,
  setGewichtZiel,
  addSchlaf,
  deleteSchlaf,
  schlafStunden,
  addBlutdruck,
  deleteBlutdruck,
  blutdruckKategorie,
  calcBMI,
  setSchritte,
  schritteHeute,
  istRehaAktiv,
  setzeRehaModus,
  beendeRehaModus,
  zielFaktor,
} from "../services/GesundheitService";
import { addErinnerung } from "../../../projects/erinnerungen/services/ErinnerungenService";
import { addZiel } from "../../../projects/ziele/services/ZieleService";
import { SchlafScoreKorrelation } from "./SchlafScoreKorrelation";
import { DehnpausenTimer } from "./DehnpausenTimer";
import { MedikamenteKarte } from "./MedikamenteKarte";
import { SymptomTagebuch } from "./SymptomTagebuch";
import { ArztTermineKarte } from "./ArztTermineKarte";
import { BlutdruckVerlauf } from "./BlutdruckVerlauf";
import { iso, fmtDate } from "../../../../utils/date";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";

interface GesundheitViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

const WASSER_ZIEL = 2000;

export function GesundheitView({ showToast }: GesundheitViewProps) {
  const [db, update] = useDB();
  const today = iso(new Date());
  const g = db.gesundheit;

  const [groesse, setGroesse] = useState(String(g.groesse || ""));
  const [bmiGewicht, setBmiGewicht] = useState("");
  const [gewDate, setGewDate] = useState(today);
  const [gewVal, setGewVal] = useState("");
  const [zielInput, setZielInput] = useState(String(g.gewichtZiel || ""));
  const [schlafDate, setSchlafDate] = useState(today);
  const [schlafEin, setSchlafEin] = useState("23:00");
  const [schlafAuf, setSchlafAuf] = useState("07:00");
  const [schlafQual, setSchlafQual] = useState("3");
  const [schritteInput, setSchritteInput] = useState("");
  const [bpDate, setBpDate] = useState(today);
  const [bpSys, setBpSys] = useState("");
  const [bpDia, setBpDia] = useState("");
  const [bpPuls, setBpPuls] = useState("");

  // Kur/Reha-Modus (500er #300): Ziele temporär auf 75 % reduziert
  const reha = istRehaAktiv(db);
  const wasserZiel = Math.round(WASSER_ZIEL * zielFaktor(db));
  const wasserHeute = g.wasser.filter((w) => w.date === today).reduce((s, w) => s + w.ml, 0);
  const wpct = Math.min(100, (wasserHeute / wasserZiel) * 100);
  const streak = wasserStreak(db);

  const letzteGew = [...g.gewicht].sort((a, b) => b.date.localeCompare(a.date));
  const letzterSc = [...g.schlaf].sort((a, b) => b.date.localeCompare(a.date));
  const letzterBP = [...g.blutdruck].sort((a, b) => b.date.localeCompare(a.date));

  const bmi = calcBMI(parseFloat(groesse) || 0, parseFloat(bmiGewicht) || letzteGew[0]?.kg || 0);

  function handleAddGewicht() {
    const v = parseFloat(gewVal);
    if (!v) {
      showToast("Bitte Gewicht eingeben.");
      return;
    }
    update(addGewicht(v, gewDate));
    setGewVal("");
  }

  function handleAddSchlaf() {
    if (!schlafEin || !schlafAuf) {
      showToast("Bitte Einschlaf- und Aufwachzeit eingeben.");
      return;
    }
    update(addSchlaf(schlafDate, schlafEin, schlafAuf, parseInt(schlafQual)));
  }

  function handleAddBlutdruck() {
    const sys = parseInt(bpSys);
    const dia = parseInt(bpDia);
    if (!sys || !dia) {
      showToast("Bitte Systolisch und Diastolisch eingeben.");
      return;
    }
    update(addBlutdruck(bpDate, sys, dia, parseInt(bpPuls) || 0));
    setBpSys("");
    setBpDia("");
    setBpPuls("");
  }

  return (
    <div className="wow-view" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <AuroraBackground accent="#34d399" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Health · Body</p>
          <h1>💪 Gesundheit</h1>
          <p>Wasser, Gewicht/BMI, Schlaf und Blutdruck — deine Werte im Blick.</p>
          {/* Kur/Reha-Modus (500er #300) */}
          {reha ? (
            <div style={{ fontSize: 12.5 }}>
              🌿 <strong>Kur/Reha-Modus aktiv</strong> (bis {fmtDate(g.reha!.bis)}) — Ziele auf 75 % reduziert.{" "}
              <button style={{ fontSize: 12 }} onClick={() => update(beendeRehaModus())}>Beenden</button>
            </div>
          ) : (
            <button
              style={{ fontSize: 12 }}
              title="Krank, Kur oder Reha? Ziele für einen Zeitraum auf 75 % reduzieren — Streaks bleiben fair."
              onClick={() => {
                const bis = window.prompt("Kur/Reha-Modus bis (JJJJ-MM-TT):", iso(new Date(Date.now() + 14 * 86400000)));
                if (!bis) return;
                update(setzeRehaModus(today, bis));
                showToast("🌿 Kur/Reha-Modus aktiviert — gute Besserung!");
              }}
            >🌿 Kur/Reha-Modus</button>
          )}
        </div>
      </section>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>
          💧 Wasser heute — {wasserHeute} ml / {wasserZiel} ml ({Math.round(wpct)}%){reha ? " 🌿" : ""}
        </h3>
        <div style={{ height: 14, borderRadius: 99, background: "var(--panel-2)", marginBottom: 10 }}>
          <div style={{ height: "100%", width: `${wpct}%`, borderRadius: 99, background: wpct >= 100 ? "#22c55e" : "#06b6d4" }} />
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {[150, 250, 330, 500].map((ml) => (
            <button key={ml} onClick={() => update(addWasser(ml))}>
              💧 +{ml} ml
            </button>
          ))}
          <button
            onClick={() => {
              if (window.confirm("Wasser für heute zurücksetzen?")) update(resetWasser());
            }}
          >
            Reset
          </button>
        </div>
        {streak > 0 && (
          <div style={{ marginTop: 8, fontSize: 12, color: "#22c55e", fontWeight: 600 }}>
            🔥 {streak} Tag{streak === 1 ? "" : "e"} Streak
          </div>
        )}
        {/* Hydration-Erinnerung opt-in (500er #295) — nutzt die bestehenden Erinnerungen. */}
        <button
          style={{ marginTop: 8, fontSize: 12 }}
          title="Tägliche Trink-Erinnerung um 10:00 anlegen (Erinnerungen-Modul)"
          onClick={() => {
            update(addErinnerung("💧 Wasser trinken — Tagesziel im Blick behalten!", today, "10:00", "taeglich"));
            showToast("⏰ Tägliche Trink-Erinnerung um 10:00 angelegt.");
          }}
        >⏰ Tägliche Erinnerung</button>
      </div>

      {/* 500er #297: Schritte manuell (Handy ablesen — der Trend reicht, bewusst kein Sensor) */}
      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }} data-e2e="schritte-karte">
        <h3 style={{ marginTop: 0 }}>🚶 Schritte heute — {schritteHeute(db).toLocaleString("de-CH")}</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <input inputMode="numeric" placeholder="z. B. 8500" value={schritteInput}
            onChange={(e) => setSchritteInput(e.target.value)} aria-label="Schritte heute" style={{ width: 120 }} />
          <button onClick={() => {
            const n = parseInt(schritteInput);
            if (!n && n !== 0) { showToast("Bitte Schrittzahl eingeben."); return; }
            update(setSchritte(n));
            setSchritteInput("");
          }} data-e2e="schritte-speichern">💾 Speichern</button>
          <span style={{ fontSize: 12, opacity: 0.6 }}>Vom Handy ablesen — 1 Wert pro Tag, der Trend zählt.</span>
        </div>
        {(g.schritte?.length ?? 0) > 1 && (
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 8, fontSize: 12, opacity: 0.75 }}>
            {[...(g.schritte ?? [])].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7).map((s) => (
              <span key={s.date}>{fmtDate(s.date)}: {s.n.toLocaleString("de-CH")}</span>
            ))}
          </div>
        )}
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>🧮 BMI-Rechner</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input type="number" placeholder="Größe (cm)" value={groesse} onChange={(e) => setGroesse(e.target.value)} />
          <input type="number" step="0.1" placeholder="Gewicht (kg)" value={bmiGewicht} onChange={(e) => setBmiGewicht(e.target.value)} />
        </div>
        {bmi && (
          <div style={{ fontWeight: 700 }}>
            BMI: {bmi.bmi} ({bmi.kategorie})
          </div>
        )}
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>⚖️ Gewicht</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input type="date" value={gewDate} onChange={(e) => setGewDate(e.target.value)} />
          <input type="number" step="0.1" placeholder="72.5" value={gewVal} onChange={(e) => setGewVal(e.target.value)} />
          <button onClick={handleAddGewicht}>＋ Eintragen</button>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 12, opacity: 0.7 }}>🎯 Zielgewicht:</span>
          <input
            type="number"
            step="0.5"
            placeholder="Ziel kg"
            value={zielInput}
            onChange={(e) => {
              setZielInput(e.target.value);
              update(setGewichtZiel(parseFloat(e.target.value) || null));
            }}
            style={{ width: 100 }}
          />
          {/* Gesundheitsziel ↔ Ziele-Modul (500er #292) */}
          {g.gewichtZiel ? (
            <button
              style={{ fontSize: 12 }}
              title="Zielgewicht als richtiges Ziel im Ziele-Modul anlegen"
              onClick={() => {
                update(addZiel({
                  txt: `Zielgewicht ${g.gewichtZiel} kg erreichen`,
                  kat: "Gesundheit",
                  frist: "",
                  pct: 0,
                  milestonesText: "",
                  warum: "Gesundheit & Wohlbefinden — angelegt aus dem Gesundheit-Modul",
                }));
                showToast("🎯 Ziel im Ziele-Modul angelegt.");
              }}
            >→ Als Ziel anlegen</button>
          ) : null}
        </div>
        {letzteGew.length === 0 && <p>Noch keine Einträge.</p>}
        {letzteGew.slice(0, 7).map((e) => (
          <div key={e.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6 }}>
            <strong>{e.kg} kg</strong>
            <span style={{ opacity: 0.7 }}>{fmtDate(e.date)}</span>
            <button onClick={() => update(deleteGewicht(e.id))}>✕</button>
          </div>
        ))}
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>😴 Schlaf</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input type="date" value={schlafDate} onChange={(e) => setSchlafDate(e.target.value)} />
          <input type="time" value={schlafEin} onChange={(e) => setSchlafEin(e.target.value)} />
          <input type="time" value={schlafAuf} onChange={(e) => setSchlafAuf(e.target.value)} />
          <select value={schlafQual} onChange={(e) => setSchlafQual(e.target.value)}>
            <option value="5">😴 Top</option>
            <option value="4">😊 Gut</option>
            <option value="3">😐 OK</option>
            <option value="2">😪 Schlecht</option>
            <option value="1">😵 Sehr schlecht</option>
          </select>
          <button onClick={handleAddSchlaf}>＋ Eintragen</button>
        </div>
        {letzterSc.length === 0 && <p>Noch keine Einträge.</p>}
        {letzterSc.slice(0, 5).map((s) => (
          <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6 }}>
            <span>
              {s.ein}–{s.auf}
            </span>
            <span style={{ fontWeight: 700 }}>{schlafStunden(s).toFixed(1)} h</span>
            <span style={{ opacity: 0.7 }}>{fmtDate(s.date)}</span>
            <button onClick={() => update(deleteSchlaf(s.id))}>✕</button>
          </div>
        ))}
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>❤️ Blutdruck</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input type="date" value={bpDate} onChange={(e) => setBpDate(e.target.value)} />
          <input type="number" placeholder="Systolisch" value={bpSys} onChange={(e) => setBpSys(e.target.value)} />
          <input type="number" placeholder="Diastolisch" value={bpDia} onChange={(e) => setBpDia(e.target.value)} />
          <input type="number" placeholder="Puls" value={bpPuls} onChange={(e) => setBpPuls(e.target.value)} />
          <button onClick={handleAddBlutdruck}>＋ Eintragen</button>
        </div>
        {letzterBP.length === 0 && <p>Noch keine Einträge.</p>}
        {letzterBP.slice(0, 5).map((b) => {
          // WHO/ESC-Einstufung (500er #278) — EINE Quelle: blutdruckKategorie()
          const kat = blutdruckKategorie(b.sys, b.dia);
          return (
            <div key={b.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6 }}>
              <strong>
                {b.sys}/{b.dia} mmHg
              </strong>
              {b.puls ? <span>{b.puls} bpm</span> : <span />}
              <span style={{ color: kat.farbe }}>{kat.ampel} {kat.label}</span>
              <span style={{ opacity: 0.7 }}>{fmtDate(b.date)}</span>
              <button onClick={() => update(deleteBlutdruck(b.id))}>✕</button>
            </div>
          );
        })}
        {letzterBP.length > 0 && (
          <div style={{ fontSize: 11, color: "var(--muted-c)" }}>
            Einstufung nach WHO/ESC-Richtwerten (Erwachsene, Ruhe) — keine Diagnose.
          </div>
        )}
        <BlutdruckVerlauf db={db} />
      </div>

      <MedikamenteKarte showToast={showToast} />
      <SymptomTagebuch />
      <ArztTermineKarte showToast={showToast} />
      <DehnpausenTimer />

      <GesundheitWoche db={db} />
      <SchlafScoreKorrelation db={db} />
    </div>
  );
}
