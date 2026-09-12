import { useState } from "react";
import { GesundheitWoche } from "./GesundheitWoche";
import { GesundheitTabelle } from "./GesundheitTabelle";
import { SymptomTagebuch } from "./SymptomTagebuch";
import { ArztTermineKarte } from "./ArztTermineKarte";
import { DehnpausenTimer } from "./DehnpausenTimer";
import { SchlafScoreKorrelation } from "./SchlafScoreKorrelation";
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
  calcBMI,
  setSchritte,
  schritteHeute,
  leseMedikamente,
  addMedikament,
  aenderMedikamentVorrat,
  deleteMedikament,
  medikamentReichtBis,
} from "../services/GesundheitService";
import { WASSER_ZIEL_ML } from "../services/GesundheitKonstanten";
import { addErinnerung } from "../../../projects/erinnerungen/services/ErinnerungenService";
import { addZiel } from "../../../projects/ziele/services/ZieleService";
import { iso, fmtDate } from "../../../../utils/date";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";

interface GesundheitViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

export function GesundheitView({ showToast }: GesundheitViewProps) {
  const [db, update] = useDB();
  const today = iso(new Date());
  const g = db.gesundheit;
  // Additive Notion-Ansicht: Erfassen (bestehend) ⇆ Tabelle (neu, rein lesend).
  const [ansicht, setAnsicht] = useState<"erfassen" | "tabelle">("erfassen");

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
  // 500er #280: Medikamenten-Formular
  const [mediName, setMediName] = useState("");
  const [mediDosis, setMediDosis] = useState("");
  const [mediVorrat, setMediVorrat] = useState("");
  const [mediProTag, setMediProTag] = useState("1");
  const medikamente = leseMedikamente(db);

  const wasserHeute = g.wasser.filter((w) => w.date === today).reduce((s, w) => s + w.ml, 0);
  const wpct = Math.min(100, (wasserHeute / WASSER_ZIEL_ML) * 100);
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
        </div>
      </section>

      {/* Ansichts-Umschalter: Erfassen (bestehend) ⇆ Tabelle (Notion-artig, neu) */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {(["erfassen", "tabelle"] as const).map((m) => (
          <button
            key={m}
            onClick={() => setAnsicht(m)}
            aria-pressed={ansicht === m}
            style={{ fontWeight: ansicht === m ? 800 : 400 }}
          >
            {m === "erfassen" ? "✍️ Erfassen" : "📋 Tabelle"}
          </button>
        ))}
      </div>

      {ansicht === "tabelle" && <GesundheitTabelle />}

      {ansicht === "erfassen" && (
      <>
      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h2 style={{ marginTop: 0 }}>
          💧 Wasser heute — {wasserHeute} ml / {WASSER_ZIEL_ML} ml ({Math.round(wpct)}%)
        </h2>
        <div role="progressbar" aria-valuenow={Math.round(wpct)} aria-valuemin={0} aria-valuemax={100} aria-label="Wasserziel heute" style={{ height: 14, borderRadius: 99, background: "var(--panel-2)", marginBottom: 10 }}>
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
          {/* 500er #295: Hydration-Erinnerung opt-in übers bestehende Erinnerungs-System */}
          <button
            data-e2e="wasser-erinnerung"
            onClick={() => {
              if (db.erinnerungen.some((e) => !e.erledigt && e.text.includes("Wasser trinken"))) {
                showToast("⏰ Wasser-Erinnerung existiert schon.");
                return;
              }
              update(addErinnerung("💧 Wasser trinken", today, "10:00", "taeglich"));
              showToast("⏰ Tägliche Wasser-Erinnerung um 10:00 angelegt.");
            }}
          >
            ⏰ Erinnerung
          </button>
        </div>
        {streak > 0 && (
          <div style={{ marginTop: 8, fontSize: 12, color: "var(--red-ink-gut)", fontWeight: 600 }}>
            🔥 {streak} Tag{streak === 1 ? "" : "e"} Streak
          </div>
        )}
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
          <input type="number" placeholder="Größe (cm)" aria-label="Größe in cm" value={groesse} onChange={(e) => setGroesse(e.target.value)} />
          <input type="number" step="0.1" placeholder="Gewicht (kg)" aria-label="Gewicht in kg" value={bmiGewicht} onChange={(e) => setBmiGewicht(e.target.value)} />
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
          <input type="date" value={gewDate} onChange={(e) => setGewDate(e.target.value)} aria-label="Datum (Gewicht)" />
          <input type="number" step="0.1" placeholder="72.5" aria-label="Gewicht" value={gewVal} onChange={(e) => setGewVal(e.target.value)} />
          <button onClick={handleAddGewicht}>＋ Eintragen</button>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 12, opacity: 0.7 }}>🎯 Zielgewicht:</span>
          <input
            type="number"
            step="0.5"
            placeholder="Ziel kg"
            aria-label="Zielgewicht"
            value={zielInput}
            onChange={(e) => {
              setZielInput(e.target.value);
              update(setGewichtZiel(parseFloat(e.target.value) || null));
            }}
            style={{ width: 100 }}
          />
          {/* 500er #292: Gesundheitsziel mit dem Ziele-Modul verknüpfen */}
          {!!g.gewichtZiel && (
            <button
              data-e2e="gewicht-als-ziel"
              onClick={() => {
                const txt = `Gewicht ${g.gewichtZiel} kg erreichen`;
                if (db.ziele.some((z) => z.txt === txt && z.pct < 100)) {
                  showToast("🎯 Dieses Ziel existiert schon im Ziele-Modul.");
                  return;
                }
                update(addZiel({ txt, kat: "Gesundheit", frist: "", pct: 0, milestonesText: "" }));
                showToast("🎯 Ziel im Ziele-Modul angelegt.");
              }}
            >
              🎯 Als Ziel übernehmen
            </button>
          )}
        </div>
        {letzteGew.length === 0 && <p>Noch keine Einträge.</p>}
        {letzteGew.slice(0, 7).map((e) => (
          <div key={e.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6 }}>
            <strong>{e.kg} kg</strong>
            <span style={{ opacity: 0.7 }}>{fmtDate(e.date)}</span>
            <button onClick={() => update(deleteGewicht(e.id))} aria-label="Löschen" title="Löschen">✕</button>
          </div>
        ))}
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>😴 Schlaf</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input type="date" value={schlafDate} onChange={(e) => setSchlafDate(e.target.value)} aria-label="Datum (Schlaf)" />
          <input type="time" value={schlafEin} onChange={(e) => setSchlafEin(e.target.value)} aria-label="Zubettgeh-Zeit" />
          <input type="time" value={schlafAuf} onChange={(e) => setSchlafAuf(e.target.value)} aria-label="Aufwach-Zeit" />
          <select value={schlafQual} onChange={(e) => setSchlafQual(e.target.value)} aria-label="Schlafqualität">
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
            <button onClick={() => update(deleteSchlaf(s.id))} aria-label="Löschen" title="Löschen">✕</button>
          </div>
        ))}
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>❤️ Blutdruck</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input type="date" value={bpDate} onChange={(e) => setBpDate(e.target.value)} aria-label="Datum (Blutdruck)" />
          <input type="number" placeholder="Systolisch" aria-label="Systolisch" value={bpSys} onChange={(e) => setBpSys(e.target.value)} />
          <input type="number" placeholder="Diastolisch" aria-label="Diastolisch" value={bpDia} onChange={(e) => setBpDia(e.target.value)} />
          <input type="number" placeholder="Puls" aria-label="Puls" value={bpPuls} onChange={(e) => setBpPuls(e.target.value)} />
          <button onClick={handleAddBlutdruck}>＋ Eintragen</button>
        </div>
        {letzterBP.length === 0 && <p>Noch keine Einträge.</p>}
        {letzterBP.slice(0, 5).map((b) => {
          const high = b.sys >= 140 || b.dia >= 90;
          const warn = !high && (b.sys >= 130 || b.dia >= 85);
          const kat = high ? "🔴 Hoch" : warn ? "🟡 Grenzwertig" : "🟢 Normal";
          return (
            <div key={b.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6 }}>
              <strong>
                {b.sys}/{b.dia} mmHg
              </strong>
              {b.puls ? <span>{b.puls} bpm</span> : <span />}
              <span>{kat}</span>
              <span style={{ opacity: 0.7 }}>{fmtDate(b.date)}</span>
              <button onClick={() => update(deleteBlutdruck(b.id))} aria-label="Löschen" title="Löschen">✕</button>
            </div>
          );
        })}
      </div>

      {/* 💊 Medikamente (500er #280): Vorrat-Zähler + „reicht bis" */}
      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }} data-e2e="medi-karte">
        <h3 style={{ marginTop: 0 }}>💊 Medikamente</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input placeholder="Name" aria-label="Name" value={mediName} onChange={(e) => setMediName(e.target.value)} style={{ width: 140 }} />
          <input placeholder="Dosis (z. B. 1-0-1)" aria-label="Dosis" value={mediDosis} onChange={(e) => setMediDosis(e.target.value)} style={{ width: 130 }} />
          <input type="number" placeholder="Vorrat (Stück)" value={mediVorrat} onChange={(e) => setMediVorrat(e.target.value)} style={{ width: 120 }} aria-label="Vorrat" />
          <input type="number" step="0.5" placeholder="pro Tag" value={mediProTag} onChange={(e) => setMediProTag(e.target.value)} style={{ width: 90 }} aria-label="Verbrauch pro Tag" />
          <button
            data-e2e="medi-add"
            onClick={() => {
              if (!mediName.trim()) { showToast("Bitte Medikamenten-Name eingeben."); return; }
              update(addMedikament(mediName.trim(), mediDosis.trim(), parseFloat(mediVorrat) || 0, parseFloat(mediProTag) || 0));
              setMediName(""); setMediDosis(""); setMediVorrat("");
            }}
          >
            ＋ Eintragen
          </button>
        </div>
        {medikamente.length === 0 && <p style={{ opacity: 0.6, fontSize: 13 }}>Keine Medikamente erfasst.</p>}
        {medikamente.map((m) => {
          const bis = medikamentReichtBis(m);
          const tage = m.proTag > 0 ? Math.floor(m.vorrat / m.proTag) : null;
          const knapp = tage !== null && tage <= 7;
          return (
            <div key={m.id} style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6 }} data-e2e="medi-zeile">
              <div style={{ flex: 1, minWidth: 140 }}>
                <strong>{m.name}</strong>{m.dosis && <span style={{ opacity: 0.7 }}> · {m.dosis}</span>}
                <div style={{ fontSize: 12, opacity: 0.75 }}>
                  Vorrat: {m.vorrat} Stück
                  {bis && (
                    <span style={{ color: knapp ? "var(--red-ink-schlecht)" : "var(--red-ink-gut)", fontWeight: 600 }} data-e2e="medi-reicht">
                      {" "}· reicht bis {fmtDate(bis)}{knapp ? " ⚠️" : ""}
                    </span>
                  )}
                </div>
              </div>
              <button onClick={() => update(aenderMedikamentVorrat(m.id, -1))} aria-label="Eine Einnahme abziehen" data-e2e="medi-minus">−1</button>
              <button onClick={() => update(aenderMedikamentVorrat(m.id, 30))} aria-label="30 Stück nachfüllen">+30</button>
              <button onClick={() => { if (window.confirm(`„${m.name}" löschen?`)) update(deleteMedikament(m.id)); }} aria-label="Medikament löschen" title="Medikament löschen">✕</button>
            </div>
          );
        })}
      </div>

      {/* Team-Apps-Integration (500er #281/#286/#284): additive Vorsorge-Panels */}
      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
        <SymptomTagebuch />
        <ArztTermineKarte showToast={showToast} />
        <DehnpausenTimer />
      </div>

      <SchlafScoreKorrelation db={db} />

      <GesundheitWoche db={db} />
      </>
      )}
    </div>
  );
}
