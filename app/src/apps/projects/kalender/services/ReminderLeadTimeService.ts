import type { KalenderEvent } from "../../../../database/schema";

/**
 * Reine Vorschlags-Engine: erzeugt lesbare Vorlauf-Empfehlungen für ein
 * Kalender-Ereignis. WICHTIG — das plant/versendet NICHTS: es gibt keine
 * OS-Benachrichtigung, keinen Alarm, keinen Timer. Es liefert nur Text-
 * Vorschläge, die der Nutzer manuell im separaten Bereich "Erinnerungen"
 * anlegen kann.
 */
export interface ErinnerungsVorschlag {
  label: string;
  vorlaufMinuten: number;
}

export function schlageErinnerungenVor(
  event: Pick<KalenderEvent, "time" | "catId">
): ErinnerungsVorschlag[] {
  if (event.time && event.time.trim() !== "") {
    return [
      { label: "Frühwarnung: 1 Tag vorher", vorlaufMinuten: 1440 },
      { label: "1 Stunde vorher", vorlaufMinuten: 60 },
      { label: "Letzte Warnung: 10 Minuten vorher", vorlaufMinuten: 10 },
    ];
  }
  return [
    { label: "1 Tag vorher", vorlaufMinuten: 1440 },
    { label: "Am Morgen des Tages", vorlaufMinuten: 480 },
  ];
}
