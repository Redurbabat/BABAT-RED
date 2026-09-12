import type { z } from "zod";
import type { DataScope } from "../privacy/privacy";
import type { Risiko } from "./risiko";

/* ============================================================
 * ◉ JARVIS — die Werkzeug-Registry (Master-Auftrag §14)
 *
 * JARVIS führt keinen beliebigen Code aus. Er kennt Werkzeuge,
 * und jedes Werkzeug sagt vorher, was es braucht und was es tut:
 *
 *   id · Beschreibung · Eingabe-Schema · Ausgabe-Schema
 *   Risikostufe · welche Daten es anfasst
 *
 * Die Schemata sind kein Beiwerk. Sie sind die Grenze: Was nicht
 * durch das Schema passt, wird nicht ausgeführt. So kann eine
 * Modellantwort keine unerwartete Nutzlast durchreichen.
 *
 * Diese Datei ist bewusst OHNE Ausführung — nur Typen und ein
 * Verzeichnis. Was ausgeführt wird, steht in `tools/`, und WIE
 * ausgeführt wird, entscheidet allein `JarvisGateway`.
 * ============================================================ */

/** Was ein Werkzeug beim Ausführen bekommt. */
export interface JarvisKontext {
  /** Wer hat ausgelöst — der Mensch, eine Automation oder das Modell? */
  ausloeser: "nutzer" | "automation" | "ki";
  /** Für spätere Geräte-Werkzeuge (Stufe C). Lokal = dieses Gerät. */
  zielGeraetId?: string;
  /** Navigation, falls das Werkzeug eine Seite öffnet. */
  oeffne?: (tab: string) => void;
}

export interface JarvisTool<Eingabe = unknown, Ausgabe = unknown> {
  /** Eindeutig und sprechend: "app.oeffnen", "suche.lokal", "aufgabe.anlegen". */
  id: string;
  /** Gruppe für Anzeige und spätere Berechtigungen je Gruppe. */
  gruppe: "apps" | "suche" | "erfassen" | "system" | "geraet" | "dateien" | "medien";
  /** Ein Satz in der Sprache des Nutzers — er steht später in der Rückfrage. */
  beschreibung: string;
  eingabe: z.ZodType<Eingabe>;
  ausgabe: z.ZodType<Ausgabe>;
  risiko: Risiko;
  /** Welche Datenbereiche berührt werden. Leer = keine persönlichen Daten. */
  scopes: readonly DataScope[];
  /**
   * Der Satz, den der Nutzer zur Bestätigung liest. Er MUSS Umfang und Ziel
   * nennen — „42 Dateien auf Gaming-PC löschen?", nicht „Fortfahren?".
   */
  frage?: (eingabe: Eingabe) => string;
  ausfuehren: (eingabe: Eingabe, kontext: JarvisKontext) => Promise<Ausgabe> | Ausgabe;
}

const verzeichnis = new Map<string, JarvisTool>();

/** Nimmt ein Werkzeug auf. Doppelte IDs sind ein Fehler, kein Überschreiben. */
export function registriereTool<E, A>(tool: JarvisTool<E, A>): void {
  if (verzeichnis.has(tool.id)) {
    throw new Error(`JARVIS: Werkzeug "${tool.id}" ist bereits registriert.`);
  }
  verzeichnis.set(tool.id, tool as JarvisTool);
}

export function toolFuer(id: string): JarvisTool | undefined {
  return verzeichnis.get(id);
}

export function alleTools(): readonly JarvisTool[] {
  return [...verzeichnis.values()];
}

/** Nur für Tests: setzt das Verzeichnis zurück. */
export function leereRegistry(): void {
  verzeichnis.clear();
}
