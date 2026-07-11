import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import {
  addSemester, addFach, deleteFach, saveSummary, updateWunsch, updateZeugnis,
  addNote, deleteNote, fachSchnitt, wunschText, zeugnisText, gradeColor,
  addAbsenz, deleteAbsenz, setFachIcon, toggleFachArchiv,
} from "../services/SchuleService";
import { leseRedOs } from "../../../brain/wissen/services/WissenService";
import { iso, fmtDate } from "../../../../utils/date";
import type { Fach } from "../../../../database/schema";

/** 500er #170: kuratierte Fach-Emojis (frei erweiterbar über „✏️"-Freitext). */
const FACH_ICONS = ["📐", "🧮", "🇩🇪", "🇬🇧", "🇫🇷", "⚡", "🔬", "🏃", "🎨", "🎵", "💻", "🏗", "📜", "🌍"];

/* 🏆 Noten-Bereich der Schule (aus SchuleView ausgelagert — REGEL 33.3:
 * keine Datei über 500 Zeilen). Fächer-Liste mit Semester-Gruppen + Fach-Detail. */

type Toast = ReturnType<typeof useToast>["showToast"];

export function FaecherListe({ showToast, onOpen }: { showToast: Toast; onOpen: (id: string) => void }) {
  const [db, update] = useDB();
  const [name, setName] = useState("");
  const [color, setColor] = useState("#4f5bd5");
  const [icon, setIcon] = useState(""); // 500er #170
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
    setIcon("");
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

  const fachKachel = (fach: Fach) => {
    const avg = fachSchnitt(fach);
    // 500er #163: Karten je Fach direkt in der Kachel
    const karten = db.flashcards.filter((c) => c.fachId === fach.id).length;
    // 500er #152: Noten-Ziel (Zeugnisziel) — Soll vs Ist farbig
    const ziel = parseFloat(fach.zeugnisziel);
    return (
      <div
        key={fach.id}
        onClick={() => onOpen(fach.id)}
        style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", padding: 12, borderRadius: 10, background: "var(--panel-2)", borderLeft: `6px solid ${fach.color}`, cursor: "pointer" }}
      >
        <strong>{fach.icon ? fach.icon + " " : ""}{fach.name}</strong>
        <span style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          {karten > 0 && <span style={{ fontSize: 12, opacity: 0.65 }} title={`${karten} Lernkarten in diesem Fach`}>🃏 {karten}</span>}
          {ziel > 0 && avg > 0 && (
            <span data-e2e="fach-ziel" title={`Zeugnisziel ${ziel} — aktuell ${avg.toFixed(2)}`}
              style={{ fontSize: 12, fontWeight: 700, color: avg >= ziel ? "#34d399" : avg >= ziel - 0.5 ? "#fbbf24" : "#f87171" }}>
              🎯 {ziel} {avg >= ziel ? "✓" : `(Ø ${avg.toFixed(2)})`}
            </span>
          )}
          <span>{fach.noten.length > 0 ? `Ø ${avg.toFixed(2)} (${fach.noten.length} Noten)` : "Keine Noten"}</span>
        </span>
      </div>
    );
  };

  const aktiveFaecher = db.faecher.filter((f) => !f.archiviert); // 500er #167
  const archivierte = db.faecher.filter((f) => f.archiviert);
  const ohneSemester = aktiveFaecher.filter((f) => !f.semesterId || !db.semester.some((s) => s.id === f.semesterId));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Semester</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input aria-label="Semestername" placeholder="Semestername" value={semName} onChange={(e) => setSemName(e.target.value)} />
          <input aria-label="Klasse" placeholder="Klasse" value={semKlasse} onChange={(e) => setSemKlasse(e.target.value)} />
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
          <input aria-label="Fachname" placeholder="Fachname" value={name} onChange={(e) => setName(e.target.value)} />
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} aria-label="Fach-Farbe" />
          {/* 500er #170: Fach-Emoji */}
          <select value={icon} onChange={(e) => setIcon(e.target.value)} aria-label="Fach-Emoji" style={{ width: 70 }}>
            <option value="">🏷</option>
            {FACH_ICONS.map((i) => <option key={i} value={i}>{i}</option>)}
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

      {/* 500er #160: Semester-Gruppen — nur das NEUESTE Semester steht offen,
       * ältere sind eingeklappt (Archiv statt Misch-Liste). */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {db.faecher.length === 0 && <p>Noch keine Fächer — oben das erste Fach anlegen.</p>}
        {db.semester.length > 0
          ? <>
            {[...db.semester].reverse().map((s, i) => {
              const imSemester = aktiveFaecher.filter((f) => f.semesterId === s.id);
              if (imSemester.length === 0) return null;
              return (
                <details key={s.id} open={i === 0} data-e2e="semester-gruppe">
                  <summary style={{ cursor: "pointer", fontWeight: 600, padding: "6px 0" }}>
                    {i === 0 ? "📖" : "📦"} {s.name} {s.klasse} <span style={{ opacity: 0.55, fontWeight: 400 }}>· {imSemester.length} Fächer{i > 0 ? " (Archiv)" : ""}</span>
                  </summary>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 6 }}>{imSemester.map(fachKachel)}</div>
                </details>
              );
            })}
            {ohneSemester.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>{ohneSemester.map(fachKachel)}</div>
            )}
          </>
          : aktiveFaecher.map(fachKachel)}
        {/* 500er #167: archivierte Fächer — eingeklappt, mit 1 Klick zurückholbar */}
        {archivierte.length > 0 && (
          <details data-e2e="fach-archiv">
            <summary style={{ cursor: "pointer", fontWeight: 600, padding: "6px 0", opacity: 0.7 }}>
              📦 Archivierte Fächer ({archivierte.length})
            </summary>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 6, opacity: 0.75 }}>
              {archivierte.map(fachKachel)}
            </div>
          </details>
        )}
      </div>
    </div>
  );
}

