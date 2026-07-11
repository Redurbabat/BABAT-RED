import type { KalenderEvent } from "../../../../database/schema";

/**
 * Baut eine reine Text-Checkliste für EINEN Tag zum Kopieren in die
 * Zwischenablage (Chat/Notiz-App) — bewusst ANDERS als der Markdown-Export
 * (DayMarkdownExportService), der eine .md-Datei zum Download erzeugt.
 * Rein/deterministisch: dateIso kommt von außen, kein Date.now().
 */
export function baueTagesCheckliste(events: KalenderEvent[], dateIso: string): string {
  const [jahr, monat, tag] = dateIso.split("-");
  const datumFormatiert = tag && monat && jahr ? `${tag}.${monat}.${jahr}` : dateIso;

  const tagesEvents = events
    .filter((e) => e.date <= dateIso && (e.endDate || e.date) >= dateIso)
    .slice()
    .sort((a, b) => (a.time || "").localeCompare(b.time || ""));

  const lines: string[] = [`Termine am ${datumFormatiert}:`];

  if (tagesEvents.length === 0) {
    lines.push("Keine Termine.");
  } else {
    for (const e of tagesEvents) {
      const zeit = e.time || "--:--";
      lines.push(`- [ ] ${zeit} ${e.title}`);
    }
  }

  return lines.join("\n");
}
