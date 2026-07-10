import type { DB, KalenderEvent } from "../../../../../database/schema";
import { catColor, catName, type Feiertag } from "../../services/KalenderService";
import { fmtDate } from "../../../../../utils/date";

const RECUR_LABELS: Record<KalenderEvent["recur"], string> = {
  none: "Keine",
  daily: "Täglich",
  weekly: "Wöchentlich",
  monthly: "Monatlich",
  yearly: "Jährlich 🎂",
};

interface AgendaViewProps {
  db: DB;
  upcoming: KalenderEvent[];
  past: KalenderEvent[];
  holidays: Feiertag[];
  onEdit: (event: KalenderEvent) => void;
  onDelete: (id: string) => void;
  /** 500er #309: „wahrgenommen"-Haken für vergangene Termine. */
  onToggleErledigt?: (id: string) => void;
}

export function AgendaView({ db, upcoming, past, holidays, onEdit, onDelete, onToggleErledigt }: AgendaViewProps) {
  return (
    <>
      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Anstehend ({upcoming.length})</h3>
        {upcoming.length === 0 && holidays.length === 0 && <p>Keine anstehenden Einträge.</p>}
        {upcoming.map((e) => (
          <div
            key={e.id + e.date}
            style={{ display: "flex", alignItems: "center", gap: 10, padding: 10, borderRadius: 12, background: "var(--panel-2)", marginBottom: 8 }}
          >
            <span style={{ width: 10, height: 34, borderRadius: 5, background: catColor(db, e.catId) }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700 }}>{e.title}</div>
              <div style={{ fontSize: 12, opacity: 0.7 }}>
                {fmtDate(e.date)}
                {e.endDate && e.endDate !== e.date ? ` – ${fmtDate(e.endDate)}` : ""}
                {e.time ? ` · ${e.time}` : ""}
                {e.ort ? ` · ${e.ort}` : ""}
                {" · "}
                {catName(db, e.catId)}
                {e.recur !== "none" ? ` · 🔁 ${RECUR_LABELS[e.recur]}` : ""}
              </div>
            </div>
            <button onClick={() => onEdit(e)}>✏️</button>
            <button onClick={() => onDelete(e.id)}>✕</button>
          </div>
        ))}
        {holidays.map((h) => (
          <div
            key={h.id}
            style={{ display: "flex", alignItems: "center", gap: 10, padding: 10, borderRadius: 12, background: "var(--panel-2)", marginBottom: 8, opacity: 0.7 }}
          >
            <span style={{ width: 10, height: 34, borderRadius: 5, background: "#ef4444" }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700 }}>{h.title}</div>
              <div style={{ fontSize: 12, opacity: 0.7 }}>{fmtDate(h.date)} · Feiertag</div>
            </div>
          </div>
        ))}
      </div>

      {past.length > 0 && (
        <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16, opacity: 0.7 }}>
          <h3 style={{ marginTop: 0 }}>Vergangen ({past.length})</h3>
          {past.slice(0, 10).map((e) => (
            <div key={e.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6 }}>
              <span style={{ width: 10, height: 24, borderRadius: 5, background: catColor(db, e.catId) }} />
              <div style={{ flex: 1 }}>{e.erledigt ? "✓ " : ""}{e.title}</div>
              <div style={{ fontSize: 12 }}>{fmtDate(e.date)}</div>
              {onToggleErledigt && (
                <button
                  onClick={() => onToggleErledigt(e.id)}
                  title={e.erledigt ? "Als nicht wahrgenommen markieren" : "Als wahrgenommen abhaken (Wochen-Rückblick)"}
                >{e.erledigt ? "↩" : "✓"}</button>
              )}
              <button onClick={() => onDelete(e.id)}>✕</button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
