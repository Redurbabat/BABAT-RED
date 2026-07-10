import type { KalenderEvent } from "../../../../database/schema";
import type { EventKonflikt } from "../services/ConflictService";
import type { DuplikatPaar } from "../services/DuplicateFinderService";
import type { WochenRueckblick } from "../services/KalenderService";
import { CountdownWidget } from "./CountdownWidget";
import { fmtDate } from "../../../../utils/date";

interface InsightsPanelProps {
  today: string;
  countdownEvents: KalenderEvent[];
  onEventClick: (event: KalenderEvent) => void;
  conflicts: EventKonflikt[];
  duplicates: DuplikatPaar[];
  onDeleteDuplicate: (id: string) => void;
  zeigeVerbunden: boolean;
  onToggleVerbunden: () => void;
  /** 500er #309: geplante vs. wahrgenommene Termine der letzten 7 Tage. */
  rueckblick?: WochenRueckblick;
}

export function InsightsPanel({
  today,
  countdownEvents,
  onEventClick,
  conflicts,
  duplicates,
  onDeleteDuplicate,
  zeigeVerbunden,
  onToggleVerbunden,
  rueckblick,
}: InsightsPanelProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <CountdownWidget events={countdownEvents} today={today} onEventClick={onEventClick} />

      <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, opacity: 0.8, cursor: "pointer" }}>
        <input type="checkbox" checked={zeigeVerbunden} onChange={onToggleVerbunden} />
        🔗 Verbundene Termine anzeigen (Geburtstage, Ziel-Fristen, Erinnerungen, Kreditraten, Abos)
      </label>

      {rueckblick && rueckblick.geplant > 0 && (
        <div style={{ fontSize: 12, opacity: 0.8 }} data-e2e="wochen-rueckblick">
          🗓 Wochen-Rückblick: {rueckblick.wahrgenommen}/{rueckblick.geplant} Termine der letzten 7 Tage wahrgenommen
          {rueckblick.wahrgenommen < rueckblick.geplant && " — in der Agenda unter ‚Vergangen' abhaken"}
        </div>
      )}

      {conflicts.length > 0 && (
        <div style={{ border: "1px solid #f59e0b", borderRadius: 12, padding: 10, background: "rgba(245,158,11,0.08)" }}>
          <strong style={{ fontSize: 13 }}>⚠️ {conflicts.length} Terminkonflikt(e)</strong>
          {conflicts.slice(0, 5).map((c, i) => (
            <div key={i} style={{ fontSize: 12, marginTop: 4 }}>
              {fmtDate(c.a.date)}: „{c.a.title}" ({c.a.time}) überschneidet sich mit „{c.b.title}" ({c.b.time})
            </div>
          ))}
        </div>
      )}

      {duplicates.length > 0 && (
        <div style={{ border: "1px solid #e5e4e7", borderRadius: 12, padding: 10 }}>
          <strong style={{ fontSize: 13 }}>🧹 {duplicates.length} mögliche Duplikat(e)</strong>
          {duplicates.slice(0, 5).map((d, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, marginTop: 4 }}>
              <span style={{ flex: 1 }}>
                „{d.a.title}" · {fmtDate(d.a.date)} — {d.grund}
              </span>
              <button onClick={() => onDeleteDuplicate(d.b.id)}>Duplikat löschen</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
