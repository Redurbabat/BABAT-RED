/* ============================================================
 * 🌐 RED Zeitzonen — Weltuhr (tools-Domäne).
 * Reine, testbare Zeit-Umrechnung über die native Intl-API
 * (KEINE externe API). `now: Date` ist injizierbar → im Test
 * deterministisch. Städte-Auswahl gerätelokal (localStorage).
 * ============================================================ */

export interface Stadt { id: string; name: string; tz: string; flagge: string; }

const KEY = "redOs.zeitzonen";

/** Kuratierter Städte-Katalog (IANA-Zeitzonen). */
export const STAEDTE: Stadt[] = [
  { id: "zurich", name: "Zürich", tz: "Europe/Zurich", flagge: "🇨🇭" },
  { id: "london", name: "London", tz: "Europe/London", flagge: "🇬🇧" },
  { id: "istanbul", name: "Istanbul", tz: "Europe/Istanbul", flagge: "🇹🇷" },
  { id: "newyork", name: "New York", tz: "America/New_York", flagge: "🇺🇸" },
  { id: "losangeles", name: "Los Angeles", tz: "America/Los_Angeles", flagge: "🇺🇸" },
  { id: "saopaulo", name: "São Paulo", tz: "America/Sao_Paulo", flagge: "🇧🇷" },
  { id: "dubai", name: "Dubai", tz: "Asia/Dubai", flagge: "🇦🇪" },
  { id: "mumbai", name: "Mumbai", tz: "Asia/Kolkata", flagge: "🇮🇳" },
  { id: "tokyo", name: "Tokio", tz: "Asia/Tokyo", flagge: "🇯🇵" },
  { id: "sydney", name: "Sydney", tz: "Australia/Sydney", flagge: "🇦🇺" },
  { id: "erbil", name: "Erbil", tz: "Asia/Baghdad", flagge: "🏳️" },
  { id: "berlin", name: "Berlin", tz: "Europe/Berlin", flagge: "🇩🇪" },
];

export function stadtVonId(id: string): Stadt | undefined {
  return STAEDTE.find((s) => s.id === id);
}

/** Offset einer Zeitzone gegenüber UTC in Minuten (zum Instant `now`). */
export function offsetMinuten(now: Date, tz: string): number {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hour12: false,
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
  });
  const p: Record<string, string> = {};
  for (const part of dtf.formatToParts(now)) p[part.type] = part.value;
  const hour = p.hour === "24" ? 0 : +p.hour;
  const alsUtc = Date.UTC(+p.year, +p.month - 1, +p.day, hour, +p.minute, +p.second);
  return Math.round((alsUtc - now.getTime()) / 60000);
}

export interface StadtZeit { zeit: string; wochentag: string; datum: string; }
/** Formatierte Ortszeit einer Zeitzone. */
export function zeitIn(now: Date, tz: string): StadtZeit {
  const zeit = new Intl.DateTimeFormat("de-CH", { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false }).format(now);
  const wochentag = new Intl.DateTimeFormat("de-CH", { timeZone: tz, weekday: "short" }).format(now);
  const datum = new Intl.DateTimeFormat("de-CH", { timeZone: tz, day: "2-digit", month: "2-digit" }).format(now);
  return { zeit, wochentag, datum };
}

/** Stundendifferenz tz gegenüber Referenz-tz (positiv = voraus). */
export function diffStunden(now: Date, tz: string, referenzTz: string): number {
  return (offsetMinuten(now, tz) - offsetMinuten(now, referenzTz)) / 60;
}

/** Menschliche Differenz-Beschreibung. */
export function diffText(stunden: number): string {
  if (stunden === 0) return "gleiche Zeit";
  const v = stunden > 0 ? "+" : "−";
  const abs = Math.abs(stunden);
  const txt = Number.isInteger(abs) ? `${abs}` : abs.toFixed(1).replace(".", ",");
  return `${v}${txt} h`;
}

/** Grobe Tageszeit-Einordnung (für Icon/Wach-Hinweis) 0–23. */
export function tagesabschnitt(now: Date, tz: string): "nacht" | "morgen" | "tag" | "abend" {
  const h = +new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "2-digit", hour12: false }).format(now).replace("24", "0");
  if (h < 6) return "nacht";
  if (h < 10) return "morgen";
  if (h < 18) return "tag";
  return "abend";
}

// ---- gerätelokaler Store ----
export function lese(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : null;
    if (Array.isArray(arr)) return arr.filter((id) => typeof id === "string" && stadtVonId(id));
  } catch { /* ignore */ }
  return ["zurich", "istanbul", "newyork", "tokyo"];
}
export function speichere(ids: string[]): void {
  try { localStorage.setItem(KEY, JSON.stringify(ids.slice(0, 12))); } catch { /* ignore */ }
}
