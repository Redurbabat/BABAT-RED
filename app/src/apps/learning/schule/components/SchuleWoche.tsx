import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import {
  addStundenplanEintrag, deleteStundenplanEintrag,
  addHausaufgabe, toggleHausaufgabe, deleteHausaufgabe,
} from "../services/SchuleService";
import { fmtDate } from "../../../../utils/date";

/* 🕐 Wochen-Bereich der Schule (aus SchuleView ausgelagert — REGEL 33.3):
 * Stundenplan + Hausaufgaben. */

type Toast = ReturnType<typeof useToast>["showToast"];

const TAGE = ["Mo", "Di", "Mi", "Do", "Fr"];
const STUNDEN = [1, 2, 3, 4, 5, 6, 7, 8];
/** Hausaufgaben-Vorlagen (500er #154): geräte-lokal, Cap 8 — wiederkehrende
 * Aufgaben („jede Woche Mathe-Blatt") in 1 Klick wieder anlegen. */
const VORLAGEN_KEY = "redOs.hausaufgabenVorlagen";
function leseVorlagen(): { titel: string; fachId: string }[] {
  try { return (JSON.parse(localStorage.getItem(VORLAGEN_KEY) ?? "[]") as { titel: string; fachId: string }[]).slice(0, 8); } catch { return []; }
}

