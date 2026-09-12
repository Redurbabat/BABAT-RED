/* ============================================================
 * ◉ JARVIS — Absichten, die RED sicher versteht
 *
 * Bewusst KEIN Sprachmodell an dieser Stelle. Stufe A des
 * Master-Auftrags will einen erreichbaren Layer, kein zweites
 * Dashboard und keine Aktion an den Kernel-Regeln vorbei.
 *
 * Diese Datei ist deshalb eine ehrliche Absichtstabelle: was RED
 * hier erkennt, zeigt auf ein Werkzeug; alles andere geht in die
 * lokale Suche und — auf ausdrücklichen Klick — an die bestehende
 * KI-Oberfläche.
 *
 * Ausgeführt wird nichts hier. Jede Absicht läuft über
 * `kernel/jarvis/JarvisGateway`: Schema, Berechtigung, Rückfrage
 * und Protokoll liegen dort, an einer Stelle.
 *
 * Reine Funktion, keine Seiteneffekte: so ist sie testbar.
 * ============================================================ */

/**
 * Eine Absicht zeigt auf ein WERKZEUG — sie handelt nicht selbst. Ausgeführt
 * wird ausschliesslich über `JarvisGateway`: Schema, Berechtigung, Rückfrage
 * und Protokoll hängen dort, und nur dort.
 */
export interface JarvisWirkung {
  tool: string;
  eingabe: Record<string, unknown>;
}

export interface JarvisAbsicht {
  id: string;
  /** Was JARVIS zurückmeldet, bevor er handelt. */
  antwort: string;
  wirkung: JarvisWirkung;
  /** Wörter, die diese Absicht auslösen. Alles klein geschrieben. */
  woerter: readonly string[];
}

export const JARVIS_ABSICHTEN: readonly JarvisAbsicht[] = [
  {
    id: "heute",
    antwort: "Dein Tag steht auf der Startseite.",
    wirkung: { tool: "app.oeffnen", eingabe: { tab: "dashboard" } },
    woerter: ["was steht heute an", "heute", "mein tag", "tagesplan", "was habe ich heute"],
  },
  {
    id: "kalender",
    antwort: "Ich öffne deinen Kalender.",
    wirkung: { tool: "app.oeffnen", eingabe: { tab: "kalender" } },
    woerter: ["kalender", "termine", "termin ansehen", "nächster termin"],
  },
  {
    id: "aufgaben",
    antwort: "Hier sind deine offenen Aufgaben.",
    wirkung: { tool: "app.oeffnen", eingabe: { tab: "fokus" } },
    woerter: ["aufgaben", "todo", "to-do", "offene aufgaben", "was ist offen"],
  },
  {
    id: "lernkarten",
    antwort: "Ich öffne deine Lernkarten.",
    wirkung: { tool: "app.oeffnen", eingabe: { tab: "flashcards" } },
    woerter: ["lernkarten", "karten", "flashcards", "vokabeln lernen", "wiederholen"],
  },
  {
    id: "training",
    antwort: "Dein Training liegt im Gym-Bereich.",
    wirkung: { tool: "app.oeffnen", eingabe: { tab: "gym" } },
    woerter: ["training", "gym", "workout", "trainieren", "mein training"],
  },
  {
    id: "notizen",
    antwort: "Ich öffne deine Notizen.",
    wirkung: { tool: "app.oeffnen", eingabe: { tab: "notizen" } },
    woerter: ["notizen", "notiz öffnen", "meine notizen"],
  },
  {
    id: "finanzen",
    antwort: "Ich öffne deine Finanzen.",
    wirkung: { tool: "app.oeffnen", eingabe: { tab: "finanzen" } },
    woerter: ["finanzen", "budget", "ausgaben", "konto", "geld"],
  },
  {
    id: "dokumente",
    antwort: "Ich öffne deine Dokumente.",
    wirkung: { tool: "app.oeffnen", eingabe: { tab: "dokumente" } },
    woerter: ["dokumente", "unterlagen", "pdf", "rechnung", "meine dateien"],
  },
  {
    id: "neue-aufgabe",
    antwort: "Ich öffne die Schnellerfassung für eine Aufgabe.",
    wirkung: { tool: "erfassen.aufgabe", eingabe: {} },
    woerter: ["neue aufgabe", "aufgabe erstellen", "aufgabe anlegen", "merke dir"],
  },
  {
    id: "neue-notiz",
    antwort: "Ich öffne die Schnellerfassung für eine Notiz.",
    wirkung: { tool: "erfassen.notiz", eingabe: {} },
    woerter: ["neue notiz", "notiz erstellen", "notiz anlegen", "notier"],
  },
  {
    id: "neuer-termin",
    antwort: "Ich öffne die Schnellerfassung für einen Termin.",
    wirkung: { tool: "erfassen.termin", eingabe: {} },
    woerter: ["neuer termin", "termin erstellen", "termin anlegen", "eintragen im kalender"],
  },
  {
    id: "einstellungen",
    antwort: "Ich öffne die Einstellungen.",
    wirkung: { tool: "app.oeffnen", eingabe: { tab: "settings" } },
    woerter: ["einstellungen", "settings", "konfiguration"],
  },
];

/** Die Vorschläge, die im leeren Panel stehen. */
export const JARVIS_VORSCHLAEGE: readonly string[] = [
  "Was steht heute an?",
  "Öffne meine Lernkarten",
  "Zeig mir mein Training",
  "Neue Aufgabe",
];

/**
 * Findet die beste Absicht zu einer Eingabe.
 * `null` heisst ehrlich: verstanden habe ich das nicht — dann wird gesucht.
 */
export function absichtFuer(eingabe: string): JarvisAbsicht | null {
  const text = eingabe.trim().toLocaleLowerCase("de-CH");
  if (text.length < 2) return null;
  let beste: { absicht: JarvisAbsicht; punkte: number } | null = null;
  for (const absicht of JARVIS_ABSICHTEN) {
    for (const wort of absicht.woerter) {
      let punkte = 0;
      if (text === wort) punkte = 100;
      else if (text.startsWith(wort)) punkte = 80;
      else if (text.includes(wort)) punkte = 60 + Math.min(wort.length, 20);
      if (punkte > (beste?.punkte ?? 0)) beste = { absicht, punkte };
    }
  }
  return beste ? beste.absicht : null;
}
