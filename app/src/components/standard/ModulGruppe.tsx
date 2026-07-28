import { Suspense, useEffect, useRef, useState } from "react";
import { renderModule, type ModuleCtx } from "../../registry/moduleRegistry";
import type { TabId } from "../../app/redOsSpaces";
import { domainVonTab } from "../../registry/navigationRegistry";
import { RedDomainIcon } from "../red-os/RedDomainIcon";
import { RedModuleIcon } from "../red-os/RedModuleIcon";
import { ViewLoader } from "../ViewLoader";
import "./ModulGruppe.css";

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

export function ModulGruppe({ titel, tabs, ctx, merkKey }: {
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

  const domainId = domainVonTab(tabs[0].tab).id;

  return (
    <div className="red-module-group" data-e2e={`gruppe-${merkKey}`}>
      <div className="red-module-group-heading">
        <span className="red-module-group-domain-icon">
          <RedDomainIcon domainId={domainId} size={18} />
        </span>
        <div>
          <h1>{titel}</h1>
          <span>{tabs.length} Module</span>
        </div>
      </div>
      <div ref={leisteRef} className="red-module-group-tabs" role="tablist" aria-label={`${titel} Module`}>
        {tabs.map((t) => {
          const fs = toolsFortschritt(t.tab);
          const komplett = fs && fs.n >= fs.m;
          return (
            <button
              key={t.tab}
              type="button"
              role="tab"
              className="red-module-group-tab"
              aria-selected={aktiv === t.tab}
              aria-pressed={aktiv === t.tab}
              onClick={() => wechsle(t.tab)}
            >
              <RedModuleIcon tab={t.tab} domainId={domainId} size={15} />
              <span>{t.label}</span>
              {fs && <small data-complete={komplett ? "1" : undefined}>{komplett ? "Fertig" : `${fs.n}/${fs.m}`}</small>}
            </button>
          );
        })}
      </div>
      <div className="red-module-group-content">
        <Suspense fallback={<ViewLoader />}>
          {renderModule(aktiv, ctx)}
        </Suspense>
      </div>
    </div>
  );
}
