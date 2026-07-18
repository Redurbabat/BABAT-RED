/* ============================================================
 * 🛡 IP-Schutzarten — standardisierter Decoder (IEC 60529).
 * Erste Ziffer: Schutz gegen feste Fremdkörper/Berührung.
 * Zweite Ziffer: Schutz gegen Wasser. Reine Nachschlagelogik.
 * ============================================================ */

export const IP_ERSTE: Record<string, string> = {
  "0": "kein Schutz",
  "1": "feste Fremdkörper ≥ 50 mm (Handrücken)",
  "2": "feste Fremdkörper ≥ 12,5 mm (Finger)",
  "3": "feste Fremdkörper ≥ 2,5 mm (Werkzeug)",
  "4": "feste Fremdkörper ≥ 1 mm (Draht)",
  "5": "staubgeschützt",
  "6": "staubdicht",
};

export const IP_ZWEITE: Record<string, string> = {
  "0": "kein Schutz",
  "1": "senkrecht fallendes Tropfwasser",
  "2": "Tropfwasser bis 15° Neigung",
  "3": "Sprühwasser bis 60°",
  "4": "allseitiges Spritzwasser",
  "5": "Strahlwasser",
  "6": "starkes Strahlwasser",
  "7": "zeitweiliges Untertauchen",
  "8": "dauerndes Untertauchen",
  "9": "Hochdruck-/Dampfstrahlreinigung",
};

export interface IpErgebnis {
  erste: string;
  zweite: string;
  fremdkoerper: string;
  wasser: string;
}

/** Dekodiert einen IP-Code („IP44", „ip 44", „44") → Beschreibung, sonst null. */
export function ipDecode(code: string): IpErgebnis | null {
  const m = code.trim().toUpperCase().replace(/\s+/g, "").match(/^(?:IP)?(\d)(\d)$/);
  if (!m) return null;
  const [, e, z] = m;
  if (!(e in IP_ERSTE) || !(z in IP_ZWEITE)) return null;
  return { erste: e, zweite: z, fremdkoerper: IP_ERSTE[e], wasser: IP_ZWEITE[z] };
}

/** Häufige IP-Schutzarten mit typischem Einsatz (für Nachschlagen/Lernen). */
export const IP_BEISPIELE: { code: string; einsatz: string }[] = [
  { code: "IP20", einsatz: "Innenräume, trocken (Standard-Steckdose)" },
  { code: "IP44", einsatz: "Feuchtraum/geschützt aussen (Bad, überdacht)" },
  { code: "IP54", einsatz: "Staub-/spritzwassergeschützt (Werkstatt, Aussen)" },
  { code: "IP65", einsatz: "staubdicht + Strahlwasser (Aussenleuchte)" },
  { code: "IP67", einsatz: "staubdicht + zeitweiliges Untertauchen" },
  { code: "IP68", einsatz: "staubdicht + dauerndes Untertauchen" },
];
