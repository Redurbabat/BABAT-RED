import type { DB, KalenderEvent } from "../../../../database/schema";
import { importEvents, type Feiertag } from "../services/KalenderService";
import { monthMatrix, weekDays, type TagZelle } from "../services/KalenderGridService";
import { exportIcs, parseIcs } from "../services/IcsService";
import { exportCsv, parseCsv } from "../services/CsvService";
import { buildPrintHtml } from "../services/PrintService";
import { buildMarkdown } from "../services/ExportMarkdownService";
import { buildStandaloneHtml } from "../services/ExportHtmlService";
import type { ViewMode } from "../services/ViewMode";

function downloadBlob(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

interface Params {
  db: DB;
  update: (mutator: (db: DB) => void) => void;
  showToast: (msg: string) => void;
  view: ViewMode;
  anchor: string;
  today: string;
  year: number;
  month: number;
  expandedAll: KalenderEvent[];
  holidays: Feiertag[];
  headerLabel: string;
  catName: (catId: string) => string;
}

/** Bündelt Export/Import/Druck-Handler für KalenderView (Refactor zur Größenreduktion). */
export function useKalenderExportImport(p: Params) {
  function tagZellenFuerAktuelleAnsicht(): TagZelle[] | null {
    if (p.view === "monat") return monthMatrix(p.year, p.month, p.expandedAll, p.holidays).flat();
    if (p.view === "woche") return weekDays(p.anchor, p.expandedAll, p.holidays);
    if (p.view === "tag") {
      return [
        {
          date: p.anchor,
          inMonth: true,
          isToday: p.anchor === p.today,
          isWeekend: false,
          events: p.expandedAll.filter((e) => e.date <= p.anchor && (e.endDate || e.date) >= p.anchor),
          holidays: p.holidays.filter((h) => h.date === p.anchor),
        },
      ];
    }
    return null;
  }

  function handleExportIcs() {
    downloadBlob("kalender.ics", exportIcs(p.db.kalender), "text/calendar");
    p.showToast("ICS-Export gespeichert!");
  }

  function handleExportCsv() {
    downloadBlob("kalender.csv", exportCsv(p.db.kalender), "text/csv");
    p.showToast("CSV-Export gespeichert!");
  }

  function handleImportFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const isIcs = file.name.toLowerCase().endsWith(".ics") || text.includes("BEGIN:VCALENDAR");
      const parsed = isIcs ? parseIcs(text) : parseCsv(text);
      if (parsed.length === 0) {
        p.showToast("Keine Termine gefunden.");
        return;
      }
      p.update(importEvents(parsed));
      p.showToast(`${parsed.length} Termine importiert!`);
    };
    reader.readAsText(file);
  }

  function handlePrint() {
    const tage = tagZellenFuerAktuelleAnsicht();
    if (!tage) {
      p.showToast("Drucken funktioniert in Tag-, Wochen- oder Monatsansicht.");
      return;
    }
    const html = buildPrintHtml(p.headerLabel, tage, p.catName);
    const win = window.open("", "_blank");
    if (!win) {
      p.showToast("Popup wurde blockiert – bitte Popups erlauben.");
      return;
    }
    win.document.write(html);
    win.document.close();
    win.focus();
    win.print();
  }

  async function handleExportMarkdown() {
    const tage = tagZellenFuerAktuelleAnsicht();
    if (!tage) {
      p.showToast("Markdown-Export funktioniert in Tag-, Wochen- oder Monatsansicht.");
      return;
    }
    const markdown = buildMarkdown(p.headerLabel, tage, p.catName);
    try {
      await navigator.clipboard.writeText(markdown);
      p.showToast("Markdown in Zwischenablage kopiert!");
    } catch {
      downloadBlob("kalender.md", markdown, "text/markdown");
      p.showToast("Markdown-Datei heruntergeladen!");
    }
  }

  function handleExportHtml() {
    const tage = tagZellenFuerAktuelleAnsicht();
    if (!tage) {
      p.showToast("HTML-Export funktioniert in Tag-, Wochen- oder Monatsansicht.");
      return;
    }
    const html = buildStandaloneHtml(p.headerLabel, tage, p.catName);
    downloadBlob("kalender.html", html, "text/html");
    p.showToast("HTML-Datei heruntergeladen!");
  }

  return { handleExportIcs, handleExportCsv, handleImportFile, handlePrint, handleExportMarkdown, handleExportHtml };
}
