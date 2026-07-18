import { useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import {
  addSemester,
  addFach,
  deleteFach,
  saveSummary,
  updateWunsch,
  updateZeugnis,
  addNote,
  NOTEN_TYPEN,
  deleteNote,
  fachSchnitt,
  fachTrend,
  neededGrade,
  zeugnisText,
  gradeColor,
  addStundenplanEintrag,
  deleteStundenplanEintrag,
  addHausaufgabe,
  toggleHausaufgabe,
  deleteHausaufgabe,
  addTodo,
  cyclePrio,
  toggleTodo,
  deleteTodo,
  addPruefung,
  deletePruefung,
  setzeFachIcon,
} from "../services/SchuleService";
import { addErinnerung } from "../../../projects/erinnerungen/services/ErinnerungenService";
import { ladeIcsHerunter } from "../../../../utils/portabel";
import { iso, fmtDate } from "../../../../utils/date";
import type { Fach } from "../../../../database/schema";
import { NotenTabelle } from "./NotenTabelle";
import { FaecherBoard } from "./FaecherBoard";
import { NotenKalender } from "./NotenKalender";
import { SemesterVergleich } from "./SemesterVergleich";
import { ZeugnisSimulator } from "./ZeugnisSimulator";

interface SchuleViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

type Mode = "faecher" | "notentabelle" | "board" | "kalender" | "stundenplan" | "hausaufgaben" | "todos" | "bericht" | "pruefungen";

const TAGE = ["Mo", "Di", "Mi", "Do", "Fr"];
const STUNDEN = [1, 2, 3, 4, 5, 6, 7, 8];
/* 500er #170: kuratierte Fach-Icons (Emoji, optional). */
const FACH_ICONS = ["📐", "📖", "🧪", "🌍", "⚡", "💻", "🏃", "🎨", "🎵", "🛠"];

/* 📈 Mini-Sparkline der Notenreihe (Notion-Rollup). Werte chronologisch. */
function NotenSparkline({ werte, farbe }: { werte: number[]; farbe: string }) {
  if (werte.length < 2) return null;
  const w = 56, h = 18, min = Math.min(...werte), max = Math.max(...werte);
  const spanne = max - min || 1;
  const punkte = werte.map((v, i) => {
    const x = (i / (werte.length - 1)) * (w - 2) + 1;
    const y = h - 1 - ((v - min) / spanne) * (h - 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
  return (
    <svg width={w} height={h} aria-hidden="true" style={{ verticalAlign: "middle" }}>
      <polyline points={punkte} fill="none" stroke={farbe} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SchuleView({ showToast }: SchuleViewProps) {
  const [db] = useDB();
  const today = iso(new Date());
  const [mode, setMode] = useState<Mode>("faecher");
  const [openFach, setOpenFach] = useState<string | null>(null);

  const faecher = db.faecher;
  const f = faecher.find((x) => x.id === openFach) || null;

  return (
    <div className="wow-view" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <AuroraBackground accent="#8fa5ae" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Learning</p>
          <h1 style={{ margin: 0 }}>🎓 Schule</h1>
        </div>
      </section>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {(["faecher", "notentabelle", "board", "kalender", "stundenplan", "hausaufgaben", "todos", "bericht", "pruefungen"] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => {
              setMode(m);
              setOpenFach(null);
            }}
            style={{ fontWeight: mode === m ? 800 : 400 }}
          >
            {m === "faecher" ? "🏆 Noten" : m === "notentabelle" ? "📋 Tabelle" : m === "board" ? "🗂 Board" : m === "kalender" ? "📅 Kalender" : m === "stundenplan" ? "🕐 Stundenplan" : m === "hausaufgaben" ? "📚 Hausaufgaben" : m === "todos" ? "✅ To-Do" : m === "bericht" ? "📊 Bericht" : "✏️ Prüfungen"}
          </button>
        ))}
      </div>

      {mode === "faecher" && !f && <FaecherListe showToast={showToast} onOpen={setOpenFach} />}
      {mode === "faecher" && f && <FachDetail fach={f} showToast={showToast} onBack={() => setOpenFach(null)} />}
      {mode === "notentabelle" && <NotenTabelle />}
      {mode === "board" && <FaecherBoard onOpen={(id) => { setMode("faecher"); setOpenFach(id); }} />}
      {mode === "kalender" && <NotenKalender />}
      {mode === "stundenplan" && <Stundenplan showToast={showToast} />}
      {mode === "hausaufgaben" && <Hausaufgaben showToast={showToast} today={today} />}
      {mode === "todos" && <Todos showToast={showToast} />}
      {mode === "bericht" && <Bericht />}
      {mode === "pruefungen" && <Pruefungen showToast={showToast} today={today} />}
    </div>
  );
}

function FaecherListe({ showToast, onOpen }: { showToast: SchuleViewProps["showToast"]; onOpen: (id: string) => void }) {
  const [db, update] = useDB();
  const [name, setName] = useState("");
  const [color, setColor] = useState("#4f5bd5");
  const [icon, setIcon] = useState("");
  const [semesterId, setSemesterId] = useState(db.semester[0]?.id || "");
  const [semName, setSemName] = useState("");
  const [semKlasse, setSemKlasse] = useState("");

  function handleAddFach() {
    if (!name.trim()) {
      showToast("Bitte Fachname eingeben.");
      return;
    }
    update(addFach(name.trim(), color, semesterId, icon));
    setName("");
  }

  function handleAddSemester() {
    if (!semName.trim()) {
      showToast("Bitte Semestername eingeben.");
      return;
    }
    update(addSemester(semName.trim(), semKlasse.trim()));
    setSemName("");
    setSemKlasse("");
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Semester</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input placeholder="Semestername" aria-label="Semestername" value={semName} onChange={(e) => setSemName(e.target.value)} />
          <input placeholder="Klasse" aria-label="Klasse" value={semKlasse} onChange={(e) => setSemKlasse(e.target.value)} />
          <button onClick={handleAddSemester}>＋ Semester</button>
        </div>
        {db.semester.length === 0 && <p>Noch keine Semester.</p>}
        {db.semester.map((s) => (
          <div key={s.id} style={{ fontSize: 13, opacity: 0.8 }}>
            {s.name} {s.klasse}
          </div>
        ))}
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Fach hinzufügen</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input placeholder="Fachname" aria-label="Fachname" value={name} onChange={(e) => setName(e.target.value)} />
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
          <select value={icon} onChange={(e) => setIcon(e.target.value)} aria-label="Fach-Icon" data-e2e="fach-icon-wahl">
            <option value="">Ohne Icon</option>
            {FACH_ICONS.map((ic) => (
              <option key={ic} value={ic}>
                {ic}
              </option>
            ))}
          </select>
          <select value={semesterId} onChange={(e) => setSemesterId(e.target.value)} aria-label="Semester">
            <option value="">Kein Semester</option>
            {db.semester.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <button onClick={handleAddFach}>＋ Fach</button>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {db.faecher.length === 0 && <p>Noch keine Fächer.</p>}
        {(() => {
          const fachKachel = (fach: Fach) => {
            const avg = fachSchnitt(fach);
            // 500er #152: Soll (Wunschnote) vs Ist farbig; #163: Karten je Fach
            const ziel = parseFloat(fach.wunschnote) || null;
            const karten = db.flashcards.filter((c) => c.fachId === fach.id).length;
            const trend = fachTrend(fach); // Notion-Rollup: Trend + Sparkline
            return (
              <div
                key={fach.id}
                onClick={() => onOpen(fach.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(fach.id); } }}
                aria-label={`Fach ${fach.name} öffnen`}
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", padding: 12, borderRadius: 10, background: "var(--panel-2)", borderLeft: `6px solid ${fach.color}`, cursor: "pointer" }}
              >
                <strong>{fach.icon ? `${fach.icon} ` : ""}{fach.name}</strong>
                <span style={{ fontSize: 13, display: "inline-flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  {trend && <NotenSparkline werte={trend.werte} farbe={fach.color} />}
                  {trend && (
                    <span title={`Trend: ${trend.richtung === "auf" ? "besser" : trend.richtung === "ab" ? "schlechter" : "stabil"} (${trend.delta >= 0 ? "+" : ""}${trend.delta.toFixed(2)})`}
                      style={{ color: trend.richtung === "auf" ? "#3fb950" : trend.richtung === "ab" ? "#e5534b" : "var(--muted-c)", fontWeight: 700 }}>
                      {trend.richtung === "auf" ? "↗" : trend.richtung === "ab" ? "↘" : "→"}
                    </span>
                  )}
                  {fach.noten.length > 0 ? `Ø ${avg.toFixed(2)} (${fach.noten.length} Noten)` : "Keine Noten"}
                  {ziel !== null && fach.noten.length > 0 && (
                    <span style={{ color: avg >= ziel ? "#3fb950" : "#f87171", fontWeight: 700 }} data-e2e="fach-ziel">
                      {" "}· Ziel {ziel} {avg >= ziel ? "✓" : `(−${(ziel - avg).toFixed(2)})`}
                    </span>
                  )}
                  {karten > 0 && <span style={{ opacity: 0.6 }} data-e2e="fach-karten"> · 🃏 {karten}</span>}
                </span>
              </div>
            );
          };
          // 500er #160: nur bei MEHREREN Semestern gruppieren — das neueste offen,
          // ältere eingeklappt im Archiv (statt alles zu mischen).
          if (db.semester.length <= 1) return db.faecher.map(fachKachel);
          const aktuell = db.semester[db.semester.length - 1];
          const alte = db.semester.slice(0, -1);
          const ohneSemester = db.faecher.filter((f) => !db.semester.some((s) => s.id === f.semesterId));
          return (
            <>
              <h4 style={{ margin: "4px 0 0" }}>{aktuell.name} {aktuell.klasse}</h4>
              {db.faecher.filter((f) => f.semesterId === aktuell.id).map(fachKachel)}
              {ohneSemester.map(fachKachel)}
              {alte.map((s) => {
                const drin = db.faecher.filter((f) => f.semesterId === s.id);
                return (
                  <details key={s.id} data-e2e="semester-archiv" style={{ border: "1px solid #e5e4e7", borderRadius: 12, padding: "8px 12px" }}>
                    <summary style={{ cursor: "pointer", fontWeight: 700 }}>📦 {s.name} {s.klasse} ({drin.length} {drin.length === 1 ? "Fach" : "Fächer"})</summary>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
                      {drin.length === 0 ? <p style={{ opacity: 0.6, fontSize: 13 }}>Keine Fächer in diesem Semester.</p> : drin.map(fachKachel)}
                    </div>
                  </details>
                );
              })}
            </>
          );
        })()}
      </div>
    </div>
  );
}

function FachDetail({ fach, showToast, onBack }: { fach: Fach; showToast: SchuleViewProps["showToast"]; onBack: () => void }) {
  const [, update] = useDB();
  const [wert, setWert] = useState("");
  const [gewichtung, setGewichtung] = useState("1");
  const [titel, setTitel] = useState("");
  const [datum, setDatum] = useState(iso(new Date()));
  const [typ, setTyp] = useState("");
  const [wunsch, setWunsch] = useState(fach.wunschnote || "");
  const [nextWeight, setNextWeight] = useState("1");
  const [zielText, setZielText] = useState(fach.zeugnisziel || "");
  const [zielAnzahl, setZielAnzahl] = useState(String(fach.zeugnisAnzahl || 3));
  const [summary, setSummary] = useState(fach.summary || "");

  const avg = fachSchnitt(fach);

  function handleAddNote() {
    const v = parseFloat(wert);
    if (!v) {
      showToast("Bitte Note eingeben.");
      return;
    }
    update(addNote(fach.id, v, parseFloat(gewichtung) || 1, titel, datum, typ));
    setWert("");
    setTitel("");
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <button onClick={onBack}>← Zurück</button>
      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0, color: fach.color }}>{fach.icon ? `${fach.icon} ` : ""}{fach.name}</h3>
        <div>Ø gewichtet: {avg ? avg.toFixed(2) : "—"}</div>
        <div>Noten: {fach.noten.length}</div>
        {/* 500er #170: Icon jederzeit änderbar */}
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 10 }} data-e2e="fach-icons">
          {FACH_ICONS.map((ic) => (
            <button
              key={ic}
              onClick={() => update(setzeFachIcon(fach.id, ic))}
              aria-pressed={fach.icon === ic}
              aria-label={`Icon ${ic} wählen`}
              style={{ fontWeight: fach.icon === ic ? 800 : 400, opacity: fach.icon === ic ? 1 : 0.6 }}
            >
              {ic}
            </button>
          ))}
          {fach.icon && <button onClick={() => update(setzeFachIcon(fach.id, ""))}>ohne Icon</button>}
        </div>
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h4 style={{ marginTop: 0 }}>Note eintragen</h4>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input type="number" step="0.1" placeholder="Note" aria-label="Note" value={wert} onChange={(e) => setWert(e.target.value)} style={{ width: 80 }} />
          <input type="number" step="0.1" placeholder="Gewichtung" aria-label="Gewichtung" value={gewichtung} onChange={(e) => setGewichtung(e.target.value)} style={{ width: 100 }} />
          <input placeholder="Titel" aria-label="Titel" value={titel} onChange={(e) => setTitel(e.target.value)} />
          <select value={typ} onChange={(e) => setTyp(e.target.value)} aria-label="Art der Note" style={{ width: "auto" }}>
            <option value="">Art …</option>
            {NOTEN_TYPEN.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <input type="date" value={datum} onChange={(e) => setDatum(e.target.value)} aria-label="Datum" />
          <button onClick={handleAddNote}>＋ Eintragen</button>
        </div>
        {fach.noten.length === 0 && <p>Noch keine Noten.</p>}
        {[...fach.noten].sort((a, b) => b.datum.localeCompare(a.datum)).map((n) => (
          <div key={n.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6 }}>
            <strong style={{ color: gradeColor(n.wert) }}>{n.wert}</strong>
            <span>{n.titel}</span>
            <span style={{ opacity: 0.7 }}>×{n.gewichtung}</span>
            <span style={{ opacity: 0.7 }}>{fmtDate(n.datum)}</span>
            <button onClick={() => update(deleteNote(fach.id, n.id))} aria-label="Note löschen" title="Note löschen">✕</button>
          </div>
        ))}
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h4 style={{ marginTop: 0 }}>🎯 Ziel-Rechner</h4>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-end", marginBottom: 12 }}>
          <label style={{ fontSize: 13, display: "flex", flexDirection: "column", gap: 4 }}>
            Zielnote (Schnitt)
            <input type="number" step="0.1" min="1" max="6" placeholder="z. B. 5" aria-label="Zielnote (Schnitt)" value={wunsch} onChange={(e) => { setWunsch(e.target.value); update(updateWunsch(fach.id, e.target.value)); }} style={{ width: 100 }} />
          </label>
          <label style={{ fontSize: 13, display: "flex", flexDirection: "column", gap: 4, flex: "1 1 220px", minWidth: 200 }}>
            Gewicht der nächsten Note: <strong>×{parseFloat(nextWeight) || 1}</strong>
            <input type="range" min="0.5" max="3" step="0.5" value={nextWeight} onChange={(e) => setNextWeight(e.target.value)} aria-label="Gewichtung der nächsten Note" style={{ width: "100%", accentColor: "#c9a76a" }} />
          </label>
        </div>
        {wunsch.trim() !== "" && (() => {
          const ziel = parseFloat(wunsch);
          const gew = parseFloat(nextWeight) || 1;
          if (!isFinite(ziel)) return null;
          const n = neededGrade(fach, ziel, gew);
          if (n === null) return null;
          const erreicht = n < 1;
          const unmoeglich = n > 6;
          const farbe = erreicht ? "#3fb950" : unmoeglich ? "#b5675f" : "#c9a76a";
          return (
            <div data-e2e="ziel-rechner" style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 14px", borderRadius: 12, background: "var(--panel-2)", borderLeft: `4px solid ${farbe}` }}>
              <div style={{ fontSize: 32, fontWeight: 800, color: farbe, lineHeight: 1, minWidth: 52, textAlign: "center" }} data-e2e="ziel-rechner-note">
                {erreicht ? "✓" : unmoeglich ? "✕" : n.toFixed(2)}
              </div>
              <div style={{ fontSize: 13.5 }}>
                {erreicht
                  ? `Ziel ${ziel.toFixed(1)} ist bereits erreicht — schon eine minimale nächste Note (Gewicht ×${gew}) hält den Schnitt.`
                  : unmoeglich
                    ? `Ziel ${ziel.toFixed(1)} ist mit einer Note (Gewicht ×${gew}) nicht mehr erreichbar. Erhöhe das Gewicht oder plane mehrere Noten ein.`
                    : `Du brauchst mindestens eine ${n.toFixed(2)} in der nächsten Prüfung (Gewicht ×${gew}), um den Schnitt ${ziel.toFixed(1)} zu erreichen.`}
              </div>
            </div>
          );
        })()}
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h4 style={{ marginTop: 0 }}>📜 Zeugnis-Ziel</h4>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input type="number" step="0.1" placeholder="Zeugnisziel" aria-label="Zeugnisziel" value={zielText} onChange={(e) => setZielText(e.target.value)} style={{ width: 100 }} />
          <input type="number" placeholder="Anzahl Noten" aria-label="Anzahl Noten" value={zielAnzahl} onChange={(e) => setZielAnzahl(e.target.value)} style={{ width: 120 }} />
          <button onClick={() => update(updateZeugnis(fach.id, zielText, parseInt(zielAnzahl) || 3))}>Speichern</button>
        </div>
        {fach.zeugnisziel && <div>{zeugnisText(fach)}</div>}
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h4 style={{ marginTop: 0 }}>Zusammenfassung</h4>
        <textarea value={summary} onChange={(e) => { setSummary(e.target.value); update(saveSummary(fach.id, e.target.value)); }} rows={3} style={{ width: "100%" }} aria-label="Zusammenfassung" />
      </div>

      <button
        onClick={() => {
          if (window.confirm(`Fach "${fach.name}" wirklich löschen?`)) {
            update(deleteFach(fach.id));
            onBack();
          }
        }}
      >
        Fach löschen
      </button>
    </div>
  );
}

function Stundenplan({ showToast }: { showToast: SchuleViewProps["showToast"] }) {
  const [db, update] = useDB();
  const [name, setName] = useState("");
  const [raum, setRaum] = useState("");
  const [lehrer, setLehrer] = useState("");
  const [color, setColor] = useState("#4f5bd5");
  const [tag, setTag] = useState(0);
  const [stunde, setStunde] = useState(1);

  function handleAdd() {
    if (!name.trim()) {
      showToast("Bitte Fachname eingeben.");
      return;
    }
    update(addStundenplanEintrag(tag, stunde, name.trim(), raum.trim(), lehrer.trim(), color));
    setName("");
    setRaum("");
    setLehrer("");
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Eintrag hinzufügen</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <select value={tag} onChange={(e) => setTag(parseInt(e.target.value))} aria-label="Wochentag">
            {TAGE.map((t, i) => (
              <option key={t} value={i}>
                {t}
              </option>
            ))}
          </select>
          <select value={stunde} onChange={(e) => setStunde(parseInt(e.target.value))} aria-label="Stunde">
            {STUNDEN.map((s) => (
              <option key={s} value={s}>
                {s}. Stunde
              </option>
            ))}
          </select>
          <input placeholder="Fach" aria-label="Fach" value={name} onChange={(e) => setName(e.target.value)} />
          <input placeholder="Raum" aria-label="Raum" value={raum} onChange={(e) => setRaum(e.target.value)} />
          <input placeholder="Lehrer" aria-label="Lehrer" value={lehrer} onChange={(e) => setLehrer(e.target.value)} />
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
          <button onClick={handleAdd}>＋ Eintragen</button>
        </div>
      </div>

      {TAGE.map((t, ti) => {
        const einträge = db.stundenplan.filter((s) => s.tag === ti).sort((a, b) => a.stunde - b.stunde);
        // 500er #155: aktuellen Tag hervorheben + „jetzt"-Marker an der laufenden
        // Stunde (grobe Annahme: Stunde n beginnt ca. 7+n Uhr — deshalb ≈).
        const jetzt = new Date();
        const istHeute = (jetzt.getDay() + 6) % 7 === ti;
        const stundeJetzt = jetzt.getHours() - 7;
        return (
          <div
            key={t}
            data-e2e={istHeute ? "stundenplan-heute" : undefined}
            style={{ border: istHeute ? "2px solid var(--accent-c, #4f5bd5)" : "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}
          >
            <h4 style={{ marginTop: 0 }}>{t}{istHeute && <span style={{ marginLeft: 8, fontSize: 12, fontWeight: 800, color: "var(--accent-c, #4f5bd5)" }}>· heute</span>}</h4>
            {einträge.length === 0 && <p style={{ opacity: 0.6, fontSize: 13 }}>Keine Einträge.</p>}
            {einträge.map((s) => (
              <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6, borderLeft: `6px solid ${s.color}` }}>
                <span>{s.stunde}. Stunde</span>
                <strong>{s.name}</strong>
                <span style={{ opacity: 0.7 }}>{s.raum}</span>
                <span style={{ opacity: 0.7 }}>{s.lehrer}</span>
                {istHeute && s.stunde === stundeJetzt && <span data-e2e="jetzt-marker" style={{ color: "var(--accent-c, #4f5bd5)", fontWeight: 800, fontSize: 12 }}>◀ jetzt ≈</span>}
                <button onClick={() => update(deleteStundenplanEintrag(s.tag, s.stunde))} aria-label="Eintrag löschen" title="Eintrag löschen">✕</button>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

function Hausaufgaben({ showToast, today }: { showToast: SchuleViewProps["showToast"]; today: string }) {
  const [db, update] = useDB();
  const [titel, setTitel] = useState("");
  const [fachId, setFachId] = useState(db.faecher[0]?.id || "");
  const [faellig, setFaellig] = useState(today);

  function handleAdd() {
    if (!titel.trim()) {
      showToast("Bitte Titel eingeben.");
      return;
    }
    update(addHausaufgabe(titel.trim(), fachId, faellig));
    setTitel("");
  }

  function fachName(id: string) {
    return db.faecher.find((f) => f.id === id)?.name || "—";
  }

  // Offene Hausaufgaben nach Fälligkeit sortiert (dringendste zuerst; ohne Datum ans Ende).
  const offen = db.hausaufgaben.filter((h) => !h.done)
    .sort((a, b) => (a.faellig || "9999").localeCompare(b.faellig || "9999"));
  const erledigt = db.hausaufgaben.filter((h) => h.done);
  const pct = db.hausaufgaben.length ? Math.round((erledigt.length / db.hausaufgaben.length) * 100) : 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Hausaufgabe hinzufügen</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input placeholder="Titel" aria-label="Titel" value={titel} onChange={(e) => setTitel(e.target.value)} />
          <select value={fachId} onChange={(e) => setFachId(e.target.value)} aria-label="Fach">
            <option value="">Kein Fach</option>
            {db.faecher.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
          <input type="date" value={faellig} onChange={(e) => setFaellig(e.target.value)} aria-label="Fällig am" />
          <button onClick={handleAdd}>＋ Eintragen</button>
        </div>
        {db.hausaufgaben.length > 0 && (
          <div style={{ height: 10, borderRadius: 99, background: "var(--panel-2)", marginTop: 10 }}>
            <div style={{ height: "100%", width: `${pct}%`, borderRadius: 99, background: "#22c55e" }} />
          </div>
        )}
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h4 style={{ marginTop: 0 }}>Offen</h4>
        {offen.length === 0 && <p>Keine offenen Hausaufgaben.</p>}
        {offen.map((h) => {
          const ueberfaellig = h.faellig && h.faellig < today;
          // Relativer Fälligkeits-Hinweis (heute/morgen/in N Tagen/überfällig).
          const tage = h.faellig ? Math.round((new Date(`${h.faellig}T00:00`).getTime() - new Date(`${today}T00:00`).getTime()) / 86400000) : null;
          const relText = tage === null ? "" : tage < 0 ? "überfällig" : tage === 0 ? "heute" : tage === 1 ? "morgen" : `in ${tage} T`;
          return (
            <div key={h.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, padding: 8, borderRadius: 10, background: ueberfaellig ? "rgba(229,83,75,.18)" : "var(--panel-2)", marginBottom: 6 }}>
              <input type="checkbox" checked={h.done} onChange={() => update(toggleHausaufgabe(h.id))} />
              <strong style={{ flex: 1 }}>{h.titel}</strong>
              <span style={{ opacity: 0.7 }}>{fachName(h.fachId)}</span>
              {relText && <span style={{ fontSize: 11, padding: "1px 7px", borderRadius: 99, whiteSpace: "nowrap", background: ueberfaellig ? "rgba(181,103,95,.22)" : tage === 0 ? "rgba(201,167,106,.2)" : "var(--panel)", color: ueberfaellig ? "#b5675f" : tage === 0 ? "#c9a76a" : "var(--muted-c)", fontWeight: 600 }}>{relText}</span>}
              <span style={{ opacity: 0.7, color: ueberfaellig ? "#b5675f" : undefined }}>{fmtDate(h.faellig)}</span>
              <button onClick={() => update(deleteHausaufgabe(h.id))} aria-label="Hausaufgabe löschen" title="Hausaufgabe löschen">✕</button>
            </div>
          );
        })}
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h4 style={{ marginTop: 0 }}>Erledigt</h4>
        {erledigt.length === 0 && <p>Noch nichts erledigt.</p>}
        {erledigt.map((h) => (
          <div key={h.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6, opacity: 0.6 }}>
            <input type="checkbox" checked={h.done} onChange={() => update(toggleHausaufgabe(h.id))} />
            <strong style={{ textDecoration: "line-through" }}>{h.titel}</strong>
            <span>{fachName(h.fachId)}</span>
            <button onClick={() => update(deleteHausaufgabe(h.id))} aria-label="Hausaufgabe löschen" title="Hausaufgabe löschen">✕</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Todos({ showToast }: { showToast: SchuleViewProps["showToast"] }) {
  const [db, update] = useDB();
  const [text, setText] = useState("");
  const [prio, setPrio] = useState<"hoch" | "mittel" | "niedrig">("mittel");

  function handleAdd() {
    if (!text.trim()) {
      showToast("Bitte Text eingeben.");
      return;
    }
    update(addTodo(text.trim(), prio));
    setText("");
  }

  const prioOrder = { hoch: 0, mittel: 1, niedrig: 2 };
  const sorted = [...db.todos].sort((a, b) => prioOrder[a.prio] - prioOrder[b.prio]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>To-Do hinzufügen</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input placeholder="Text" aria-label="Text" value={text} onChange={(e) => setText(e.target.value)} />
          <select value={prio} onChange={(e) => setPrio(e.target.value as typeof prio)} aria-label="Priorität">
            <option value="hoch">Hoch</option>
            <option value="mittel">Mittel</option>
            <option value="niedrig">Niedrig</option>
          </select>
          <button onClick={handleAdd}>＋ Eintragen</button>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {sorted.length === 0 && <p>Noch keine To-Dos.</p>}
        {sorted.map((t) => (
          <div key={t.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 8, borderRadius: 10, background: "var(--panel-2)", opacity: t.done ? 0.6 : 1 }}>
            <input type="checkbox" checked={t.done} onChange={() => update(toggleTodo(t.id))} />
            <span style={{ textDecoration: t.done ? "line-through" : undefined }}>{t.text}</span>
            <button onClick={() => update(cyclePrio(t.id))}>{t.prio === "hoch" ? "🔴 Hoch" : t.prio === "mittel" ? "🟡 Mittel" : "🟢 Niedrig"}</button>
            <button onClick={() => update(deleteTodo(t.id))} aria-label="To-Do löschen" title="To-Do löschen">✕</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Bericht() {
  const [db] = useDB();
  const withAvg = db.faecher.map((f) => ({ f, avg: fachSchnitt(f) })).filter((x) => x.f.noten.length > 0);
  const gesamt = withAvg.length ? withAvg.reduce((s, x) => s + x.avg, 0) / withAvg.length : 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Gesamtdurchschnitt</h3>
        <div style={{ fontSize: 28, fontWeight: 800, color: gradeColor(gesamt) }}>{gesamt ? gesamt.toFixed(2) : "—"}</div>
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Fächer</h3>
        {withAvg.length === 0 && <p>Noch keine Noten erfasst.</p>}
        {withAvg.map(({ f, avg }) => (
          <div key={f.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6, borderLeft: `6px solid ${f.color}` }}>
            <strong>{f.name}</strong>
            <span style={{ color: gradeColor(avg), fontWeight: 700 }}>{avg.toFixed(2)}</span>
            <span style={{ opacity: 0.7 }}>{f.noten.length} Noten</span>
          </div>
        ))}
      </div>

      <ZeugnisSimulator />
      <SemesterVergleich />
    </div>
  );
}

function Pruefungen({ showToast, today }: { showToast: SchuleViewProps["showToast"]; today: string }) {
  const [db, update] = useDB();
  const [fachId, setFachId] = useState(db.faecher[0]?.id || "");
  const [titel, setTitel] = useState("");
  const [date, setDate] = useState(today);
  const [gew, setGew] = useState("1");

  function handleAdd() {
    if (!date) {
      showToast("Bitte Datum wählen.");
      return;
    }
    update(addPruefung(fachId, titel.trim(), date, parseFloat(gew) || 1));
    // 500er #161: automatisch ans Ergebnis-Nachtragen erinnern (Folgetag 18:00).
    if (date >= today) {
      const plus1 = new Date(`${date}T12:00`);
      plus1.setDate(plus1.getDate() + 1);
      update(addErinnerung(`🎓 Prüfungs-Ergebnis nachtragen: ${titel.trim() || fachName(fachId)}`, iso(plus1), "18:00", "einmal"));
      showToast("Prüfung angelegt — Erinnerung fürs Ergebnis am Folgetag gesetzt.");
    } else {
      showToast("Prüfung angelegt.");
    }
    setTitel("");
  }

  function fachName(id: string) {
    return db.faecher.find((f) => f.id === id)?.name || "—";
  }

  const up = [...db.pruefungen].filter((p) => p.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const past = [...db.pruefungen].filter((p) => p.date < today).sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Prüfung hinzufügen</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <select value={fachId} onChange={(e) => setFachId(e.target.value)} aria-label="Fach">
            <option value="">Kein Fach</option>
            {db.faecher.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
          <input placeholder="Titel" aria-label="Titel" value={titel} onChange={(e) => setTitel(e.target.value)} />
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Datum" />
          <input type="number" step="0.1" placeholder="Gewichtung" aria-label="Gewichtung" value={gew} onChange={(e) => setGew(e.target.value)} style={{ width: 100 }} />
          <button onClick={handleAdd}>＋ Hinzufügen</button>
        </div>
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <h4 style={{ margin: 0 }}>Anstehend</h4>
          {/* 500er #164: Prüfungen als .ics in den Handy-/PC-Kalender */}
          {up.length > 0 && (
            <button
              data-e2e="pruefung-ics"
              onClick={() => ladeIcsHerunter("pruefungen.ics", up.map((p) => ({ title: `🎓 ${p.titel || "Prüfung"} · ${fachName(p.fachId)}`, date: p.date })))}
            >
              ⬇️ .ics
            </button>
          )}
        </div>
        {up.length === 0 && <p>Keine anstehenden Prüfungen.</p>}
        {up.map((p) => (
          <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6 }}>
            <strong>{p.titel || "Prüfung"}</strong>
            <span style={{ opacity: 0.7 }}>{fachName(p.fachId)}</span>
            <span style={{ opacity: 0.7 }}>{fmtDate(p.date)}</span>
            <button
              aria-label="Prüfung löschen"
              title="Prüfung löschen"
              onClick={() => {
                if (window.confirm("Prüfung löschen?")) update(deletePruefung(p.id));
              }}
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h4 style={{ marginTop: 0 }}>Vergangen</h4>
        {past.length === 0 && <p>Keine vergangenen Prüfungen.</p>}
        {past.map((p) => (
          <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6, opacity: 0.7 }}>
            <strong>{p.titel || "Prüfung"}</strong>
            <span>{fachName(p.fachId)}</span>
            <span>{fmtDate(p.date)}</span>
            <button
              aria-label="Prüfung löschen"
              title="Prüfung löschen"
              onClick={() => {
                if (window.confirm("Prüfung löschen?")) update(deletePruefung(p.id));
              }}
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
