import { AlertTriangle, Link2, ShieldCheck, Trash2 } from "lucide-react";
import type { KalenderEvent } from "../../../../database/schema";
import type { EventKonflikt } from "../services/ConflictService";
import type { DuplikatPaar } from "../services/DuplicateFinderService";
import { CountdownWidget } from "./CountdownWidget";
import { fmtDate } from "../../../../utils/date";

interface InsightsPanelProps {
  today: string;
  countdownEvents: KalenderEvent[];
  onEventClick: (event: KalenderEvent) => void;
  conflicts: EventKonflikt[];
  duplicates: DuplikatPaar[];
  onDeleteDuplicate: (id: string) => void;
  showConnected: boolean;
  onToggleConnected: () => void;
}

export function InsightsPanel({
  today,
  countdownEvents,
  onEventClick,
  conflicts,
  duplicates,
  onDeleteDuplicate,
  showConnected,
  onToggleConnected,
}: InsightsPanelProps) {
  return (
    <div className="calendar-insights">
      <CountdownWidget events={countdownEvents} today={today} onEventClick={onEventClick} />

      <section className="calendar-insight-panel">
        <header><Link2 size={15} /><div><span>RED-Verbindungen</span><strong>{showConnected ? "Aktiv" : "Pausiert"}</strong></div></header>
        <p>Learning, Health, Ziele, Erinnerungen und Finance erscheinen als schreibgeschützte Signale.</p>
        <button className={showConnected ? "active" : ""} onClick={onToggleConnected} aria-pressed={showConnected}>{showConnected ? "Verbindungen ausblenden" : "Verbindungen einblenden"}</button>
      </section>

      <section className={`calendar-insight-panel${conflicts.length ? " warning" : " success"}`}>
        <header>{conflicts.length ? <AlertTriangle size={15} /> : <ShieldCheck size={15} />}<div><span>Zeitprüfung</span><strong>{conflicts.length ? `${conflicts.length} Konflikte` : "Keine Konflikte"}</strong></div></header>
        {conflicts.length > 0 ? (
          <div className="calendar-conflict-list">
            {conflicts.slice(0, 5).map((conflict, index) => (
              <div key={`${conflict.a.id}-${conflict.b.id}-${index}`}>
                <span>{fmtDate(conflict.a.date)}</span>
                <strong>{conflict.a.title}</strong>
                <em>überschneidet sich mit {conflict.b.title}</em>
              </div>
            ))}
          </div>
        ) : <p>Alle terminierten Blöcke sind zeitlich sauber getrennt.</p>}
      </section>

      {duplicates.length > 0 && (
        <section className="calendar-insight-panel">
          <header><AlertTriangle size={15} /><div><span>Datenpflege</span><strong>{duplicates.length} mögliche Duplikate</strong></div></header>
          <div className="calendar-duplicate-list">
            {duplicates.slice(0, 5).map((duplicate, index) => (
              <div key={`${duplicate.a.id}-${duplicate.b.id}-${index}`}>
                <span><strong>{duplicate.a.title}</strong><em>{fmtDate(duplicate.a.date)} · {duplicate.grund}</em></span>
                <button className="calendar-icon-action danger" onClick={() => onDeleteDuplicate(duplicate.b.id)} aria-label={`Duplikat ${duplicate.b.title} löschen`} title="Duplikat löschen"><Trash2 size={13} /></button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
