import type { NeuesEvent } from "./KalenderService";

/** Termin-Vorlagen (Notion-artige Datenbank-Templates): häufige Termine als
 *  wiederverwendbare Bausteine. Rein lokal in localStorage (redOs.calendarVorlagen,
 *  Kappe MAX_VORLAGEN) — kein Schema-Feld, kein Cloud-Sync. */

export interface KalenderVorlage {
  id: string;
  title: string;
  time: string; // "" = ganztägig
  dauerMin: number; // 0 = offen/ganztägig
  catId: string;
  ort: string;
}

const KEY = "redOs.calendarVorlagen";
export const MAX_VORLAGEN = 12;

/** Dauer-Auswahl für den Vorlagen-Editor (Minuten). */
export const VORLAGEN_DAUER: { value: number; label: string }[] = [
  { value: 0, label: "Ganztägig" },
  { value: 30, label: "30 Min" },
  { value: 60, label: "1 Std" },
  { value: 90, label: "1½ Std" },
  { value: 120, label: "2 Std" },
  { value: 180, label: "3 Std" },
  { value: 240, label: "4 Std" },
];

export function neueVorlagenId(): string {
  return `vor_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

export function leseVorlagen(): KalenderVorlage[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry): entry is Record<string, unknown> => !!entry && typeof entry === "object" && typeof (entry as { title?: unknown }).title === "string")
      .map((entry) => ({
        id: typeof entry.id === "string" && entry.id ? entry.id : neueVorlagenId(),
        title: String(entry.title || ""),
        time: typeof entry.time === "string" ? entry.time : "",
        dauerMin: Number.isFinite(entry.dauerMin) ? Number(entry.dauerMin) : 0,
        catId: typeof entry.catId === "string" && entry.catId ? entry.catId : "k1",
        ort: typeof entry.ort === "string" ? entry.ort : "",
      }))
      .slice(0, MAX_VORLAGEN);
  } catch {
    return [];
  }
}

export function speichereVorlagen(list: KalenderVorlage[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX_VORLAGEN)));
  } catch {
    /* local preference only */
  }
}

/** Endzeit = Startzeit + Dauer, hart auf 23:59 begrenzt (kein Tagesüberlauf). */
function addMinutes(time: string, minutes: number): string {
  const [h, m] = time.split(":").map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return "";
  const total = Math.min(23 * 60 + 59, h * 60 + m + minutes);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

/** Baut aus einer Vorlage einen neuen Termin für ein gewähltes Datum
 *  (kompatibel mit dem vorhandenen addEvent-Mutator). */
export function vorlageZuEvent(vorlage: KalenderVorlage, dateIso: string): NeuesEvent {
  const time = vorlage.time || "";
  const endTime = time && vorlage.dauerMin > 0 ? addMinutes(time, vorlage.dauerMin) : "";
  return {
    title: vorlage.title,
    date: dateIso,
    endDate: "",
    time,
    endTime,
    ort: vorlage.ort,
    catId: vorlage.catId || "k1",
    recur: "none",
    recurUntil: "",
    note: "",
  };
}

/** Kurzlabel für die Chip-Meta (z. B. „14:00 · 1 Std"). */
export function vorlageMetaLabel(vorlage: KalenderVorlage): string {
  const dauer = VORLAGEN_DAUER.find((option) => option.value === vorlage.dauerMin);
  const dauerLabel = dauer ? dauer.label : `${vorlage.dauerMin} Min`;
  if (!vorlage.time) return dauerLabel;
  return vorlage.dauerMin > 0 ? `${vorlage.time} · ${dauerLabel}` : vorlage.time;
}
