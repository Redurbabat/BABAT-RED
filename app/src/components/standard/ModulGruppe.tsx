import { Suspense, useEffect, useRef, useState } from "react";
import { renderModule, type ModuleCtx } from "../../registry/moduleRegistry";
import type { TabId } from "../../app/redOsSpaces";
import { ViewLoader } from "../ViewLoader";

/* ============================================================
 * 🗂 ModulGruppe (Phase 2, REGEL 36) — DIE generische App-Shell-Gruppe:
 * eine Domäne zeigt in der Nav nur App-Home + max. 4 Gruppen; jede alte
 * Ansicht bleibt vollständig erhalten und rendert hier als Unteransicht
 * (Chip-Leiste, Muster ElektrikerView/LexisView). Nichts gelöscht —
 * alte Tab-Links bleiben über den Router gültig. Zuletzt offener
 * Unter-Tab wird je Gruppe gemerkt (sessionStorage). Erstnutzer:
 * Learning (Nachtschicht) · jetzt auch Home/Brain/Health/AI.
 * ============================================================ */

export interface GruppenTab {
  tab: TabId;
  label: string;
  icon: string;
}

/* 🔧 Tools-Explorer-Fortschritt für den Werkstätten-/Tech-Labs-Hub (Welle 11 #37):
 * zeigt „entdeckt/gesamt" auf der Chip, sofern die Szene schon einmal offen war.
 * Nur für die bekannten Explorer-Welten; andere Domänen bleiben unberührt. */
const TOOLS_TITEL: Record<string, string> = {
  garage: "RED Garage", workshop: "RED Workshop", engineer: "RED Engineer", electric: "RED Electric",
  labor: "RED Labor", robotics: "RED Robotics", drone: "RED Drone", builder: "RED Builder", home3d: "RED Home",
};
function toolsFortschritt(tab: string): { n: number; m: number } | null {
  const titel = TOOLS_TITEL[tab];
  if (!titel) return null;
  try {
    const m = Number(localStorage.getItem(`redOs.tools.entdeckt.${titel}.total`) || 0);
    if (!m) return null;
    const n = (JSON.parse(localStorage.getItem(`redOs.tools.entdeckt.${titel}`) || "[]") as unknown[]).length;
    return { n, m };
  } catch { return null; }
}

export function ModulGruppe({ titel, icon, tabs, ctx, merkKey }: {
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
        {tabs.map((t) => {
          const fs = toolsFortschritt(t.tab);
          const komplett = fs && fs.n >= fs.m;
          return (
            <button key={t.tab} className="wow-chip" aria-pressed={aktiv === t.tab}
              onClick={() => wechsle(t.tab)}
              style={{ cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0, ...(aktiv === t.tab ? { outline: "2px solid var(--active-accent, #f59e0b)", fontWeight: 700 } : {}) }}>
              {t.icon} {t.label}
              {fs && <span style={{ marginLeft: 6, fontSize: 10.5, opacity: 0.85, color: komplett ? "#4ade80" : "inherit" }}>{komplett ? "🏅" : `${fs.n}/${fs.m}`}</span>}
            </button>
          );
        })}
      </div>
      <Suspense fallback={<ViewLoader />}>
        {renderModule(aktiv, ctx)}
      </Suspense>
    </div>
  );
}
