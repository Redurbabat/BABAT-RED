import { useState } from "react";
import { Button } from "../../../../touch";
import { RedDisclosure } from "../../../../components/standard/RedDisclosure";
import { fmtDate } from "../../../../utils/date";
import type { NeuesEvent } from "../services/KalenderService";
import { lokalesKalenderDatum, normalisiereTerminUrl, serienAusnahmen } from "../services/KalenderEventDetails";

export function EventAdditionalFields({ form, onChange }: { form: NeuesEvent; onChange: (form: NeuesEvent) => void }) {
  const [ausnahme, setAusnahme] = useState("");
  const url = normalisiereTerminUrl(form.url ?? "");
  const ausnahmen = serienAusnahmen(form.ausnahmen);
  return <RedDisclosure title="Link, Farbe & Serienausnahmen" hint="Optionale Details desselben Termins">
    <div className="calendar-event-details red-touch-scope ui-touch-root">
      <label className="calendar-field">
        <span>Termin-Link (HTTP/HTTPS)</span>
        <input type="text" inputMode="url" value={form.url ?? ""} onChange={event => onChange({ ...form, url: event.target.value })} placeholder="https://…" />
      </label>
      {url && <a href={url} target="_blank" rel="noopener noreferrer">Termin-Link in neuem Fenster öffnen</a>}
      <label className="calendar-field">
        <span>Eigene Terminfarbe (leer = Kategorie)</span>
        <input value={form.farbe ?? ""} onChange={event => onChange({ ...form, farbe: event.target.value })}
          placeholder="#rrggbb" pattern="#[0-9a-fA-F]{6}" maxLength={7} />
      </label>
      {form.recur !== "none" && <>
        <p>Bearbeitet wird die ganze Serie ab dem gespeicherten Startdatum. Einzelne Tage kannst du auslassen, ohne die Serie zu löschen.</p>
        <label className="calendar-field">
          <span>Serientag auslassen</span>
          <input type="date" value={ausnahme} min={form.date} max={form.recurUntil || undefined} onChange={event => setAusnahme(event.target.value)} />
        </label>
        <Button variant="tinted" disabled={!lokalesKalenderDatum(ausnahme) || ausnahme < form.date || (Boolean(form.recurUntil) && ausnahme > form.recurUntil) || ausnahmen.includes(ausnahme)}
          onClick={() => { onChange({ ...form, ausnahmen: serienAusnahmen([...ausnahmen, ausnahme]) }); setAusnahme(""); }}>Tag auslassen</Button>
        {ausnahmen.length > 0 && <ul>{ausnahmen.map(datum => <li key={datum}>
          <span>{fmtDate(datum)} </span>
          <Button variant="plain" aria-label={`${fmtDate(datum)} wieder einschliessen`} onClick={() => onChange({ ...form, ausnahmen: ausnahmen.filter(d => d !== datum) })}>Wieder einschliessen</Button>
        </li>)}</ul>}
      </>}
    </div>
  </RedDisclosure>;
}
