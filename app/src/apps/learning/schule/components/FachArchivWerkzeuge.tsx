import { Button, Toggle } from "../../../../touch";
import type { Fach } from "../../../../database/schema";
import { useDB } from "../../../../hooks/useDB";
import { toggleFachArchiv } from "../services/SchuleService";

export function FachArchivWerkzeuge({ fach }: { fach: Fach }) {
  const [, update] = useDB();
  return <div className="red-touch-scope ui-touch-root" style={{ marginBlock: "var(--red-space-3)" }}>
    <Button variant="gray" aria-pressed={Boolean(fach.archiviert)} onClick={() => update(toggleFachArchiv(fach.id))}>
      {fach.archiviert ? "Fach wieder aktivieren" : "Fach archivieren"}
    </Button>
    <p style={{ fontSize: 13, color: "var(--red-text-secondary)" }}>Nur aus der aktiven Fächerliste ausblenden. Noten, Karten, Termine und Auswertungen bleiben erhalten. Über „Archivierte Fächer anzeigen“ jederzeit wieder öffnen.</p>
  </div>;
}
export function FachArchivFilter({ anzahl, checked, onChange }: { anzahl: number; checked: boolean; onChange: (checked: boolean) => void }) {
  return anzahl > 0 ? <div className="red-touch-scope ui-touch-root">
    <Toggle label={`Archivierte Fächer anzeigen (${anzahl})`} checked={checked} onChange={onChange} />
  </div> : null;
}
