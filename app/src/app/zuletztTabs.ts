import type { TabId } from "./redOsSpaces";

/* 🕘 „Zuletzt besucht" (500er-Liste #6) — merkt die letzten Tabs
 * geräte-lokal (localStorage, kein DB-Rauschen). App.tsx ruft
 * merkeTabBesuch bei jedem Tab-Wechsel; das Dashboard-Widget liest. */

const KEY = "redOs.zuletztTabs";
const MAX = 8;

/* 🔵 „Neu hier?"-Punkt (500er #33): dauerhafte Menge ALLER je geöffneten
 * Tabs (ohne Kappe — nur Tab-IDs, winzig). Die Shell zeigt an nie
 * geöffneten Modulen einen Punkt. */
const BESUCHT_KEY = "redOs.besuchteTabs";

export function leseBesuchte(): Set<string> {
  try {
    const roh = JSON.parse(localStorage.getItem(BESUCHT_KEY) ?? "null");
    // Erststart: mit den „zuletzt"-Tabs vorbefüllen, damit Bestandsnutzer
    // nicht überall Punkte sehen.
    return new Set(Array.isArray(roh) ? roh : leseZuletztTabs());
  } catch {
    return new Set();
  }
}

export function wurdeBesucht(tab: TabId): boolean {
  return leseBesuchte().has(tab);
}

/* 📊 500er #40: Öffnungen je Tab in der AKTUELLEN Woche (Ausblende-Hilfe
 * im Modul-Manager). Nur die laufende Woche wird gehalten — winzig. */
const NUTZUNG_KEY = "redOs.tabNutzung";
const NUTZUNG_V3_KEY = "redOs.tabUsage.v3";
const NINETY_DAYS_MS = 90 * 86_400_000;

type UsageEvent = { tab: TabId; usedAt: string };

export interface TabUsageStats {
  count7Days: number;
  count30Days: number;
  count90Days: number;
  lastUsedAt?: string;
}

function readUsageEvents(now = Date.now()): UsageEvent[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(NUTZUNG_V3_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is UsageEvent => {
      if (!item || typeof item !== "object") return false;
      const candidate = item as Partial<UsageEvent>;
      const timestamp = typeof candidate.usedAt === "string" ? Date.parse(candidate.usedAt) : Number.NaN;
      return typeof candidate.tab === "string" && Number.isFinite(timestamp) && now - timestamp <= NINETY_DAYS_MS;
    });
  } catch {
    return [];
  }
}

function recordUsageEvent(tab: TabId, now = new Date()): void {
  try {
    const events = readUsageEvents(now.getTime());
    events.push({ tab, usedAt: now.toISOString() });
    localStorage.setItem(NUTZUNG_V3_KEY, JSON.stringify(events));
  } catch { /* local usage telemetry is optional and never leaves the device */ }
}

export function tabUsageStats(tab: TabId, now = new Date()): TabUsageStats {
  const nowMs = now.getTime();
  const events = readUsageEvents(nowMs).filter((event) => event.tab === tab);
  const within = (days: number) => events.filter((event) => nowMs - Date.parse(event.usedAt) <= days * 86_400_000).length;
  return {
    count7Days: within(7),
    count30Days: within(30),
    count90Days: events.length,
    lastUsedAt: events.at(-1)?.usedAt,
  };
}

export function allTabUsageStats(now = new Date()): Partial<Record<TabId, TabUsageStats>> {
  const tabs = new Set(readUsageEvents(now.getTime()).map((event) => event.tab));
  return Object.fromEntries([...tabs].map((tab) => [tab, tabUsageStats(tab, now)]));
}

function wochenKey(d = new Date()): string {
  // ISO-Woche (Do-basiert), reicht als stabiler Wochen-Schlüssel
  const t = new Date(d);
  t.setHours(12, 0, 0, 0);
  t.setDate(t.getDate() + 3 - ((t.getDay() + 6) % 7));
  const jahresStart = new Date(t.getFullYear(), 0, 4);
  const woche = 1 + Math.round(((t.getTime() - jahresStart.getTime()) / 86_400_000 - 3 + ((jahresStart.getDay() + 6) % 7)) / 7);
  return `${t.getFullYear()}-W${String(woche).padStart(2, "0")}`;
}

export function tabNutzungDieseWoche(): Record<string, number> {
  try {
    const roh = JSON.parse(localStorage.getItem(NUTZUNG_KEY) ?? "null");
    if (roh && roh.woche === wochenKey() && roh.zaehler && typeof roh.zaehler === "object") return roh.zaehler;
  } catch { /* defekt → leer */ }
  return {};
}

function zaehleTabNutzung(tab: TabId): void {
  try {
    const zaehler = tabNutzungDieseWoche();
    zaehler[tab] = (zaehler[tab] ?? 0) + 1;
    localStorage.setItem(NUTZUNG_KEY, JSON.stringify({ woche: wochenKey(), zaehler }));
  } catch { /* voll/privat — optional */ }
}

export function merkeTabBesuch(tab: TabId): void {
  zaehleTabNutzung(tab); // 500er #40
  recordUsageEvent(tab);
  try {
    const besucht = leseBesuchte();
    if (!besucht.has(tab)) {
      besucht.add(tab);
      localStorage.setItem(BESUCHT_KEY, JSON.stringify([...besucht]));
    }
  } catch { /* voll/privat — Feature ist optional */ }
  if (tab === "dashboard") return; // Heim zählt nicht als „Besuch"
  try {
    const liste = leseZuletztTabs().filter((t) => t !== tab);
    liste.unshift(tab);
    localStorage.setItem(KEY, JSON.stringify(liste.slice(0, MAX)));
  } catch { /* voll/privat — Feature ist optional */ }
}

export function leseZuletztTabs(): TabId[] {
  try {
    const roh = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(roh) ? (roh.filter((t) => typeof t === "string") as TabId[]) : [];
  } catch {
    return [];
  }
}
