import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import type { TabId } from "../../../../app/redOsSpaces";
import {
  addTodo, cyclePrio, toggleTodo, deleteTodo,
  addPruefung, deletePruefung, fachSchnitt, gradeColor,
} from "../services/SchuleService";
import { addErinnerung } from "../../../projects/erinnerungen/services/ErinnerungenService";
import { iso, fmtDate } from "../../../../utils/date";
import { ladeHerunter, ladeIcsHerunter } from "../../../../utils/portabel";

/* ✅📊✏️ Listen-Bereich der Schule (aus SchuleView ausgelagert — REGEL 33.3):
 * To-Dos, Bericht, Prüfungen. */

type Toast = ReturnType<typeof useToast>["showToast"];

export function Todos({ showToast }: { showToast: Toast }) {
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
          <input placeholder="Text" value={text} onChange={(e) => setText(e.target.value)} aria-label="To-Do-Text" />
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
            <input type="checkbox" checked={t.done} onChange={() => update(toggleTodo(t.id))} aria-label={`${t.text} erledigt`} />
            <span style={{ textDecoration: t.done ? "line-through" : undefined }}>{t.text}</span>
            <button onClick={() => update(cyclePrio(t.id))}>{t.prio === "hoch" ? "🔴 Hoch" : t.prio === "mittel" ? "🟡 Mittel" : "🟢 Niedrig"}</button>
            <button onClick={() => update(deleteTodo(t.id))} aria-label={`${t.text} löschen`}>✕</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Bericht({ onNoten }: { onNoten?: () => void } = {}) {
  const [db] = useDB();
  const withAvg = db.faecher.map((f) => ({ f, avg: fachSchnitt(f) })).filter((x) => x.f.noten.length > 0);
  const gesamt = withAvg.length ? withAvg.reduce((s, x) => s + x.avg, 0) / withAvg.length : 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Gesamtdurchschnitt</h3>
        <div style={{ fontSize: 28, fontWeight: 800, color: gradeColor(gesamt) }}>{gesamt ? gesamt.toFixed(2) : "—"}</div>
        {/* 500er #165: Eltern/Lehrer-Report als Markdown-Download */}
        {withAvg.length > 0 && (
          <button data-e2e="bericht-export" style={{ marginTop: 8, fontSize: 13 }} onClick={() => {
            const md = [
              `# 📊 Noten-Bericht — ${new Date().toLocaleDateString("de-CH")}`,
              "",
              `**Gesamtdurchschnitt: ${gesamt.toFixed(2)}** (${withAvg.length} Fächer mit Noten)`,
              "",
              ...withAvg.flatMap(({ f, avg }) => [
                `## ${f.name} — Ø ${avg.toFixed(2)}`,
                ...(f.zeugnisziel ? [`Zeugnisziel: ${f.zeugnisziel}`] : []),
                ...[...f.noten].sort((a, b) => b.datum.localeCompare(a.datum))
                  .map((n) => `- ${n.wert}${n.gewichtung !== 1 ? ` (×${n.gewichtung})` : ""}${n.titel ? ` — ${n.titel}` : ""} · ${n.datum}`),
                "",
              ]),
              `> Erstellt mit BABAT RED (lokal, ohne Cloud).`,
            ].join("\n");
            ladeHerunter(`noten-bericht-${iso(new Date())}.md`, md);
          }}>📄 Monats-Report (.md)</button>
        )}
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Fächer</h3>
        {withAvg.length === 0 && (
          <div style={{ opacity: 0.85 }}>
            <p style={{ margin: "0 0 8px" }}>Noch keine Noten erfasst.</p>
            {onNoten && <button className="wow-btn" onClick={onNoten}>🏆 Zu den Noten</button>}
          </div>
        )}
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

export function Pruefungen({ showToast, today, onNavigate }: { showToast: Toast; today: string; onNavigate?: (t: TabId) => void }) {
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
    // 500er #161: RED erinnert am Tag danach automatisch ans Nachtragen des Ergebnisses
    const tagDanach = new Date(date + "T00:00:00");
    tagDanach.setDate(tagDanach.getDate() + 1);
    update(addErinnerung(`📝 Ergebnis nachtragen: ${titel.trim() || "Prüfung"} (${fachName(fachId)})`, iso(tagDanach), "17:00", "einmal"));
    showToast("✅ Prüfung angelegt — Erinnerung fürs Ergebnis steht am Tag danach (17:00)");
    setTitel("");
  }

  function fachName(id: string) {
    return db.faecher.find((f) => f.id === id)?.name || "—";
  }
  function fachFarbe(id: string) {
    return db.faecher.find((f) => f.id === id)?.color;
  }
  /** 500er #157: Karten-Session direkt aus der Prüfung (Fach-Filter per Handoff). */
  function kartenUeben(pFachId: string) {
    try { localStorage.setItem("redOs.kartenFachStart", pFachId); } catch { /* Komfort */ }
    onNavigate?.("flashcards");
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
            {db.faecher.filter((f) => !f.archiviert).map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
          <input placeholder="Titel" value={titel} onChange={(e) => setTitel(e.target.value)} aria-label="Titel" />
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Datum" />
          <input type="number" step="0.1" placeholder="Gewichtung" value={gew} onChange={(e) => setGew(e.target.value)} style={{ width: 100 }} aria-label="Gewichtung" />
          <button onClick={handleAdd}>＋ Hinzufügen</button>
        </div>
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <h4 style={{ margin: 0, flex: 1 }}>Anstehend</h4>
          {/* 500er #164: Prüfungen als Kalender-Datei (.ics) exportieren */}
          {up.length > 0 && (
            <button data-e2e="pruefungen-ics" style={{ fontSize: 12.5 }} onClick={() => {
              ladeIcsHerunter("pruefungen.ics", up.map((p) => ({ title: `✏️ ${p.titel || "Prüfung"} (${fachName(p.fachId)})`, date: p.date.slice(0, 10) })));
              showToast(`📅 ${up.length} Prüfung${up.length === 1 ? "" : "en"} als .ics exportiert`);
            }}>📅 .ics</button>
          )}
          {/* 500er #169: Klausur-Simulation (RED Exam) direkt verlinkt */}
          {onNavigate && up.length > 0 && (
            <button data-e2e="klausur-sim" style={{ fontSize: 12.5 }} onClick={() => onNavigate("exam")}
              title="Zufallskarten unter Zeit — die Klausur-Simulation">🎓 Klausur-Simulation</button>
          )}
        </div>
        {up.length === 0 && <p>Keine anstehenden Prüfungen.</p>}
        {up.map((p) => (
          // 500er #156: Fach-Farbe konsistent auch an Prüfungen
          <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap", padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6, borderLeft: fachFarbe(p.fachId) ? `6px solid ${fachFarbe(p.fachId)}` : undefined }}>
            <strong>{p.titel || "Prüfung"}</strong>
            <span style={{ opacity: 0.7 }}>{fachName(p.fachId)}</span>
            <span style={{ opacity: 0.7 }} title={`Gewichtung ×${p.gew}`}>{fmtDate(p.date)}</span>
            {p.fachId && db.flashcards.some((c) => c.fachId === p.fachId) && (
              <button style={{ fontSize: 12.5 }} data-e2e="pruefung-karten" title="Lernkarten dieses Fachs üben"
                onClick={() => kartenUeben(p.fachId)}>🃏 Karten üben</button>
            )}
            <button
              onClick={() => {
                if (window.confirm("Prüfung löschen?")) update(deletePruefung(p.id));
              }}
              aria-label={`${p.titel || "Prüfung"} löschen`}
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
              aria-label={`${p.titel || "Prüfung"} löschen`}
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
