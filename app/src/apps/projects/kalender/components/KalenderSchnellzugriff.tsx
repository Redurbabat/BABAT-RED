import { Pin } from "lucide-react";
import type { DB, KalenderEvent } from "../../../../database/schema";
import { Button } from "../../../../touch";
import { RedDisclosure } from "../../../../components/standard/RedDisclosure";
import { fmtDate } from "../../../../utils/date";
import { kalenderPins, letzteKalenderTermine } from "../services/KalenderSchnellzugriff";
import "./KalenderWerkzeuge.css";

export function KalenderSchnellzugriff({ db, onOpen }: { db: DB; onOpen: (event: KalenderEvent) => void }) {
  // DB mutates nested arrays in place. Read on each snapshot, not an array-keyed memo.
  const pins = new Set(kalenderPins(db));
  const pinned = db.kalender.filter(event => pins.has(event.id));
  const recent = letzteKalenderTermine(db);
  if (!pinned.length && !recent.length) return null;
  const list = (events: KalenderEvent[], label: string) => <div className="calendar-shortcut-list">{events.map(event =>
    <Button key={event.id} variant="gray" aria-label={`${label}: ${event.title} öffnen`} onClick={() => onOpen(event)}>
      {pins.has(event.id) && <Pin size={14} aria-hidden="true" />}<span>{event.title}<small>{event.recur !== "none" ? "Serie ab " : ""}{fmtDate(event.date)}</small></span>
    </Button>)}</div>;
  return <RedDisclosure title="Kalender-Schnellzugriff" hint={`${pinned.length} angeheftet · ${recent.length} zuletzt geöffnet`} className="calendar-quick-tools">
    <div className="calendar-shortcuts red-touch-scope ui-touch-root">
      {pinned.length > 0 && <section><h3>Angeheftet</h3>{list(pinned, "Angeheftet")}</section>}
      {recent.length > 0 && <section><h3>Zuletzt geöffnet</h3>{list(recent, "Zuletzt")}</section>}
      <p>Verweise auf deine vorhandenen Termine, keine Kopien. Anheften ist im Bearbeitungsdialog möglich.</p>
    </div>
  </RedDisclosure>;
}