export function Stundenplan({ showToast }: { showToast: Toast }) {
  const [db, update] = useDB();
  const [name, setName] = useState("");
  const [raum, setRaum] = useState("");
  const [lehrer, setLehrer] = useState("");
  const [color, setColor] = useState("#4f5bd5");
  const [tag, setTag] = useState(0);
  const [stunde, setStunde] = useState(1);
  // 500er #155: heutiger Tag hervorgehoben (Mo=0 … Fr=4; So/Sa → kein Highlight)
  const heuteIdx = (new Date().getDay() + 6) % 7;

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
          <input placeholder="Fach" value={name} onChange={(e) => setName(e.target.value)} aria-label="Fach" />
          <input placeholder="Raum" value={raum} onChange={(e) => setRaum(e.target.value)} aria-label="Raum" />
          <input placeholder="Lehrer" value={lehrer} onChange={(e) => setLehrer(e.target.value)} aria-label="Lehrer" />
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} aria-label="Farbe" />
          <button onClick={handleAdd}>＋ Eintragen</button>
        </div>
      </div>

      {TAGE.map((t, ti) => {
        const einträge = db.stundenplan.filter((s) => s.tag === ti).sort((a, b) => a.stunde - b.stunde);
        const istHeute = ti === heuteIdx; // 500er #155
        return (
          <div key={t} data-e2e={istHeute ? "stundenplan-heute" : undefined}
            style={{ border: istHeute ? "1px solid #67e8f9" : "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
            <h4 style={{ marginTop: 0 }}>
              {t}{istHeute && <span style={{ fontSize: 11, fontWeight: 700, marginLeft: 8, padding: "2px 8px", borderRadius: 999, background: "rgba(103,232,249,0.15)", color: "#67e8f9" }}>heute</span>}
            </h4>
            {einträge.length === 0 && <p style={{ opacity: 0.6, fontSize: 13 }}>Keine Einträge.</p>}
            {einträge.map((s) => (
              <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6, borderLeft: `6px solid ${s.color}` }}>
                <span>{s.stunde}. Stunde</span>
                <strong>{s.name}</strong>
                <span style={{ opacity: 0.7 }}>{s.raum}</span>
                <span style={{ opacity: 0.7 }}>{s.lehrer}</span>
                <button onClick={() => update(deleteStundenplanEintrag(s.tag, s.stunde))} aria-label={`${s.name} entfernen`}>✕</button>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

export function Hausaufgaben({ showToast, today }: { showToast: Toast; today: string }) {
  const [db, update] = useDB();
  const [titel, setTitel] = useState("");
  const [fachId, setFachId] = useState(db.faecher[0]?.id || "");
  const [faellig, setFaellig] = useState(today);
  const [vorlagen, setVorlagen] = useState(leseVorlagen);

  function handleAdd() {
    if (!titel.trim()) {
      showToast("Bitte Titel eingeben.");
      return;
    }
    update(addHausaufgabe(titel.trim(), fachId, faellig));
    setTitel("");
  }

  // 500er #154: aktuelle Eingabe als Vorlage merken / Vorlage in 1 Klick anlegen (+7 Tage)
  function alsVorlage() {
    if (!titel.trim()) { showToast("Erst Titel eingeben, dann als Vorlage merken."); return; }
    const neu = [{ titel: titel.trim(), fachId }, ...vorlagen.filter((v) => v.titel !== titel.trim())].slice(0, 8);
    try { localStorage.setItem(VORLAGEN_KEY, JSON.stringify(neu)); } catch { /* voll — Vorlage ist Komfort */ }
    setVorlagen(neu);
    showToast("📌 Als Vorlage gemerkt");
  }
  function ausVorlage(v: { titel: string; fachId: string }) {
    const inEinerWoche = new Date();
    inEinerWoche.setDate(inEinerWoche.getDate() + 7);
    update(addHausaufgabe(v.titel, v.fachId, inEinerWoche.toISOString().slice(0, 10)));
    showToast(`✅ „${v.titel}“ angelegt (fällig in 7 Tagen)`);
  }

  function fachName(id: string) {
    return db.faecher.find((f) => f.id === id)?.name || "—";
  }
  function fachFarbe(id: string) {
    return db.faecher.find((f) => f.id === id)?.color;
  }

  const offen = db.hausaufgaben.filter((h) => !h.done);
  const erledigt = db.hausaufgaben.filter((h) => h.done);
  const pct = db.hausaufgaben.length ? Math.round((erledigt.length / db.hausaufgaben.length) * 100) : 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Hausaufgabe hinzufügen</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input placeholder="Titel" value={titel} onChange={(e) => setTitel(e.target.value)} aria-label="Titel" />
          <select value={fachId} onChange={(e) => setFachId(e.target.value)} aria-label="Fach">
            <option value="">Kein Fach</option>
            {db.faecher.filter((f) => !f.archiviert).map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
          <input type="date" value={faellig} onChange={(e) => setFaellig(e.target.value)} aria-label="Fällig am" />
          <button onClick={handleAdd}>＋ Eintragen</button>
          <button onClick={alsVorlage} title="Diese Aufgabe als wiederkehrende Vorlage merken" data-e2e="ha-vorlage-merken">📌 Vorlage</button>
        </div>
        {/* 500er #154: gemerkte Vorlagen als 1-Klick-Chips */}
        {vorlagen.length > 0 && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }} data-e2e="ha-vorlagen">
            <span style={{ fontSize: 11.5, opacity: 0.6, alignSelf: "center" }}>Vorlagen:</span>
            {vorlagen.map((v) => (
              <span key={v.titel} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
                <button className="wow-chip" style={{ cursor: "pointer" }} title={`„${v.titel}“ anlegen (fällig +7 Tage)`}
                  onClick={() => ausVorlage(v)}>🔁 {v.titel}</button>
                <button aria-label={`Vorlage ${v.titel} entfernen`} style={{ background: "none", border: "none", color: "inherit", opacity: 0.5, cursor: "pointer", padding: 2 }}
                  onClick={() => {
                    const neu = vorlagen.filter((x) => x.titel !== v.titel);
                    try { localStorage.setItem(VORLAGEN_KEY, JSON.stringify(neu)); } catch { /* Komfort */ }
                    setVorlagen(neu);
                  }}>✕</button>
              </span>
            ))}
          </div>
        )}
        {db.hausaufgaben.length > 0 && (
          <div style={{ height: 10, borderRadius: 99, background: "var(--panel-2)", marginTop: 10 }}>
            <div style={{ height: "100%", width: `${pct}%`, borderRadius: 99, background: "#22c55e" }} />
          </div>
        )}
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h4 style={{ marginTop: 0 }}>Offen</h4>
        {offen.length === 0 && <p>Keine offenen Hausaufgaben. 🎉</p>}
        {offen.map((h) => {
          const ueberfaellig = h.faellig && h.faellig < today;
          return (
            // 500er #156: Fach-Farbe konsistent auch an Hausaufgaben
            <div key={h.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 8, borderRadius: 10, background: ueberfaellig ? "rgba(229,83,75,.18)" : "var(--panel-2)", marginBottom: 6, borderLeft: fachFarbe(h.fachId) ? `6px solid ${fachFarbe(h.fachId)}` : undefined }}>
              <input type="checkbox" checked={h.done} onChange={() => update(toggleHausaufgabe(h.id))} aria-label={`${h.titel} erledigt`} />
              <strong>{h.titel}</strong>
              <span style={{ opacity: 0.7 }}>{fachName(h.fachId)}</span>
              <span style={{ opacity: 0.7, color: ueberfaellig ? "#dc2626" : undefined }}>{fmtDate(h.faellig)}</span>
              <button onClick={() => update(deleteHausaufgabe(h.id))} aria-label={`${h.titel} löschen`}>✕</button>
            </div>
          );
        })}
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h4 style={{ marginTop: 0 }}>Erledigt</h4>
        {erledigt.length === 0 && <p>Noch nichts erledigt.</p>}
        {erledigt.map((h) => (
          <div key={h.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6, opacity: 0.6 }}>
            <input type="checkbox" checked={h.done} onChange={() => update(toggleHausaufgabe(h.id))} aria-label={`${h.titel} wieder öffnen`} />
            <strong style={{ textDecoration: "line-through" }}>{h.titel}</strong>
            <span>{fachName(h.fachId)}</span>
            <button onClick={() => update(deleteHausaufgabe(h.id))} aria-label={`${h.titel} löschen`}>✕</button>
          </div>
        ))}
      </div>
    </div>
  );
}
