import { useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import type { Erinnerung } from "../../../../database/schema";
import { addErinnerung, deleteErinnerung, erledigtErinnerung } from "../services/ErinnerungenService";
import { iso } from "../../../../utils/date";

interface ErinnerungenViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

export function ErinnerungenView({ showToast }: ErinnerungenViewProps) {
  const [db, update] = useDB();
  const [text, setText] = useState("");
  const [datum, setDatum] = useState(iso(new Date()));
  const [zeit, setZeit] = useState("09:00");
  const [repeat, setRepeat] = useState<Erinnerung["repeat"]>("einmal");

  const jetzt = Date.now();
  const aktiv = db.erinnerungen.filter((e) => !e.erledigt).sort((a, b) => a.zeit - b.zeit);
  const erledigt = db.erinnerungen.filter((e) => e.erledigt);

  function handleAdd() {
    if (!text) {
      showToast("Bitte Text eingeben.");
      return;
    }
    update(addErinnerung(text, datum, zeit, repeat));
    setText("");
    showToast("Erinnerung gesetzt!");
  }

  return (
    <div className="wow-view" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <AuroraBackground accent="#fbbf24" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Alltag</p>
          <h1 style={{ margin: 0 }}>🔔 Erinnerungen</h1>
        </div>
      </section>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>＋ Neue Erinnerung</h3>
        <input
          placeholder="z.B. Arzttermin anrufen"
          aria-label="Erinnerung"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          style={{ width: "100%", marginBottom: 8 }}
        />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input type="date" value={datum} onChange={(e) => setDatum(e.target.value)} aria-label="Datum" />
          <input type="time" value={zeit} onChange={(e) => setZeit(e.target.value)} aria-label="Uhrzeit" />
        </div>
        <select value={repeat} onChange={(e) => setRepeat(e.target.value as Erinnerung["repeat"])} aria-label="Wiederholung" style={{ marginBottom: 8 }}>
          <option value="einmal">Einmalig</option>
          <option value="taeglich">Täglich</option>
          <option value="woechentlich">Wöchentlich</option>
        </select>
        <div>
          <button onClick={handleAdd}>🔔 Erinnerung setzen</button>
        </div>
      </div>

      {aktiv.length > 0 && (
        <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
          <h3 style={{ marginTop: 0 }}>🔔 Aktiv ({aktiv.length})</h3>
          {aktiv.map((e) => {
            const dt = new Date(e.zeit);
            const ueberfaellig = e.zeit < jetzt;
            return (
              <div
                key={e.id}
                style={{ display: "flex", alignItems: "center", gap: 10, padding: 10, borderRadius: 12, background: "var(--panel-2)", marginBottom: 8, borderLeft: `4px solid ${ueberfaellig ? "#dc2626" : "#d62976"}` }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700 }}>{e.text}</div>
                  <div style={{ fontSize: 12, opacity: 0.7 }}>
                    {ueberfaellig ? "⚠️ Überfällig! " : ""}
                    {/* 500er #495: einheitlich de-CH (dd.mm.yyyy) wie im Rest der App */}
                    {dt.toLocaleDateString("de-CH")} um {dt.toLocaleTimeString("de-CH", { hour: "2-digit", minute: "2-digit" })}
                    {e.repeat !== "einmal" ? ` · ${e.repeat}` : ""}
                  </div>
                </div>
                <button onClick={() => update(erledigtErinnerung(e.id))} aria-label="Erledigt" title="Erledigt">✅</button>
                <button onClick={() => update(deleteErinnerung(e.id))} aria-label="Löschen" title="Löschen">✕</button>
              </div>
            );
          })}
        </div>
      )}

      {erledigt.length > 0 && (
        <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16, opacity: 0.6 }}>
          <h3 style={{ marginTop: 0 }}>✅ Erledigt ({erledigt.length})</h3>
          {erledigt.slice(0, 5).map((e) => (
            <div key={e.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6 }}>
              <div style={{ flex: 1, textDecoration: "line-through" }}>{e.text}</div>
              <button onClick={() => update(deleteErinnerung(e.id))} aria-label="Löschen" title="Löschen">✕</button>
            </div>
          ))}
        </div>
      )}

      {aktiv.length === 0 && erledigt.length === 0 && <p>🔔 Noch keine Erinnerungen. Setze Erinnerungen für Termine, Medikamente oder wichtige Aufgaben.</p>}
    </div>
  );
}
