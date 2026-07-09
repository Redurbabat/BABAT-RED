export type EnergieLevel = "hoch" | "mittel" | "niedrig";

export interface ZeitFenster {
  from: string;
  to: string;
}

function toMin(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/**
 * Chronobiologische Tageskurve (Stunde 0-23 → Energieniveau):
 * 06-10 hoch    (Morgenhoch, kognitive Bestleistung nach dem Aufwachen)
 * 10-12 mittel  (Übergang, Energie klingt langsam ab)
 * 12-14 niedrig (Mittagstief, postprandiale Müdigkeit)
 * 14-17 mittel  (Erholung nach dem Tief)
 * 17-20 hoch    (zweites, moderates Hoch am frühen Abend)
 * 20-23 niedrig (Abklingen Richtung Schlaf)
 * 23-06 niedrig (Nacht)
 */
export function energieUmUhrzeit(stunde: number): EnergieLevel {
  const h = ((stunde % 24) + 24) % 24;
  if (h >= 6 && h < 10) return "hoch";
  if (h >= 10 && h < 12) return "mittel";
  if (h >= 12 && h < 14) return "niedrig";
  if (h >= 14 && h < 17) return "mittel";
  if (h >= 17 && h < 20) return "hoch";
  return "niedrig";
}

function startStunde(slot: ZeitFenster): number {
  return Math.floor(toMin(slot.from) / 60);
}

function findeErstesMit(
  slots: ZeitFenster[],
  level: EnergieLevel
): ZeitFenster | null {
  return slots.find((s) => energieUmUhrzeit(startStunde(s)) === level) ?? null;
}

export function empfehleZeitfenster(
  schwierigkeit: "hoch" | "niedrig",
  freieSlots: ZeitFenster[]
): ZeitFenster | null {
  if (!freieSlots.length) return null;

  if (schwierigkeit === "hoch") {
    return (
      findeErstesMit(freieSlots, "hoch") ??
      findeErstesMit(freieSlots, "mittel") ??
      freieSlots[0]
    );
  }

  return findeErstesMit(freieSlots, "niedrig") ?? freieSlots[0];
}
