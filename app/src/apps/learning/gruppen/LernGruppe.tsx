import { Suspense, useEffect, useRef, useState } from "react";
import { renderModule, type ModuleCtx } from "../../../registry/moduleRegistry";
import type { TabId } from "../../../app/redOsSpaces";
import { ViewLoader } from "../../../components/ViewLoader";

/* ============================================================
 * 🗂 LernGruppe (Nachtschicht Block 3 — Tab-Konsolidierung):
 * Learning zeigt in der Nav nur noch App-Home + 4 Gruppen; JEDE alte
 * Ansicht bleibt vollständig erhalten und rendert hier als Unteransicht
 * (Chip-Leiste, Muster ElektrikerView/LexisView). Nichts gelöscht —
 * alte Tab-Links bleiben über den Router gültig.
 * Der zuletzt offene Unter-Tab wird je Gruppe gemerkt (sessionStorage).
 * ============================================================ */

export interface GruppenTab {
  tab: TabId;
  label: string;
  icon: string;
}

export function LernGruppe({ titel, icon, tabs, ctx, merkKey }: {
  titel: string;
  icon: string;
  tabs: GruppenTab[];
  ctx: ModuleCtx;
  merkKey: string;
}) {
  const [aktiv, setAktiv] = useState<TabId>(() => {
    try {
      const gemerkt = sessionStorage.getItem(merkKey) as TabId | null;
      return gemerkt && tabs.some((t) => t.tab === gemerkt) ? gemerkt : tabs[0].tab;
    } catch { return tabs[0].tab; }
  });
  const leisteRef = useRef<HTMLDivElement>(null);

  const wechsle = (t: TabId) => {
    setAktiv(t);
    try { sessionStorage.setItem(merkKey, t); } catch { /* voll */ }
  };

  // A3/Block 4: aktiver Chip immer sichtbar (Auto-Scroll in der Leiste, mobile!)
  useEffect(() => {
    const el = leisteRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    el?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [aktiv]);

  return (
    <div data-e2e={`gruppe-${merkKey}`}>
      <div style={{ display: "flex", gap: 8, alignItems: "baseline", flexWrap: "wrap", marginBottom: 6 }}>
        <h1 style={{ margin: 0, fontSize: 22 }}>{icon} {titel}</h1>
        <span style={{ fontSize: 11.5, opacity: 0.55 }}>{tabs.length} Bereiche</span>
      </div>
      <div ref={leisteRef} style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 8, marginBottom: 10, scrollbarWidth: "thin" }}>
        {tabs.map((t) => (
          <button key={t.tab} className="wow-chip" aria-pressed={aktiv === t.tab}
            onClick={() => wechsle(t.tab)}
            style={{ cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0, ...(aktiv === t.tab ? { outline: "2px solid var(--active-accent, #f59e0b)", fontWeight: 700 } : {}) }}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>
      <Suspense fallback={<ViewLoader />}>
        {renderModule(aktiv, ctx)}
      </Suspense>
    </div>
  );
}
