import { featureCatalog, type CatalogDomain, type CatalogModule } from "../kernel/registry/featureCatalog";
import type { TabId } from "../app/redOsSpaces";
import type { DB } from "../database/schema";
import { iso } from "../utils/date";

/* 🔢 Badge-Rechner LAZY (Boot-Pfad-Regel aus core/module.ts): heutePlan/
 * budgetUebersicht kommen per dynamischem import() aus navigationBadges.ts —
 * bis dahin zeigen die zwei Badges 0. Nach dem Laden stößt "red-badges" die
 * Shell an (gleiches Muster wie red-module-flags). */
const badgeFns: {
  heutePlan?: typeof import("./navigationBadges").heutePlan;
  budgetUebersicht?: typeof import("./navigationBadges").budgetUebersicht;
  dringendeSignale?: typeof import("./navigationBadges").dringendeSignale;
  countdownsBald?: typeof import("./navigationBadges").countdownsBald;
  offeneVorschlaegeGecacht?: typeof import("./navigationBadges").offeneVorschlaegeGecacht;
} = {};
void import("./navigationBadges").then((m) => {
  badgeFns.heutePlan = m.heutePlan;
  badgeFns.budgetUebersicht = m.budgetUebersicht;
  badgeFns.dringendeSignale = m.dringendeSignale;
  badgeFns.countdownsBald = m.countdownsBald;
  badgeFns.offeneVorschlaegeGecacht = m.offeneVorschlaegeGecacht;
  if (typeof window !== "undefined") window.dispatchEvent(new Event("red-badges"));
}).catch(() => { /* Badges sind Komfort — die Nav läuft auch ohne */ });

/* ============================================================
 * 🧭 Navigations-Registry — die 11 Haupt-Domänen der obersten Ebene.
 * Verdichtet die früher ~59 Top-Level-Spaces zu 11 Domänen; die Module
 * erscheinen als Sub-Nav ihrer Domäne. Reine Anzeige-Schicht: Routing,
 * SpaceId und die Module-Registry bleiben unangetastet (jedes Modul rendert
 * weiter über seinen Tab). Alte Hash-Routen (#/lexis …) bleiben gültig.
 * ============================================================ */


export interface NavModul extends CatalogModule { badge?: (db: DB) => number }
export interface NavDomain extends Omit<CatalogDomain, "module"> { module: NavModul[] }

const badges: Partial<Record<TabId, (db: DB) => number>> = {
  "denknetz": (db) => badgeFns.offeneVorschlaegeGecacht?.(db) ?? 0,
  "mitarbeiter": (db) => badgeFns.dringendeSignale?.(db) ?? 0,
  "countdowns": () => badgeFns.countdownsBald?.() ?? 0,
  "lernheute": (db) => badgeFns.heutePlan?.(db).wdh.length ?? 0,
  "schuleelektro": (db) => (db.hausaufgaben || []).filter((h) => !h.done && h.faellig && h.faellig <= iso(new Date())).length,
  "budget": (db) => badgeFns.budgetUebersicht?.(db).filter((z) => z.budget > 0 && z.prozent >= 100).length ?? 0,
  "settings": (db) => {
        const l = db.settings?.lastBackup;
        return !l || (Date.now() - Date.parse(l)) / 86_400_000 >= 7 ? 1 : 0;
      },
};

/** Compatibility adapter; inventory is owned by kernel/registry/featureCatalog. */
export const DOMAINS: NavDomain[] = featureCatalog.map(domain => ({
  ...domain,
  module: domain.module.map(module => ({
    ...module,
    ...(badges[module.tab] ? { badge: badges[module.tab] } : {}),
  })),
}));


/** Erster SICHTBARER Tab einer Domäne — geöffnet, wenn man die Domänen-Kachel klickt.
 * Versteckte Module (z. B. ai→redos) würden sonst ohne aktiven Sub-Nav-Eintrag landen. */
export function domainHome(d: NavDomain): TabId {
  return (d.module.find((m) => !m.versteckt) ?? d.module[0]).tab;
}

/** Domäne, die den aktiven Tab enthält (für Highlight + Sub-Nav). */
export function domainVonTab(tab: TabId): NavDomain {
  return DOMAINS.find((d) => d.module.some((m) => m.tab === tab)) ?? DOMAINS[0];
}

/** ⭐ Lookup Tab → {label, icon} über alle Domänen (für Favoriten-Reihe u. a.). */
let tabMetaCache: Partial<Record<TabId, NavModul>> | null = null;
export function alleTabsMitMeta(): Partial<Record<TabId, NavModul>> {
  if (!tabMetaCache) {
    tabMetaCache = {};
    for (const d of DOMAINS) for (const m of d.module) tabMetaCache[m.tab] = m;
  }
  return tabMetaCache;
}
