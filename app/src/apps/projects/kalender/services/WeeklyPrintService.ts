import type { KalenderEvent } from "../../../../database/schema";

const WOCHENTAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Addiert `tage` Tage zu einem ISO-Datum (YYYY-MM-DD), rein string-/UTC-basiert, deterministisch. */
function addTage(iso: string, tage: number): string {
  const [j, m, t] = iso.split("-").map(Number);
  const d = new Date(Date.UTC(j, (m || 1) - 1, t || 1));
  d.setUTCDate(d.getUTCDate() + tage);
  const jj = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const tt = String(d.getUTCDate()).padStart(2, "0");
  return `${jj}-${mm}-${tt}`;
}

function formatiereTagLabel(iso: string): string {
  const [j, m, t] = iso.split("-").map(Number);
  const d = new Date(Date.UTC(j, (m || 1) - 1, t || 1));
  const wochentag = WOCHENTAGE[d.getUTCDay()];
  return `${wochentag}, ${String(t).padStart(2, "0")}.${String(m).padStart(2, "0")}.${j}`;
}

function eventBetrifftTag(e: KalenderEvent, tag: string): boolean {
  const ende = e.endDate || e.date;
  return e.date <= tag && ende >= tag;
}

function baueTagAbschnitt(tag: string, events: KalenderEvent[]): string {
  const tagesEvents = events
    .filter((e) => eventBetrifftTag(e, tag))
    .slice()
    .sort((a, b) => (a.time || "").localeCompare(b.time || ""));

  const zeilen = tagesEvents.length
    ? tagesEvents
        .map((e) => {
          const zeit = e.time ? escapeHtml(e.time) + (e.endTime ? `–${escapeHtml(e.endTime)}` : "") : "ganztägig";
          const ort = e.ort ? ` <span class="ort">· ${escapeHtml(e.ort)}</span>` : "";
          return `<li><span class="zeit">${zeit}</span> <span class="titel">${escapeHtml(e.title)}</span>${ort}</li>`;
        })
        .join("\n")
    : `<li class="leer">Keine Termine</li>`;

  return `
    <section class="tag">
      <h2>${escapeHtml(formatiereTagLabel(tag))}</h2>
      <ul>
        ${zeilen}
      </ul>
    </section>`;
}

/**
 * Baut ein eigenständiges druckfähiges HTML-Dokument für die Wochenagenda.
 * Rein deterministisch – `weekStartIso` bestimmt die 7 Tage, kein Date.now().
 */
export function baueWochenAgendaHtml(events: KalenderEvent[], weekStartIso: string, weekLabel: string): string {
  const tage: string[] = [];
  for (let i = 0; i < 7; i++) tage.push(addTage(weekStartIso, i));

  const abschnitte = tage.map((tag) => baueTagAbschnitt(tag, events)).join("\n");

  return `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8" />
<title>Wochenagenda – ${escapeHtml(weekLabel)}</title>
<style>
  * { box-sizing: border-box; }
  body {
    font-family: -apple-system, "Segoe UI", Arial, sans-serif;
    color: #111;
    margin: 24px;
  }
  h1 {
    font-size: 20px;
    margin: 0 0 16px;
    border-bottom: 2px solid #111;
    padding-bottom: 8px;
  }
  section.tag {
    break-inside: avoid;
    margin-bottom: 14px;
  }
  section.tag h2 {
    font-size: 14px;
    margin: 0 0 4px;
    background: #f0f0f0;
    padding: 4px 8px;
    border-left: 4px solid #333;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0 0 0 10px;
  }
  li {
    padding: 3px 0;
    border-bottom: 1px dashed #ddd;
    font-size: 13px;
  }
  li.leer {
    color: #888;
    font-style: italic;
    border-bottom: none;
  }
  .zeit {
    font-weight: 600;
    display: inline-block;
    min-width: 90px;
  }
  .ort {
    color: #555;
    font-size: 12px;
  }
  @media print {
    body { margin: 8mm; }
  }
</style>
</head>
<body>
  <h1>Wochenagenda – ${escapeHtml(weekLabel)}</h1>
  ${abschnitte}
</body>
</html>`;
}
