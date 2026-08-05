/* ============================================================
 * ⏱ RED Timer — Zeit-Helfer (tools-Domäne).
 * Reine, testbare Funktionen (Formatierung, Eingabe-Parsing,
 * Pomodoro-Plan). Die laufende Zeit steuert der Component.
 * ============================================================ */

/** Millisekunden → "MM:SS" bzw. "H:MM:SS" (ab 1 Stunde). */
export function formatZeit(ms: number): string {
  const gesamt = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(gesamt / 3600);
  const m = Math.floor((gesamt % 3600) / 60);
  const s = gesamt % 60;
  const zwei = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${zwei(m)}:${zwei(s)}` : `${zwei(m)}:${zwei(s)}`;
}

/** Millisekunden → "MM:SS.CS" (mit Hundertstel, für Stoppuhr). */
export function formatStoppuhr(ms: number): string {
  const cs = Math.floor((Math.max(0, ms) % 1000) / 10);
  return `${formatZeit(ms)}.${String(cs).padStart(2, "0")}`;
}

/** Eingabe „90", „1:30", „25min", „1h30" → Sekunden (0 bei Unsinn). */
export function parseZeit(eingabe: string): number {
  const t = eingabe.trim().toLowerCase();
  if (!t) return 0;
  // Format m:ss oder h:mm:ss
  if (/^\d+(:\d{1,2}){1,2}$/.test(t)) {
    const teile = t.split(":").map(Number);
    return teile.reduce((acc, n) => acc * 60 + n, 0);
  }
  // Format mit Einheiten: 1h30m20s / 25min / 90s
  const h = /(\d+)\s*h/.exec(t)?.[1];
  const m = /(\d+)\s*m(in)?/.exec(t)?.[1];
  const s = /(\d+)\s*s(ek)?/.exec(t)?.[1];
  if (h || m || s) return (+(h ?? 0)) * 3600 + (+(m ?? 0)) * 60 + (+(s ?? 0));
  // Reine Zahl = Minuten
  const n = parseFloat(t);
  return isNaN(n) ? 0 : Math.round(n * 60);
}

export interface PomoPhase { art: "arbeit" | "kurz" | "lang"; label: string; sekunden: number; }
export interface PomoConfig { arbeitMin?: number; kurzMin?: number; langMin?: number; runden?: number; }

/** Pomodoro-Plan: `runden` × (Arbeit + Pause), letzte Pause lang. */
export function pomodoroPlan(cfg: PomoConfig = {}): PomoPhase[] {
  const arbeit = Math.max(1, cfg.arbeitMin ?? 25);
  const kurz = Math.max(1, cfg.kurzMin ?? 5);
  const lang = Math.max(1, cfg.langMin ?? 15);
  const runden = Math.max(1, Math.min(12, cfg.runden ?? 4));
  const plan: PomoPhase[] = [];
  for (let i = 1; i <= runden; i++) {
    plan.push({ art: "arbeit", label: `Fokus ${i}/${runden}`, sekunden: arbeit * 60 });
    const letzte = i === runden;
    plan.push(letzte
      ? { art: "lang", label: "Lange Pause", sekunden: lang * 60 }
      : { art: "kurz", label: "Kurze Pause", sekunden: kurz * 60 });
  }
  return plan;
}

/** Gesamtdauer eines Plans in Sekunden. */
export function planDauer(plan: PomoPhase[]): number {
  return plan.reduce((a, p) => a + p.sekunden, 0);
}
