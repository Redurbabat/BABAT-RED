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
  deleteNote,
  fachSchnitt,
  wunschText,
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
} from "../services/SchuleService";
import { iso, fmtDate } from "../../../../utils/date";
import type { Fach } from "../../../../database/schema";

interface SchuleViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

type Mode = "faecher" | "stundenplan" | "hausaufgaben" | "todos" | "bericht" | "pruefungen";

const TAGE = ["Mo", "Di", "Mi", "Do", "Fr"];
const STUNDEN = [1, 2, 3, 4, 5, 6, 7, 8];

export function SchuleView({ showToast }: SchuleViewProps) {
  const [db] = useDB();
  const today = iso(new Date());
  const [mode, setMode] = useState<Mode>("faecher");
  const [openFach, setOpenFach] = useState<string | null>(null);

  const faecher = db.faecher;
  const f = faecher.find((x) => x.id === openFach) || null;

  return (
    <div className="wow-view" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <AuroraBackground accent="#67e8f9" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Learning</p>
          <h1 style={{ margin: 0 }}>🎓 Schule</h1>
        </div>
      </section>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {(["faecher", "stundenplan", "hausaufgaben", "todos", "bericht", "pruefungen"] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => {
              setMode(m);
              setOpenFach(null);
            }}
            style={{ fontWeight: mode === m ? 800 : 400 }}
          >
            {m === "faecher" ? "🏆 Noten" : m === "stundenplan" ? "🕐 Stundenplan" : m === "hausaufgaben" ? "📚 Hausaufgaben" : m === "todos" ? "✅ To-Do" : m === "bericht" ? "📊 Bericht" : "✏️ Prüfungen"}
          </button>
        ))}
      </div>

      {mode === "faecher" && !f && <FaecherListe showToast={showToast} onOpen={setOpenFach} />}
      {mode === "faecher" && f && <FachDetail fach={f} showToast={showToast} onBack={() => setOpenFach(null)} />}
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
  const [semesterId, setSemesterId] = useState(db.semester[0]?.id || "");
  const [semName, setSemName] = useState("");
  const [semKlasse, setSemKlasse] = useState("");

  function handleAddFach() {
    if (!name.trim()) {
      showToast("Bitte Fachname eingeben.");
      return;
    }
    update(addFach(name.trim(), color, semesterId));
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
          <input placeholder="Semestername" value={semName} onChange={(e) => setSemName(e.target.value)} />
          <input placeholder="Klasse" value={semKlasse} onChange={(e) => setSemKlasse(e.target.value)} />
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
          <input placeholder="Fachname" value={name} onChange={(e) => setName(e.target.value)} />
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
          <select value={semesterId} onChange={(e) => setSemesterId(e.target.value)}>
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
        {db.faecher.map((fach) => {
          const avg = fachSchnitt(fach);
          // 500er #152: Soll (Wunschnote) vs Ist farbig; #163: Karten je Fach
          const ziel = parseFloat(fach.wunschnote) || null;
          const karten = db.flashcards.filter((c) => c.fachId === fach.id).length;
          return (
            <div
              key={fach.id}
              onClick={() => onOpen(fach.id)}
              style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", padding: 12, borderRadius: 10, background: "var(--panel-2)", borderLeft: `6px solid ${fach.color}`, cursor: "pointer" }}
            >
              <strong>{fach.name}</strong>
              <span style={{ fontSize: 13 }}>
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
        })}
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
    update(addNote(fach.id, v, parseFloat(gewichtung) || 1, titel, datum));
    setWert("");
    setTitel("");
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <button onClick={onBack}>← Zurück</button>
      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0, color: fach.color }}>{fach.name}</h3>
        <div>Ø gewichtet: {avg ? avg.toFixed(2) : "—"}</div>
        <div>Noten: {fach.noten.length}</div>
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h4 style={{ marginTop: 0 }}>Note eintragen</h4>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input type="number" step="0.1" placeholder="Note" value={wert} onChange={(e) => setWert(e.target.value)} style={{ width: 80 }} />
          <input type="number" step="0.1" placeholder="Gewichtung" value={gewichtung} onChange={(e) => setGewichtung(e.target.value)} style={{ width: 100 }} />
          <input placeholder="Titel" value={titel} onChange={(e) => setTitel(e.target.value)} />
          <input type="date" value={datum} onChange={(e) => setDatum(e.target.value)} />
          <button onClick={handleAddNote}>＋ Eintragen</button>
        </div>
        {fach.noten.length === 0 && <p>Noch keine Noten.</p>}
        {[...fach.noten].sort((a, b) => b.datum.localeCompare(a.datum)).map((n) => (
          <div key={n.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6 }}>
            <strong style={{ color: gradeColor(n.wert) }}>{n.wert}</strong>
            <span>{n.titel}</span>
            <span style={{ opacity: 0.7 }}>×{n.gewichtung}</span>
            <span style={{ opacity: 0.7 }}>{fmtDate(n.datum)}</span>
            <button onClick={() => update(deleteNote(fach.id, n.id))}>✕</button>
          </div>
        ))}
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h4 style={{ marginTop: 0 }}>🎯 Wunschnoten-Rechner</h4>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input type="number" step="0.1" placeholder="Wunschnote" value={wunsch} onChange={(e) => { setWunsch(e.target.value); update(updateWunsch(fach.id, e.target.value)); }} style={{ width: 100 }} />
          <input type="number" step="0.1" placeholder="Gewichtung nächste Note" value={nextWeight} onChange={(e) => setNextWeight(e.target.value)} style={{ width: 160 }} />
        </div>
        {wunsch && <div>{wunschText(fach, parseFloat(wunsch), parseFloat(nextWeight) || 1)}</div>}
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h4 style={{ marginTop: 0 }}>📜 Zeugnis-Ziel</h4>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input type="number" step="0.1" placeholder="Zeugnisziel" value={zielText} onChange={(e) => setZielText(e.target.value)} style={{ width: 100 }} />
          <input type="number" placeholder="Anzahl Noten" value={zielAnzahl} onChange={(e) => setZielAnzahl(e.target.value)} style={{ width: 120 }} />
          <button onClick={() => update(updateZeugnis(fach.id, zielText, parseInt(zielAnzahl) || 3))}>Speichern</button>
        </div>
        {fach.zeugnisziel && <div>{zeugnisText(fach)}</div>}
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h4 style={{ marginTop: 0 }}>Zusammenfassung</h4>
        <textarea value={summary} onChange={(e) => { setSummary(e.target.value); update(saveSummary(fach.id, e.target.value)); }} rows={3} style={{ width: "100%" }} />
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
          <select value={tag} onChange={(e) => setTag(parseInt(e.target.value))}>
            {TAGE.map((t, i) => (
              <option key={t} value={i}>
                {t}
              </option>
            ))}
          </select>
          <select value={stunde} onChange={(e) => setStunde(parseInt(e.target.value))}>
            {STUNDEN.map((s) => (
              <option key={s} value={s}>
                {s}. Stunde
              </option>
            ))}
          </select>
          <input placeholder="Fach" value={name} onChange={(e) => setName(e.target.value)} />
          <input placeholder="Raum" value={raum} onChange={(e) => setRaum(e.target.value)} />
          <input placeholder="Lehrer" value={lehrer} onChange={(e) => setLehrer(e.target.value)} />
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
          <button onClick={handleAdd}>＋ Eintragen</button>
        </div>
      </div>

      {TAGE.map((t, ti) => {
        const einträge = db.stundenplan.filter((s) => s.tag === ti).sort((a, b) => a.stunde - b.stunde);
        return (
          <div key={t} style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
            <h4 style={{ marginTop: 0 }}>{t}</h4>
            {einträge.length === 0 && <p style={{ opacity: 0.6, fontSize: 13 }}>Keine Einträge.</p>}
            {einträge.map((s) => (
              <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6, borderLeft: `6px solid ${s.color}` }}>
                <span>{s.stunde}. Stunde</span>
                <strong>{s.name}</strong>
                <span style={{ opacity: 0.7 }}>{s.raum}</span>
                <span style={{ opacity: 0.7 }}>{s.lehrer}</span>
                <button onClick={() => update(deleteStundenplanEintrag(s.tag, s.stunde))}>✕</button>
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

  const offen = db.hausaufgaben.filter((h) => !h.done);
  const erledigt = db.hausaufgaben.filter((h) => h.done);
  const pct = db.hausaufgaben.length ? Math.round((erledigt.length / db.hausaufgaben.length) * 100) : 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Hausaufgabe hinzufügen</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input placeholder="Titel" value={titel} onChange={(e) => setTitel(e.target.value)} />
          <select value={fachId} onChange={(e) => setFachId(e.target.value)}>
            <option value="">Kein Fach</option>
            {db.faecher.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
          <input type="date" value={faellig} onChange={(e) => setFaellig(e.target.value)} />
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
          return (
            <div key={h.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 8, borderRadius: 10, background: ueberfaellig ? "rgba(229,83,75,.18)" : "var(--panel-2)", marginBottom: 6 }}>
              <input type="checkbox" checked={h.done} onChange={() => update(toggleHausaufgabe(h.id))} />
              <strong>{h.titel}</strong>
              <span style={{ opacity: 0.7 }}>{fachName(h.fachId)}</span>
              <span style={{ opacity: 0.7, color: ueberfaellig ? "#dc2626" : undefined }}>{fmtDate(h.faellig)}</span>
              <button onClick={() => update(deleteHausaufgabe(h.id))}>✕</button>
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
            <button onClick={() => update(deleteHausaufgabe(h.id))}>✕</button>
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
          <input placeholder="Text" value={text} onChange={(e) => setText(e.target.value)} />
          <select value={prio} onChange={(e) => setPrio(e.target.value as typeof prio)}>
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
            <button onClick={() => update(deleteTodo(t.id))}>✕</button>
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
          <select value={fachId} onChange={(e) => setFachId(e.target.value)}>
            <option value="">Kein Fach</option>
            {db.faecher.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
          <input placeholder="Titel" value={titel} onChange={(e) => setTitel(e.target.value)} />
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <input type="number" step="0.1" placeholder="Gewichtung" value={gew} onChange={(e) => setGew(e.target.value)} style={{ width: 100 }} />
          <button onClick={handleAdd}>＋ Hinzufügen</button>
        </div>
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h4 style={{ marginTop: 0 }}>Anstehend</h4>
        {up.length === 0 && <p>Keine anstehenden Prüfungen.</p>}
        {up.map((p) => (
          <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6 }}>
            <strong>{p.titel || "Prüfung"}</strong>
            <span style={{ opacity: 0.7 }}>{fachName(p.fachId)}</span>
            <span style={{ opacity: 0.7 }}>{fmtDate(p.date)}</span>
            <button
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
