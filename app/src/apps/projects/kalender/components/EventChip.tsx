import type { CSSProperties } from "react";
import { Clock3 } from "lucide-react";
import type { KalenderEvent } from "../../../../database/schema";
import { EVENT_PRIOS } from "../services/KalenderService";
import { terminFarbe, terminStatus } from "../services/KalenderEventDetails";

interface EventChipProps {
  event: KalenderEvent;
  color: string;
  onClick: () => void;
  compact?: boolean;
}

export function EventChip({ event, color, onClick, compact }: EventChipProps) {
  // Notion-Eigenschaften sichtbar machen (additiv): Priorität, erledigt, Subtask-Fortschritt.
  const prioFarbe = event.prio ? EVENT_PRIOS.find((p) => p.id === event.prio)?.farbe : undefined;
  const checkGesamt = event.checklist?.length ?? 0;
  const checkFertig = event.checklist?.filter((c) => c.done).length ?? 0;
  const status = terminStatus(event);
  const erledigt = status === "erledigt";
  const prioTitel = event.prio ? ` · Priorität ${event.prio}` : "";
  const checkTitel = checkGesamt ? ` · ${checkFertig}/${checkGesamt} erledigt` : "";

  return (
    <button
      className={compact ? "calendar-event-chip compact" : "calendar-event-chip"}
      onClick={(clickEvent) => {
        clickEvent.stopPropagation();
        onClick();
      }}
      title={`${event.time ? `${event.time} · ` : ""}${event.title}${prioTitel}${checkTitel}${status !== "offen" ? ` · ${status}` : ""}`}
      style={{ "--event-color": terminFarbe(event, color), opacity: erledigt ? 0.55 : undefined } as CSSProperties}
    >
      <i />
      {/* Prioritäts-Punkt (nur wenn gesetzt und nicht „—") */}
      {prioFarbe && prioFarbe !== "transparent" && (
        <span aria-hidden="true" style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: prioFarbe, flex: "0 0 auto", marginRight: 1 }} />
      )}
      {event.time && !compact && <span className="calendar-event-time"><Clock3 size={11} />{event.time}</span>}
      <strong style={erledigt ? { textDecoration: "line-through" } : undefined}>{event.title}</strong>
      {status === "verpasst" && <span> · verpasst</span>}
      {/* Subtask-Fortschritt */}
      {checkGesamt > 0 && !compact && (
        <span style={{ fontSize: 10, opacity: 0.75, marginLeft: 4, whiteSpace: "nowrap" }}>☑ {checkFertig}/{checkGesamt}</span>
      )}
    </button>
  );
}
