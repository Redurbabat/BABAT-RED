import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { iso, fmtDate } from "../../../../utils/date";
import {
  arztTermine, addArztTermin, toggleArztTermin, deleteArztTermin, istUeberfaellig,
} from "../services/ArztTermineService";

/** 🩺 Impf-/Arzttermine-Liste (500er #286): Vorsorge im Blick —
 * Zahnarzt, Impfauffrischungen, Check-ups. Kein Kalender-Ersatz. */
export function ArztTermineKarte({ showToast }: { showToast: (msg: string) => void }) {
  const [db, update] = useDB();
  const [art, setArt] = useState("");
  const [datum, setDatum] = useState(iso(new Date()));
  const [notiz, setNotiz] = useState("");

  const liste = [...arztTermine(db)].sort((a, b) =>
    a.erledigt === b.erledigt ? a.datum.localeCompare(b.datum) : a.erledigt ? 1 : -1
  );

  function handleAdd() {
    if (!art.trim() || !datum) {
      showToast("Bitte Art und Datum eingeben.");
      return;
    }
    update(addArztTermin(art, datum, notiz));
    setArt(""); setNotiz("");
  }

  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
      <h3 style={{ marginTop: 0 }}>🩺 Impf- & Arzttermine</h3>
      {liste.length === 0 && (
        <p>Noch nichts geplant — z. B. „Zahnarzt-Kontrolle" oder „Tetanus-Auffrischung" unten eintragen.</p>
      )}
      {liste.map((t) => {
        const ueberfaellig = istUeberfaellig(t);
        return (
          <div key={t.id} style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6, opacity: t.erledigt ? 0.55 : 1 }}>
            <div style={{ flex: 1, minWidth: 140 }}>
              <strong style={{ textDecoration: t.erledigt ? "line-through" : "none" }}>{t.art}</strong>
              <div style={{ fontSize: 12, color: ueberfaellig ? "#e5534b" : "var(--muted-c)" }}>
                {fmtDate(t.datum)}{ueberfaellig ? " · ⚠️ überfällig" : ""}{t.notiz ? ` · ${t.notiz}` : ""}
              </div>
            </div>
            <button onClick={() => update(toggleArztTermin(t.id))} aria-label={t.erledigt ? "Als offen markieren" : "Als erledigt abhaken"} title={t.erledigt ? "Als offen markieren" : "Als erledigt abhaken"}>
              {t.erledigt ? "↩" : "✓"}
            </button>
            <button onClick={() => { if (window.confirm(`"${t.art}" löschen?`)) update(deleteArztTermin(t.id)); }} aria-label="Löschen" title="Löschen">✕</button>
          </div>
        );
      })}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
        <input placeholder="Art (z. B. Zahnarzt)" aria-label="Art" value={art} onChange={(e) => setArt(e.target.value)} style={{ minWidth: 140 }} />
        <input type="date" value={datum} onChange={(e) => setDatum(e.target.value)} aria-label="Termindatum" />
        <input placeholder="Notiz (optional)" aria-label="Notiz" value={notiz} onChange={(e) => setNotiz(e.target.value)} style={{ minWidth: 120 }} />
        <button onClick={handleAdd} aria-label="Hinzufügen" title="Hinzufügen">＋</button>
      </div>
    </div>
  );
}
