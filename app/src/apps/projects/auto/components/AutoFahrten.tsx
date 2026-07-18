import { useMemo, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import {
  leseFahrten, baueFahrtenStatistik, baueServiceWaechter,
  fuegeFahrtHinzu, loescheFahrt,
} from "../services/FahrtenService";

/* 🚗 Fahrtenbuch + Service-Wächter (SPC-010) — eigenes Panel,
 * 1-Zeilen-Einbau in AutoView (Muster WissenWerkzeuge). */
export function AutoFahrten({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const [offen, setOffen] = useState(false);
  const [form, setForm] = useState({ km: "", zweck: "", privat: false });
  const fahrten = leseFahrten(db);
  const stats = useMemo(() => baueFahrtenStatistik(db), [db]);
  const waechter = useMemo(() => baueServiceWaechter(db), [db]);

  return (
    <div style={{ marginTop: 14 }}>
      <div style={{ padding: "8px 10px", borderRadius: 8, background: "rgba(255,255,255,0.04)", fontSize: 12.5, marginBottom: 8 }}>
        🔧 {waechter.hinweis}
      </div>
      <button onClick={() => setOffen(!offen)} aria-expanded={offen} style={{ fontSize: 12.5 }} aria-label="Fahrtenbuch">
        🚗 Fahrtenbuch ({stats.anzahl}) {offen ? "▴" : "▾"}
      </button>
      {offen && (
        <div style={{ marginTop: 8 }}>
          <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 8 }}>
            {stats.gesamtKm.toLocaleString("de-CH")} km gesamt · {stats.geschaeftlichKm.toLocaleString("de-CH")} km geschäftlich
            {stats.kmEntschaedigung > 0 ? ` · Entschädigung ${stats.kmEntschaedigung.toLocaleString("de-CH")} CHF (${db.settings.kmRate} CHF/km)` : ""}
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
            <input type="number" placeholder="km *" aria-label="Kilometer" value={form.km} onChange={(e) => setForm({ ...form, km: e.target.value })} style={{ width: 80 }} />
            <input placeholder="Zweck (z. B. Baustelle Basel)" aria-label="Zweck" value={form.zweck} onChange={(e) => setForm({ ...form, zweck: e.target.value })} style={{ flex: 1, minWidth: 140 }} />
            <label style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12 }}>
              <input type="checkbox" checked={form.privat} onChange={(e) => setForm({ ...form, privat: e.target.checked })} /> privat
            </label>
            <button onClick={() => {
              if (!Number(form.km)) { showToast("km fehlt"); return; }
              update(fuegeFahrtHinzu({ datum: new Date().toISOString().slice(0, 10), km: Number(form.km), zweck: form.zweck.trim(), privat: form.privat }));
              setForm({ km: "", zweck: "", privat: false });
              showToast("Fahrt eingetragen 🚗");
            }} aria-label="Hinzufügen" title="Hinzufügen">＋</button>
          </div>
          {fahrten.slice(0, 20).map((f) => (
            <div key={f.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, padding: "3px 0", gap: 8 }}>
              <span>{f.datum} · {f.km} km{f.zweck ? ` · ${f.zweck}` : ""}{f.privat ? " · privat" : ""}</span>
              <button aria-label="Fahrt löschen" title="Fahrt löschen" style={{ fontSize: 10.5 }} onClick={() => { update(loescheFahrt(f.id)); }}>🗑</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
