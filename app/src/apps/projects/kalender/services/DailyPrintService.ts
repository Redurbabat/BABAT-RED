import type { KalenderEvent } from "../../../../database/schema";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function eventBetrifftTag(e: KalenderEvent, tag: string): boolean {
  const ende = e.endDate || e.date;
  return e.date <= tag && ende >= tag;
}

function baueTagesZeilen(events: KalenderEvent[], dateIso: string): string {
  const tagesEvents = events
    .filter((e) => eventBetrifftTag(e, dateIso))
    .slice()
    .sort((a, b) => (a.time || "").localeCompare(b.time || ""));

  if (!tagesEvents.length) {
    return `<li class="leer">Keine Termine</li>`;
  }

  return tagesEvents
    .map((e) => {
      const zeit = e.time ? escapeHtml(e.time) + (e.endTime ? `–${escapeHtml(e.endTime)}` : "") : "ganztägig";
      const ort = e.ort ? ` <span class="ort">· ${escapeHtml(e.ort)}</span>` : "";
      return `<li><span class="zeit">${zeit}</span> <span class="titel">${escapeHtml(e.title)}</span>${ort}</li>`;
    })
    .join("\n");
}

/**
 * Baut ein eigenständiges druckfähiges HTML-Dokument für die Tagesagenda EINES Tages.
 * Rein deterministisch – `dateIso` bestimmt den Tag, kein Date.now().
 * Mirrort bewusst Struktur/CSS von baueWochenAgendaHtml (WeeklyPrintService) für einheitliche Optik.
 */
export function baueTagesAgendaHtml(events: KalenderEvent[], dateIso: string, dayLabel: string): string {
  const zeilen = baueTagesZeilen(events, dateIso);

  return `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8" />
<title>Tagesagenda – ${escapeHtml(dayLabel)}</title>
<style>
  * { box-sizing: border-box; }
  body {
    font-family: -apple-system, "Segoe UI", Arial, sans-serif;
    color: #111;
    margin: 24px;
  }
  h1 {
    font-size: 20px;
    margin: 0 0 4px;
    border-bottom: 2px solid #111;
    padding-bottom: 8px;
  }
  h1 .datum {
    font-weight: 400;
    color: #555;
    font-size: 14px;
    display: block;
    margin-top: 4px;
  }
  section.tag {
    margin-top: 16px;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0 0 0 10px;
  }
  li {
    padding: 5px 0;
    border-bottom: 1px dashed #ddd;
    font-size: 14px;
  }
  li.leer {
    color: #888;
    font-style: italic;
    border-bottom: none;
  }
  .zeit {
    font-weight: 600;
    display: inline-block;
    min-width: 100px;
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
  <h1>${escapeHtml(dayLabel)}<span class="datum">${escapeHtml(dateIso)}</span></h1>
  <section class="tag">
    <ul>
      ${zeilen}
    </ul>
  </section>
</body>
</html>`;
}
