/* ============================================================
 * ◉ JARVIS — vier Risikostufen (Master-Auftrag §15)
 *
 * Nicht jede Aktion ist gleich schwer zurückzunehmen. Eine Suche
 * ist folgenlos, ein Löschen ist es nicht. Diese Datei ist die
 * einzige Stelle, an der steht, was das für die Bestätigung heisst.
 *
 * Reine Daten und reine Funktionen — damit die Regel prüfbar ist
 * und nicht in jedem Werkzeug neu erfunden wird.
 * ============================================================ */

export type Risiko = "niedrig" | "mittel" | "hoch" | "kritisch";

/** Wann muss der Nutzer zustimmen? */
export type Bestaetigung =
  /** Läuft ohne Rückfrage — nach einmaliger Freigabe der Stufe. */
  | "keine"
  /** Läuft, wenn die Einstellung es erlaubt; sonst Rückfrage. */
  | "nach-einstellung"
  /** Jedes Mal, mit klarer Benennung von Umfang und Ziel. */
  | "immer";

export interface RisikoRegel {
  bestaetigung: Bestaetigung;
  /** Wird IMMER protokolliert? Niedriges Risiko nicht — sonst ertrinkt das Protokoll. */
  protokoll: boolean;
  beschreibung: string;
  beispiele: readonly string[];
}

export const RISIKO_REGELN: Record<Risiko, RisikoRegel> = {
  niedrig: {
    bestaetigung: "keine",
    protokoll: false,
    beschreibung: "Folgenlos und jederzeit wiederholbar. Läuft nach deiner Freigabe von selbst.",
    beispiele: ["Etwas suchen", "Eine Seite öffnen", "Einen Status ablesen"],
  },
  mittel: {
    bestaetigung: "nach-einstellung",
    protokoll: true,
    beschreibung: "Legt etwas an oder ändert Kleines. Du entscheidest in den Einstellungen, ob RED fragt.",
    beispiele: ["Aufgabe anlegen", "Notiz anlegen", "Termin anlegen", "Ordner erstellen"],
  },
  hoch: {
    bestaetigung: "immer",
    protokoll: true,
    beschreibung: "Schwer zurückzunehmen. RED fragt jedes Mal und nennt dabei Umfang und Ziel.",
    beispiele: ["Dateien löschen", "Viele Dateien verschieben", "Nachricht senden", "Software installieren"],
  },
  kritisch: {
    bestaetigung: "immer",
    protokoll: true,
    beschreibung: "Betrifft Geld, Zugang oder grosse Datenmengen. Ohne ausdrückliche Zustimmung passiert nichts.",
    beispiele: ["Zahlung", "Passwort ändern", "Adminrechte", "Grosse Löschaktion", "Sensibler Export"],
  },
};

/** Braucht diese Stufe eine Rückfrage — bei der aktuellen Einstellung? */
export function brauchtBestaetigung(risiko: Risiko, mittleresDarfAutomatisch = false): boolean {
  const regel = RISIKO_REGELN[risiko];
  if (regel.bestaetigung === "immer") return true;
  if (regel.bestaetigung === "keine") return false;
  return !mittleresDarfAutomatisch;
}

/** Die Reihenfolge von harmlos nach schwerwiegend — für Vergleiche und Anzeige. */
export const RISIKO_REIHE: readonly Risiko[] = ["niedrig", "mittel", "hoch", "kritisch"];

/** Ist `a` mindestens so schwerwiegend wie `b`? */
export function mindestens(a: Risiko, b: Risiko): boolean {
  return RISIKO_REIHE.indexOf(a) >= RISIKO_REIHE.indexOf(b);
}
