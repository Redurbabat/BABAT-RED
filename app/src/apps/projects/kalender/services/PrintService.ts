import type { TagZelle } from "./KalenderGridService";
import { fmtDate, weekday } from "../../../../utils/date";

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function tagHtml(tag: TagZelle, kategorieName: (catId: string) => string): string {
  const datumLabel = `${weekday(tag.date)}, ${fmtDate(tag.date)}`;

  const feiertage = tag.holidays
    .map((h) => `<div class="feiertag">🎌 ${esc(h.title)}</div>`)
    .join("");

  const termine = tag.events.length
    ? tag.events
        .map((e) => {
          const zeit = e.time ? `${e.time}${e.endTime ? "–" + e.endTime : ""}` : "ganztägig";
          const ort = e.ort ? ` <span class="ort">· ${esc(e.ort)}</span>` : "";
          const kat = e.catId ? ` <span class="kat">[${esc(kategorieName(e.catId))}]</span>` : "";
          return `<li><span class="zeit">${esc(zeit)}</span> <span class="titel">${esc(e.title)}</span>${ort}${kat}</li>`;
        })
        .join("")
    : `<li class="leer">Keine Termine</li>`;

  return `
    <section class="tag">
      <h2>${esc(datumLabel)}</h2>
      ${feiertage}
      <ul class="termine">${termine}</ul>
      <div class="notizen">
        <div class="notizen-label">Notizen</div>
        <div class="linie"></div>
        <div class="linie"></div>
        <div class="linie"></div>
      </div>
    </section>
  `;
}

/**
 * Baut ein vollständiges, eigenständiges HTML-Dokument für den Druck eines
 * Tages-/Wochenplans (A4, schwarz auf weiß, tintensparend). Der Aufrufer
 * öffnet den String in einem neuen Fenster/iframe und ruft selbst
 * window.print() auf.
 */
export function buildPrintHtml(
  title: string,
  tage: TagZelle[],
  kategorieName: (catId: string) => string
): string {
  const tagBloecke = tage.map((t) => tagHtml(t, kategorieName)).join("");

  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8" />
<title>${esc(title)}</title>
<style>
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    background: #ffffff;
    color: #111111;
    font-family: -apple-system, "Segoe UI", Arial, sans-serif;
  }
  body {
    padding: 1.5cm;
  }
  h1 {
    font-size: 20px;
    margin: 0 0 12px 0;
    border-bottom: 2px solid #111111;
    padding-bottom: 8px;
  }
  .tag {
    break-inside: avoid;
    page-break-inside: avoid;
    border: 1px solid #999999;
    border-radius: 4px;
    padding: 10px 14px;
    margin-bottom: 14px;
  }
  .tag h2 {
    font-size: 15px;
    margin: 0 0 6px 0;
    text-transform: capitalize;
  }
  .feiertag {
    font-size: 12px;
    color: #444444;
    margin-bottom: 4px;
  }
  ul.termine {
    list-style: none;
    margin: 6px 0;
    padding: 0;
  }
  ul.termine li {
    font-size: 13px;
    padding: 3px 0;
    border-bottom: 1px dotted #cccccc;
  }
  ul.termine li:last-child {
    border-bottom: none;
  }
  ul.termine li.leer {
    color: #777777;
    font-style: italic;
  }
  .zeit {
    display: inline-block;
    min-width: 90px;
    font-variant-numeric: tabular-nums;
    font-weight: 600;
  }
  .titel {
    font-weight: 500;
  }
  .ort, .kat {
    color: #555555;
    font-size: 12px;
  }
  .notizen {
    margin-top: 10px;
  }
  .notizen-label {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #777777;
    margin-bottom: 4px;
  }
  .linie {
    border-bottom: 1px solid #dddddd;
    height: 18px;
  }

  @media print {
    @page {
      size: A4;
      margin: 1.5cm;
    }
    body {
      padding: 0;
    }
    .tag {
      border-color: #000000;
    }
  }
</style>
</head>
<body>
  <h1>${esc(title)}</h1>
  ${tagBloecke}
</body>
</html>`;
}
