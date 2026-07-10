import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { fmtDate } from "../../../../utils/date";
import {
  medikamente, addMedikament, deleteMedikament, setzeVorrat, nimmTagesdosis, reichtTage, reichtBis,
} from "../services/MedikamenteService";

/** 💊 Medikamente mit Vorrat-Zähler + „reicht bis"-Datum (500er #280). */
export function MedikamenteKarte({ showToast }: { showToast: (msg: string) => void }) {
  const [db, update] = useDB();
  const [name, setName] = useState("");
  const [dosis, setDosis] = useState("");
  const [proTag, setProTag] = useState("1");
  const [vorrat, setVorrat] = useState("");

  const liste = medikamente(db);

  function handleAdd() {
    const pt = parseFloat(proTag);
    const v = parseFloat(vorrat);
    if (!name.trim() || !(pt > 0) || !(v >= 0)) {
      showToast("Bitte Name, Einheiten/Tag und Vorrat eingeben.");
      return;
    }
    update(addMedikament(name, pt, v, dosis));
    setName(""); setDosis(""); setVorrat("");
  }

  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
      <h3 style={{ marginTop: 0 }}>💊 Medikamente</h3>
      <div style={{ fontSize: 12, opacity: 0.65, marginBottom: 8 }}>
        Vorrat-Zähler mit „reicht bis"-Datum — Erinnerungshilfe, keine medizinische Beratung.
      </div>
      {liste.length === 0 && <p>Noch keine Medikamente erfasst — unten das erste anlegen.</p>}
      {liste.map((m) => {
        const tage = reichtTage(m);
        const bis = reichtBis(m);
        const knapp = tage !== null && tage <= 7;
        return (
          <div key={m.id} style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6 }}>
            <div style={{ flex: 1, minWidth: 140 }}>
              <strong>{m.name}</strong>{m.dosis ? ` (${m.dosis})` : ""}
              <div style={{ fontSize: 12, color: "var(--muted-c)" }}>
                {m.proTag}/Tag · Vorrat {m.vorrat}
                {bis && (
                  <span style={{ color: knapp ? "#e5534b" : "var(--muted-c)", fontWeight: knapp ? 700 : 400 }}>
                    {" "}· reicht bis {fmtDate(bis)}{knapp ? " ⚠️ bald nachbestellen" : ""}
                  </span>
                )}
              </div>
            </div>
            <button onClick={() => update(nimmTagesdosis(m.id))} title="Tagesdosis vom Vorrat abziehen">✓ genommen</button>
            <button
              onClick={() => {
                const input = window.prompt(`Neuer Vorrat für "${m.name}" (Einheiten):`, String(m.vorrat));
                if (input === null) return;
                update(setzeVorrat(m.id, parseFloat(input) || 0));
              }}
              title="Vorrat korrigieren (z. B. nach Nachkauf)"
            >📦</button>
            <button onClick={() => { if (window.confirm(`"${m.name}" löschen?`)) update(deleteMedikament(m.id)); }}>✕</button>
          </div>
        );
      })}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
        <input placeholder="Name (z. B. Ibuprofen)" value={name} onChange={(e) => setName(e.target.value)} style={{ minWidth: 140 }} />
        <input placeholder="Dosis (optional)" value={dosis} onChange={(e) => setDosis(e.target.value)} style={{ width: 110 }} />
        <input type="number" step="0.5" min="0.5" placeholder="pro Tag" value={proTag} onChange={(e) => setProTag(e.target.value)} style={{ width: 80 }} aria-label="Einheiten pro Tag" />
        <input type="number" min="0" placeholder="Vorrat" value={vorrat} onChange={(e) => setVorrat(e.target.value)} style={{ width: 80 }} aria-label="Vorrat in Einheiten" />
        <button onClick={handleAdd}>＋</button>
      </div>
    </div>
  );
}
