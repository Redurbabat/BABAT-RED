import type { TabId } from "../../../../app/redOsSpaces";
import { DOMAINS } from "../../../../registry/navigationRegistry";

/* ============================================================
 * 🎚 RED Modul-Flags (Blueprint ARCH-007) — Feature-Flags: Module
 * in der Navigation ein-/ausblenden. Geräte-Einstellung im
 * localStorage (wie RED Look), NICHT in der DB. Ausgeblendete
 * Module bleiben über Router/Suche erreichbar — nur die Nav ist
 * schlanker. Kern-Tabs sind nie ausblendbar.
 * ============================================================ */

const KEY = "redOs.moduleFlags";

/** Nie ausblendbar: Übersichts-Tab jeder Domäne + Settings-Kern. */
function geschuetzt(): Set<string> {
  const s = new Set<string>(["settings", "einstellungen", "module"]);
  for (const d of DOMAINS) if (d.module[0]) s.add(d.module[0].tab);
  return s;
}

function lese(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(KEY);
    const obj = raw ? JSON.parse(raw) : {};
    return obj && typeof obj === "object" ? obj : {};
  } catch {
    return {};
  }
}

/** true = Modul in der Nav sichtbar (Standard: alles sichtbar). */
export function modulSichtbar(tab: TabId): boolean {
  return lese()[tab] !== false;
}

export function istGeschuetzt(tab: TabId): boolean {
  return geschuetzt().has(tab);
}

export function setzeModulSichtbar(tab: TabId, sichtbar: boolean) {
  if (geschuetzt().has(tab)) return;
  const obj = lese();
  if (sichtbar) delete obj[tab];
  else obj[tab] = false;
  try { localStorage.setItem(KEY, JSON.stringify(obj)); } catch { /* egal */ }
  window.dispatchEvent(new Event("red-module-flags"));
}

export function alleFlagsZuruecksetzen() {
  try { localStorage.removeItem(KEY); } catch { /* egal */ }
  window.dispatchEvent(new Event("red-module-flags"));
}

export function anzahlAusgeblendet(): number {
  return Object.values(lese()).filter((v) => v === false).length;
}
