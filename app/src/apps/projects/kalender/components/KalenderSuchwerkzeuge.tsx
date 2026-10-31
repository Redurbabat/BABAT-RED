import type { KalenderEvent } from "../../../../database/schema";
import { RedDisclosure } from "../../../../components/standard/RedDisclosure";
import { Button } from "../../../../touch";
import { fmtDate } from "../../../../utils/date";
import { kalenderMarkierungen, LEERE_KALENDERSUCHE, parseSmartQuery, type KalenderSuchfilter } from "../services/KalenderSuche";
import "./KalenderWerkzeuge.css";

export function KalenderSuchwerkzeuge({ events, query, today, filter, onChange, onShowDate }: {
  events: KalenderEvent[]; query: string; today: string; filter: KalenderSuchfilter;
  onChange: (filter: KalenderSuchfilter) => void; onShowDate: (date: string) => void;
}) {
  const set = <K extends keyof KalenderSuchfilter>(key: K, value: KalenderSuchfilter[K]) => onChange({ ...filter, [key]: value });
  const options = (key: "#" | "@") => [...new Set(events.flatMap(event => kalenderMarkierungen(`${event.title}\n${event.note}`, key)))].sort();
  const places = [...new Set(events.map(event => event.ort).filter(Boolean))].sort();
  const parsed = filter.datumssprache ? parseSmartQuery(query, new Date(`${today}T12:00:00`)) : null;
  return <RedDisclosure title="Suche verfeinern" hint="Zusatzfilter im angezeigten Zeitraum" className="calendar-quick-tools">
    <div className="calendar-search-tools red-touch-scope ui-touch-root">
      <label className="calendar-tool-check"><input type="checkbox" checked={filter.datumssprache} onChange={event => set("datumssprache", event.target.checked)} /> Datumsphrasen erkennen (z. B. „Meeting morgen“)</label>
      {parsed?.datum && <p role="status">Gesuchtes Datum: {fmtDate(parsed.datum)}. <Button variant="plain" onClick={() => onShowDate(parsed.datum!)}>Zum Datum wechseln</Button></p>}
      <div className="calendar-tool-grid">
        <label>Ab Datum<input type="date" value={filter.von} onChange={event => set("von", event.target.value)} /></label>
        <label>Bis Datum<input type="date" value={filter.bis} onChange={event => set("bis", event.target.value)} /></label>
        <label>Statusfilter<select aria-label="Statusfilter" value={filter.status} onChange={event => set("status", event.target.value as KalenderSuchfilter["status"])}>
          <option value="">Alle</option><option value="offen">Offen</option><option value="erledigt">Erledigt</option><option value="verpasst">Verpasst</option>
        </select></label>
        <label>Prioritätsfilter<select aria-label="Prioritätsfilter" value={filter.prio} onChange={event => set("prio", event.target.value as KalenderSuchfilter["prio"])}>
          <option value="">Alle</option><option value="hoch">Hoch</option><option value="mittel">Mittel</option><option value="niedrig">Niedrig</option>
        </select></label>
        <label>Tagfilter<select aria-label="Tagfilter" value={filter.tag} onChange={event => set("tag", event.target.value)}><option value="">Alle</option>{options("#").map(tag => <option key={tag} value={tag}>#{tag}</option>)}</select></label>
        <label>Personenfilter<select aria-label="Personenfilter" value={filter.person} onChange={event => set("person", event.target.value)}><option value="">Alle</option>{options("@").map(person => <option key={person} value={person}>@{person}</option>)}</select></label>
        <label>Ortsfilter<select aria-label="Ortsfilter" value={filter.ort} onChange={event => set("ort", event.target.value)}><option value="">Alle</option>{places.map(place => <option key={place}>{place}</option>)}</select></label>
        <label>Mindestens Minuten<input type="number" min={0} step={5} value={filter.minDauer} onChange={event => set("minDauer", event.target.value)} /></label>
        <label>Höchstens Minuten<input type="number" min={0} step={5} value={filter.maxDauer} onChange={event => set("maxDauer", event.target.value)} /></label>
      </div>
      <div className="calendar-tool-checks">
        <label className="calendar-tool-check"><input type="checkbox" checked={filter.nurNotizen} onChange={event => set("nurNotizen", event.target.checked)} /> Nur mit Notiz</label>
        <label className="calendar-tool-check"><input type="checkbox" checked={filter.nurGanztag} onChange={event => set("nurGanztag", event.target.checked)} /> Nur ganztägig</label>
      </div>
      <p>Tags und @Personen stammen nur aus Titel/Notiz der sichtbaren Termine. Dauerfilter nutzen bekannte Anfangs-/Endzeiten, keine geschätzte Dauer.</p>
      <Button variant="gray" onClick={() => onChange({ ...LEERE_KALENDERSUCHE })}>Zusatzfilter zurücksetzen</Button>
    </div>
  </RedDisclosure>;
}
