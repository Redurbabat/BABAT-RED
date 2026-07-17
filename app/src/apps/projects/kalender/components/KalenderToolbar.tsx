import { useRef, useState, type ComponentType } from "react";
import {
  BarChart3,
  CalendarCheck2,
  CalendarDays,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Download,
  GanttChart,
  LayoutDashboard,
  Link2,
  ListTodo,
  Plus,
  Printer,
  Search,
  SquareKanban,
  Upload,
} from "lucide-react";
import type { Kategorie } from "../../../../database/schema";
import { CategoryFilterBar } from "./CategoryFilterBar";
import { leseWochenstart, setzeWochenstart } from "../services/KalenderGridService";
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
  categories: Kategorie[];
  activeCategoryIds: Set<string>;
  onToggleCategory: (catId: string) => void;
  onAllCategories: () => void;
  onNoCategories: () => void;
  query: string;
  onQueryChange: (query: string) => void;
  showConnected: boolean;
  onToggleConnected: () => void;
  onWeekStart?: () => void;
}

type CalendarIcon = ComponentType<{ size?: number; strokeWidth?: number; "aria-hidden"?: boolean }>;

const VIEW_ICONS: Record<ViewMode, CalendarIcon> = {
  cockpit: LayoutDashboard,
  tag: CalendarCheck2,
  woche: Columns3,
  monat: CalendarDays,
  jahr: CalendarRange,
  agenda: ListTodo,
  board: SquareKanban,
  timeline: GanttChart,
  statistik: BarChart3,
};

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
  categories,
  activeCategoryIds,
  onToggleCategory,
  onAllCategories,
  onNoCategories,
  query,
  onQueryChange,
  showConnected,
  onToggleConnected,
  onWeekStart,
}: KalenderToolbarProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [weekStart, setWeekStart] = useState(leseWochenstart());

  const toggleWeekStart = () => {
    const next = weekStart === "mo" ? "so" : "mo";
    setzeWochenstart(next);
    setWeekStart(next);
    onWeekStart?.();
  };

  return (
    <div className="calendar-toolbar">
      <div className="calendar-toolbar-primary">
        <div className="calendar-period-controls">
          {view !== "cockpit" && view !== "agenda" && view !== "board" && view !== "timeline" && (
            <button className="calendar-icon-action" onClick={() => onNavigate(-1)} aria-label="Vorheriger Zeitraum" title="Vorheriger Zeitraum"><ChevronLeft size={16} /></button>
          )}
          <button onClick={onToday}>Heute</button>
          {view !== "cockpit" && view !== "agenda" && view !== "board" && view !== "timeline" && (
            <button className="calendar-icon-action" onClick={() => onNavigate(1)} aria-label="Nächster Zeitraum" title="Nächster Zeitraum"><ChevronRight size={16} /></button>
          )}
          <strong>{headerLabel}</strong>
        </div>

        <div className="calendar-view-switcher" role="tablist" aria-label="Kalenderansicht">
          {(Object.keys(VIEW_LABELS) as ViewMode[]).map((mode) => {
            const Icon = VIEW_ICONS[mode];
            return (
              <button
                key={mode}
                role="tab"
                aria-selected={view === mode}
                className={view === mode ? "active" : ""}
                onClick={() => onViewChange(mode)}
                title={VIEW_LABELS[mode]}
              >
                <Icon aria-hidden size={14} strokeWidth={1.7} />
                <span>{VIEW_LABELS[mode]}</span>
              </button>
            );
          })}
        </div>

        <button className="calendar-primary-action" onClick={onNew}><Plus size={15} /> Neuer Termin</button>
      </div>

      <div className="calendar-toolbar-secondary">
        <label className="calendar-search-field">
          <Search size={15} aria-hidden />
          <input value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Termine, Orte, Notizen durchsuchen" aria-label="Kalender durchsuchen" />
        </label>

        <button className={showConnected ? "calendar-connected-toggle active" : "calendar-connected-toggle"} onClick={onToggleConnected} aria-pressed={showConnected}>
          <Link2 size={14} /> RED-Verbindungen
        </button>

        <div className="calendar-tool-actions" aria-label="Kalenderwerkzeuge">
          <button onClick={onExportIcs} title="Als ICS exportieren" aria-label="Als ICS exportieren"><Download size={14} /><span>ICS</span></button>
          <button onClick={onExportCsv} title="Als CSV exportieren" aria-label="Als CSV exportieren"><Download size={14} /><span>CSV</span></button>
          <button onClick={() => fileRef.current?.click()} title="ICS oder CSV importieren"><Upload size={14} /><span>Import</span></button>
          <button onClick={onPrint} title="Aktuelle Ansicht drucken"><Printer size={14} /><span>Drucken</span></button>
          <button onClick={toggleWeekStart} aria-pressed={weekStart === "so"} title="Ersten Wochentag wechseln"><CalendarDays size={14} /><span>Ab {weekStart === "mo" ? "Mo" : "So"}</span></button>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept=".ics,.csv,text/calendar,text/csv"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onImportFile(file);
            event.target.value = "";
          }}
        />
      </div>

      <CategoryFilterBar
        categories={categories}
        activeIds={activeCategoryIds}
        onToggle={onToggleCategory}
        onAll={onAllCategories}
        onNone={onNoCategories}
      />
    </div>
  );
}
