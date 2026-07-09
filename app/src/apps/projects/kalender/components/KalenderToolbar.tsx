import { useRef } from "react";
import type { Kategorie } from "../../../../database/schema";
import { CategoryFilterBar } from "./CategoryFilterBar";
import { VIEW_LABELS, type ViewMode } from "../services/ViewMode";

interface KalenderToolbarProps {
  view: ViewMode;
  onViewChange: (view: ViewMode) => void;
  headerLabel: string;
  onNavigate: (delta: number) => void;
  onToday: () => void;
  onNew: () => void;
  onExportIcs: () => void;
  onExportCsv: () => void;
  onImportFile: (file: File) => void;
  onPrint: () => void;
  onExportMarkdown: () => void;
  onExportHtml: () => void;
  kategorien: Kategorie[];
  aktiveCatIds: Set<string>;
  onToggleCat: (catId: string) => void;
  onAlleCat: () => void;
  onKeineCat: () => void;
}

export function KalenderToolbar({
  view,
  onViewChange,
  headerLabel,
  onNavigate,
  onToday,
  onNew,
  onExportIcs,
  onExportCsv,
  onImportFile,
  onPrint,
  onExportMarkdown,
  onExportHtml,
  kategorien,
  aktiveCatIds,
  onToggleCat,
  onAlleCat,
  onKeineCat,
}: KalenderToolbarProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: 4 }}>
          {view !== "agenda" && view !== "statistik" && (
            <>
              <button onClick={() => onNavigate(-1)}>◀</button>
              <button onClick={onToday}>Heute</button>
              <button onClick={() => onNavigate(1)}>▶</button>
            </>
          )}
        </div>
        <strong style={{ flex: 1 }}>{headerLabel}</strong>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          {(Object.keys(VIEW_LABELS) as ViewMode[]).map((v) => (
            <button
              key={v}
              onClick={() => onViewChange(v)}
              style={{ fontWeight: view === v ? 800 : 400, opacity: view === v ? 1 : 0.7 }}
            >
              {VIEW_LABELS[v]}
            </button>
          ))}
        </div>
        <button onClick={onNew}>＋ Neuer Termin</button>
      </div>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", fontSize: 12 }}>
        <button onClick={onExportIcs} title="Alle Termine als .ics exportieren">
          📤 ICS
        </button>
        <button onClick={onExportCsv} title="Alle Termine als .csv exportieren">
          📤 CSV
        </button>
        <button onClick={() => fileRef.current?.click()} title="Termine aus .ics oder .csv importieren">
          📥 Import
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".ics,.csv,text/calendar,text/csv"
          style={{ display: "none" }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onImportFile(file);
            e.target.value = "";
          }}
        />
        <button onClick={onPrint} title="Aktuelle Ansicht drucken">
          🖨️ Drucken
        </button>
        <button onClick={onExportMarkdown} title="Aktuelle Ansicht als Markdown kopieren">
          📋 Markdown
        </button>
        <button onClick={onExportHtml} title="Aktuelle Ansicht als .html herunterladen">
          🌐 HTML
        </button>
      </div>

      <CategoryFilterBar
        kategorien={kategorien}
        aktiveIds={aktiveCatIds}
        onToggle={onToggleCat}
        onAlle={onAlleCat}
        onKeine={onKeineCat}
      />
    </div>
  );
}