export function FachDetail({ fach, showToast, onBack }: { fach: Fach; showToast: Toast; onBack: () => void }) {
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
  const aktiveNoten = fach.noten.filter((n) => !n.dispensiert);
  const summeGew = aktiveNoten.reduce((s, n) => s + n.gewichtung, 0);
  const summeWert = aktiveNoten.reduce((s, n) => s + n.wert * n.gewichtung, 0);

  function handleAddNote() {
    const v = parseFloat(wert);
    if (!v) {
      showToast("Bitte Note eingeben.");
      return;
    }
    // CH-Notenskala 1–6: eine Fehleingabe (z. B. „55" statt „5.5") würde den
    // Fach-Schnitt dauerhaft verfälschen → hier abfangen statt still übernehmen.
    if (v < 1 || v > 6) {
      showToast("Note muss zwischen 1 und 6 liegen.");
      return;
    }
    // Gewichtung muss positiv sein — eine negative Zahl würde den gewichteten
    // Schnitt verzerren (|| 1 fängt nur 0/NaN, nicht negativ).
    const g = parseFloat(gewichtung);
    if (!isNaN(g) && g < 0) {
      showToast("Gewichtung darf nicht negativ sein.");
      return;
    }
    update(addNote(fach.id, v, g > 0 ? g : 1, titel, datum));
    setWert("");
    setTitel("");
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <button onClick={onBack}>← Zurück</button>
      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0, color: fach.color }}>{fach.name}</h3>
        {/* 500er #174: Gewichtung im Schnitt-Tooltip sichtbar */}
        <div title={`Gewichtete Summe ${summeWert.toFixed(2)} ÷ Gewichte ${summeGew.toFixed(2)}${fach.noten.some((n) => n.dispensiert) ? " (dispensierte Noten zählen nicht)" : ""}`}>
          Ø gewichtet: {avg ? avg.toFixed(2) : "—"}
        </div>
        <div>Noten: {fach.noten.length}</div>
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h4 style={{ marginTop: 0 }}>Note eintragen</h4>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input type="number" step="0.1" min="1" max="6" placeholder="Note" value={wert} onChange={(e) => setWert(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") handleAddNote(); }} style={{ width: 80 }} aria-label="Note (1–6)" />
          <input type="number" step="0.1" min="0" placeholder="Gewichtung" value={gewichtung} onChange={(e) => setGewichtung(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") handleAddNote(); }} style={{ width: 100 }} aria-label="Gewichtung" />
          <input placeholder="Titel" value={titel} onChange={(e) => setTitel(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") handleAddNote(); }} aria-label="Titel" />
          <input type="date" value={datum} onChange={(e) => setDatum(e.target.value)} aria-label="Datum" />
          <button onClick={handleAddNote}>＋ Eintragen</button>
        </div>
        {fach.noten.length === 0 && <p>Noch keine Noten.</p>}
        {[...fach.noten].sort((a, b) => b.datum.localeCompare(a.datum)).map((n) => (
          <div key={n.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6 }}>
            <strong style={{ color: gradeColor(n.wert) }}>{n.wert}</strong>
            <span>{n.titel}</span>
            <span style={{ opacity: 0.7 }} title={`Diese Note zählt ${n.gewichtung}-fach im Schnitt`}>×{n.gewichtung}</span>
            <span style={{ opacity: 0.7 }}>{fmtDate(n.datum)}</span>
            <button onClick={() => { if (window.confirm(`Note ${n.wert} (${n.titel || "ohne Titel"}) wirklich löschen? Das lässt sich nicht rückgängig machen.`)) update(deleteNote(fach.id, n.id)); }} aria-label={`Note ${n.wert} löschen`}>✕</button>
          </div>
        ))}
        <NotenImport fach={fach} showToast={showToast} />
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h4 style={{ marginTop: 0 }}>🎯 Wunschnoten-Rechner</h4>
        {/* 500er #158: „Was brauche ich für die X?" — 1-Klick-Zielnoten */}
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
          {["4", "4.5", "5", "5.5", "6"].map((z) => (
            <button key={z} className="wow-chip" data-e2e="zielnote-chip" aria-pressed={wunsch === z}
              style={{ cursor: "pointer", ...(wunsch === z ? { outline: "1px solid #67e8f9" } : {}) }}
              onClick={() => { setWunsch(z); update(updateWunsch(fach.id, z)); }}>
              {z}?
            </button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input type="number" step="0.1" placeholder="Wunschnote" value={wunsch} onChange={(e) => { setWunsch(e.target.value); update(updateWunsch(fach.id, e.target.value)); }} style={{ width: 100 }} aria-label="Wunschnote" />
          <input type="number" step="0.1" placeholder="Gewichtung nächste Note" value={nextWeight} onChange={(e) => setNextWeight(e.target.value)} style={{ width: 160 }} aria-label="Gewichtung der nächsten Note" />
        </div>
        {wunsch && <div>{wunschText(fach, parseFloat(wunsch), parseFloat(nextWeight) || 1)}</div>}
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h4 style={{ marginTop: 0 }}>📜 Zeugnis-Ziel</h4>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input type="number" step="0.1" placeholder="Zeugnisziel" value={zielText} onChange={(e) => setZielText(e.target.value)} style={{ width: 100 }} aria-label="Zeugnisziel" />
          <input type="number" placeholder="Anzahl Noten" value={zielAnzahl} onChange={(e) => setZielAnzahl(e.target.value)} style={{ width: 120 }} aria-label="Anzahl Noten" />
          <button onClick={() => update(updateZeugnis(fach.id, zielText, parseInt(zielAnzahl) || 3))}>Speichern</button>
        </div>
        {fach.zeugnisziel && <div>{zeugnisText(fach)}</div>}
      </div>

      <Absenzen fach={fach} />
      <FormelSammlung fach={fach} />

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h4 style={{ marginTop: 0 }}>Zusammenfassung</h4>
        <textarea value={summary} onChange={(e) => { setSummary(e.target.value); update(saveSummary(fach.id, e.target.value)); }} rows={3} style={{ width: "100%" }} aria-label="Zusammenfassung" />
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        {/* 500er #170: Emoji nachträglich ändern */}
        <select value={fach.icon ?? ""} onChange={(e) => update(setFachIcon(fach.id, e.target.value))} aria-label="Fach-Emoji ändern" style={{ width: 70 }}>
          <option value="">🏷</option>
          {FACH_ICONS.map((i) => <option key={i} value={i}>{i}</option>)}
        </select>
        {/* 500er #167: archivieren statt löschen — Noten bleiben erhalten */}
        <button data-e2e="fach-archivieren" onClick={() => {
          update(toggleFachArchiv(fach.id));
          showToast(fach.archiviert ? `📖 „${fach.name}“ wieder aktiv` : `📦 „${fach.name}“ archiviert — Noten bleiben erhalten`);
          if (!fach.archiviert) onBack();
        }}>
          {fach.archiviert ? "📖 Wieder aktivieren" : "📦 Archivieren"}
        </button>
        <button
          style={{ opacity: 0.7 }}
          onClick={() => {
            if (window.confirm(`Fach "${fach.name}" wirklich löschen? Tipp: 📦 Archivieren behält alle Noten.`)) {
              update(deleteFach(fach.id));
              onBack();
            }
          }}
        >
          Fach löschen
        </button>
      </div>
    </div>
  );
}

/** 500er #159: Absenzen-Tracker — verpasste Lektionen je Fach (Datum + Grund). */
function Absenzen({ fach }: { fach: Fach }) {
  const [, update] = useDB();
  const [datum, setDatum] = useState(iso(new Date()));
  const [grund, setGrund] = useState("");
  const absenzen = fach.absenzen ?? [];
  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }} data-e2e="absenzen">
      <h4 style={{ marginTop: 0 }}>🚪 Absenzen {absenzen.length > 0 && <span style={{ opacity: 0.6, fontWeight: 400 }}>({absenzen.length} verpasst)</span>}</h4>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input type="date" value={datum} onChange={(e) => setDatum(e.target.value)} aria-label="Absenz-Datum" />
        <input placeholder="Grund (optional)" value={grund} onChange={(e) => setGrund(e.target.value)} aria-label="Grund" />
        <button data-e2e="absenz-add" onClick={() => { update(addAbsenz(fach.id, datum, grund)); setGrund(""); }}>＋ Erfassen</button>
      </div>
      {absenzen.length > 0 && (
        <div style={{ marginTop: 8, display: "grid", gap: 4 }}>
          {[...absenzen].sort((a, b) => b.datum.localeCompare(a.datum)).map((a) => (
            <div key={a.id} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13, padding: "6px 8px", borderRadius: 8, background: "var(--panel-2)" }}>
              <span>{fmtDate(a.datum)}</span>
              <span style={{ flex: 1, opacity: 0.7 }}>{a.grund ?? "—"}</span>
              <button onClick={() => { if (window.confirm(`Absenz vom ${fmtDate(a.datum)} wirklich löschen?`)) update(deleteAbsenz(fach.id, a.id)); }} aria-label="Absenz entfernen" style={{ opacity: 0.6 }}>✕</button>
            </div>
          ))}
          <p style={{ fontSize: 11.5, opacity: 0.55, margin: "4px 0 0" }}>Verpassten Stoff nachholen — Tipp: Lernkarten des Fachs wiederholen.</p>
        </div>
      )}
    </div>
  );
}

/** 500er #168: Formel-Sammlung je Fach — Notizen mit #formel, die das Fach
 * erwähnen (rein lesend aus RED Brain, EINE Quelle der Wahrheit). */
function FormelSammlung({ fach }: { fach: Fach }) {
  const [db] = useDB();
  const fachName = fach.name.toLowerCase();
  const formeln = (leseRedOs(db).notizen ?? [])
    .filter((n) => (n.inhalt ?? "").includes("#formel")
      && ((n.titel ?? "").toLowerCase().includes(fachName) || (n.inhalt ?? "").toLowerCase().includes(fachName)))
    .slice(0, 8);
  if (formeln.length === 0) return null;
  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }} data-e2e="formeln">
      <h4 style={{ marginTop: 0 }}>🧮 Formel-Sammlung <span style={{ opacity: 0.6, fontWeight: 400 }}>(Notizen mit #formel · {fach.name})</span></h4>
      <div style={{ display: "grid", gap: 6 }}>
        {formeln.map((n) => (
          <div key={n.id} style={{ padding: "8px 10px", borderRadius: 8, background: "var(--panel-2)", fontSize: 13 }}>
            <b>{n.titel || "Ohne Titel"}</b>
            <div style={{ fontSize: 12, opacity: 0.65, marginTop: 2 }}>{(n.inhalt ?? "").replace(/#formel/g, "").trim().slice(0, 120)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** 500er #175: Noten-Import als CSV/Liste — `wert;gewichtung;titel;datum` je Zeile
 * (Gewichtung/Titel/Datum optional). Zeugnis abtippen in Sekunden. */
function NotenImport({ fach, showToast }: { fach: Fach; showToast: Toast }) {
  const [, update] = useDB();
  const [offen, setOffen] = useState(false);
  const [text, setText] = useState("");
  return (
    <div style={{ marginTop: 10 }}>
      <button style={{ fontSize: 12.5 }} onClick={() => setOffen(!offen)} data-e2e="noten-import-toggle">
        📥 Noten-Liste importieren {offen ? "▾" : "▸"}
      </button>
      {offen && (
        <div style={{ marginTop: 8 }}>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} aria-label="Noten-Liste"
            placeholder={"5.5;1;Klausur 1;2026-05-12\n4.5;0.5;Test\n5"}
            style={{ width: "100%", fontFamily: "ui-monospace, monospace", fontSize: 12.5 }} />
          <button style={{ marginTop: 6, fontWeight: 600 }} data-e2e="noten-import" onClick={() => {
            const heute = iso(new Date());
            let anz = 0;
            update((db) => {
              for (const zeile of text.split("\n")) {
                const [w, g, t, d] = zeile.split(/[;\t]/).map((x) => x?.trim());
                const wert = parseFloat(w);
                if (!wert || wert < 1 || wert > 6) continue;
                addNote(fach.id, wert, parseFloat(g) || 1, t || "", /^\d{4}-\d{2}-\d{2}$/.test(d ?? "") ? d : heute)(db);
                anz += 1;
              }
            });
            showToast(anz ? `✅ ${anz} Note${anz === 1 ? "" : "n"} importiert` : "Nichts erkannt — Format: wert;gewichtung;titel;datum");
            if (anz) { setText(""); setOffen(false); }
          }}>⬆️ Importieren</button>
        </div>
      )}
    </div>
  );
}
