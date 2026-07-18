import type { DataScope } from "../../kernel/tools/ToolRegistry";

/* ============================================================
 * 🎛 RED Tool-Calling — Werkzeug-Schema (echtes JSON-Schema-Function-Calling).
 *
 * DIE LÜCKE, die diese Schicht schließt (docs/ai/RED_AI_PHASE_PLAN.md): „Tool-Use"
 * war bisher nur Prompt-JSON, NICHT an die Provider-`tools`-API angebunden. Hier
 * definieren wir Werkzeuge als echtes JSON-Schema, das an OpenAI/Anthropic/Ollama
 * als nativer `tools`-Parameter geschickt wird (ToolProviderFormat.ts).
 *
 * BODEN (unverhandelbar): keine privaten Scopes (Tresor/Tagebuch/Intima/Keys),
 * jedes schreibende Werkzeug läuft durch das RED-Trust-Verify-Gate und braucht
 * eine Nutzer-Bestätigung (ToolExecutor.ts). Der Katalog ist bewusst klein und
 * additiv — verlässlicher für lokale Modelle als „100 Tools".
 * ============================================================ */

/** Minimales, provider-neutrales JSON-Schema für einen Werkzeug-Parameter. */
export interface JsonSchemaProp {
  type: "string" | "number" | "integer" | "boolean";
  description: string;
  /** Erlaubte Werte (z. B. Kategorie „ein"/„aus"). */
  enum?: string[];
  /** Semantischer Hinweis fürs Modell (z. B. „YYYY-MM-DD"). */
  format?: string;
}

/** Objekt-Schema eines Werkzeugs (Function-Calling-Standard aller drei Provider). */
export interface JsonSchema {
  type: "object";
  properties: Record<string, JsonSchemaProp>;
  required?: string[];
}

/** Eine Werkzeug-Definition — provider-neutral. `name` ist der an das Modell
 * gesendete Funktionsname und MUSS `[a-z0-9_]+` sein (Anthropic/OpenAI verlangen das). */
export interface RedToolDef {
  /** Interne ID (an ToolRegistry angelehnt, z. B. „notiz.anlegen"). */
  id: string;
  /** Provider-Funktionsname (snake_case). */
  name: string;
  beschreibung: string;
  parameters: JsonSchema;
  /** Schreibt das Werkzeug Daten? (schreibende immer durchs Verify-Gate + Bestätigung) */
  schreibt: boolean;
  /** Destruktiv/irreversibel → härteres Gate (Snapshot+ausdrückliche Bestätigung).
   * Der Wave-1-Katalog enthält bewusst KEINE kritischen Werkzeuge (nur additive Anlagen). */
  kritisch?: boolean;
  /** Datenbereiche, die das Werkzeug berührt — nie ein privater Scope. */
  scopes: DataScope[];
}

/** Ein vom Modell zurückgegebener Werkzeug-Aufruf (nach dem Parsen, provider-neutral). */
export interface RedToolCall {
  /** Provider-Aufruf-ID (für tool_result-Rückgabe; leer erlaubt). */
  id: string;
  name: string;
  args: Record<string, unknown>;
}

/* ===== Werkzeug-Katalog (Wave 1: 1 lesend + 5 sichere Anlagen) =====
 * Jedes schreibende Werkzeug legt NUR NEUE Einträge additiv an — nichts wird
 * überschrieben oder gelöscht. Beschreibungen sind fürs Modell (klar + knapp). */

export const WERKZEUG_NOTIZ_SUCHEN: RedToolDef = {
  id: "notiz.suchen",
  name: "notiz_suchen",
  beschreibung: "Durchsucht die persönlichen Brain-Notizen (nur Titel/Inhalt, keine privaten Speicher) per Volltext und liefert Treffer. Nutze es, bevor du etwas anlegst, um Duplikate zu vermeiden.",
  parameters: {
    type: "object",
    properties: {
      suche: { type: "string", description: "Suchbegriff oder Stichworte." },
    },
    required: ["suche"],
  },
  schreibt: false,
  scopes: ["notizen"],
};

export const WERKZEUG_FINANZ_LESEN: RedToolDef = {
  id: "finanz.lesen",
  name: "finanz_lesen",
  beschreibung: "Liefert eine Monats-Zusammenfassung der Finanzen (Einnahmen, Ausgaben, Bilanz, Top-Kategorien) — nur Aggregate, keine Einzelbuchungen. Nutze es, bevor du zu Ausgaben berätst.",
  parameters: {
    type: "object",
    properties: {
      monat: { type: "string", description: "Monat YYYY-MM (Standard: aktueller Monat).", format: "month" },
    },
  },
  schreibt: false,
  scopes: ["finanzen"],
};

export const WERKZEUG_TODO_LESEN: RedToolDef = {
  id: "todo.lesen",
  name: "todo_lesen",
  beschreibung: "Liefert die offenen Aufgaben aus RED Fokus. Nutze es, um den aktuellen Aufgabenstand zu kennen, bevor du neue anlegst.",
  parameters: { type: "object", properties: {} },
  schreibt: false,
  scopes: ["notizen"],
};

export const WERKZEUG_GEWOHNHEIT_LESEN: RedToolDef = {
  id: "gewohnheit.lesen",
  name: "gewohnheit_lesen",
  beschreibung: "Liefert die Gewohnheiten und ob sie heute schon abgehakt sind. Nutze es für den Stand der täglichen Routinen.",
  parameters: { type: "object", properties: {} },
  schreibt: false,
  scopes: ["notizen"],
};

export const WERKZEUG_KALENDER_LESEN: RedToolDef = {
  id: "kalender.lesen",
  name: "kalender_lesen",
  beschreibung: "Liefert die kommenden Kalender-Termine (ab heute). Nutze es, um den Terminplan zu kennen, bevor du einen neuen Termin vorschlägst.",
  parameters: {
    type: "object",
    properties: {
      tage: { type: "integer", description: "Wie viele Tage voraus (Standard 14)." },
    },
  },
  schreibt: false,
  scopes: ["kalender"],
};

export const WERKZEUG_NOTIZ_ANLEGEN: RedToolDef = {
  id: "notiz.anlegen",
  name: "notiz_anlegen",
  beschreibung: "Legt eine neue Brain-Notiz an (Inbox). Nutze es für Ideen, Zusammenfassungen oder Merkzettel, die der Nutzer behalten will.",
  parameters: {
    type: "object",
    properties: {
      titel: { type: "string", description: "Kurzer, aussagekräftiger Titel." },
      inhalt: { type: "string", description: "Der Notiz-Text (Markdown erlaubt)." },
    },
    required: ["titel"],
  },
  schreibt: true,
  scopes: ["notizen"],
};

export const WERKZEUG_TODO_ANLEGEN: RedToolDef = {
  id: "todo.anlegen",
  name: "todo_anlegen",
  beschreibung: "Legt eine neue Aufgabe in RED Fokus an. Nutze es für konkrete, erledigbare To-Dos.",
  parameters: {
    type: "object",
    properties: {
      text: { type: "string", description: "Was zu tun ist (kurz, handlungsorientiert)." },
      prio: { type: "string", description: "Priorität.", enum: ["hoch", "mittel", "niedrig"] },
    },
    required: ["text"],
  },
  schreibt: true,
  scopes: ["notizen"],
};

export const WERKZEUG_ERINNERUNG_ANLEGEN: RedToolDef = {
  id: "erinnerung.anlegen",
  name: "erinnerung_anlegen",
  beschreibung: "Legt eine einmalige Erinnerung mit Datum und Uhrzeit an. Nutze es für zeitgebundene Anstöße.",
  parameters: {
    type: "object",
    properties: {
      text: { type: "string", description: "Woran erinnert werden soll." },
      datum: { type: "string", description: "Datum im Format YYYY-MM-DD.", format: "date" },
      zeit: { type: "string", description: "Uhrzeit HH:MM (Standard 09:00).", format: "time" },
    },
    required: ["text", "datum"],
  },
  schreibt: true,
  scopes: ["kalender"],
};

export const WERKZEUG_TERMIN_ANLEGEN: RedToolDef = {
  id: "kalender.eintrag",
  name: "termin_anlegen",
  beschreibung: "Legt einen Kalender-Termin an (Datum + Start/Ende). Nutze es für Verabredungen, Fristen und Blöcke.",
  parameters: {
    type: "object",
    properties: {
      titel: { type: "string", description: "Titel des Termins." },
      datum: { type: "string", description: "Datum YYYY-MM-DD.", format: "date" },
      startzeit: { type: "string", description: "Startzeit HH:MM (Standard 09:00).", format: "time" },
      endzeit: { type: "string", description: "Endzeit HH:MM (Standard 1h nach Start).", format: "time" },
      ort: { type: "string", description: "Optionaler Ort." },
    },
    required: ["titel", "datum"],
  },
  schreibt: true,
  scopes: ["kalender"],
};

export const WERKZEUG_ZIEL_ANLEGEN: RedToolDef = {
  id: "ziel.anlegen",
  name: "ziel_anlegen",
  beschreibung: "Legt ein neues persönliches Ziel an (mit optionaler Frist und Begründung). Nutze es, wenn der Nutzer sich etwas vornimmt.",
  parameters: {
    type: "object",
    properties: {
      titel: { type: "string", description: "Das Ziel, kurz und klar." },
      kategorie: { type: "string", description: "Kategorie, z. B. Gesundheit, Beruf, Lernen." },
      frist: { type: "string", description: "Ziel-Datum YYYY-MM-DD (optional).", format: "date" },
      warum: { type: "string", description: "Warum dieses Ziel wichtig ist (optional, motiviert)." },
    },
    required: ["titel"],
  },
  schreibt: true,
  scopes: ["notizen"],
};

export const WERKZEUG_BUCHUNG_ERFASSEN: RedToolDef = {
  id: "finanz.buchen",
  name: "buchung_erfassen",
  beschreibung: "Erfasst eine Finanz-Buchung (Einnahme oder Ausgabe) mit Betrag, Kategorie und Notiz. Beträge in CHF, positiv.",
  parameters: {
    type: "object",
    properties: {
      betrag: { type: "number", description: "Betrag in CHF, positiv (> 0)." },
      typ: { type: "string", description: "Einnahme oder Ausgabe.", enum: ["ein", "aus"] },
      kategorie: { type: "string", description: "Kategorie, z. B. Lebensmittel, Miete oder Lohn." },
      datum: { type: "string", description: "Datum YYYY-MM-DD (Standard heute).", format: "date" },
      notiz: { type: "string", description: "Kurze Beschreibung/Händler." },
    },
    required: ["betrag", "typ", "kategorie"],
  },
  schreibt: true,
  scopes: ["finanzen"],
};

/** Der aktive Werkzeug-Katalog (Wave 1). Reihenfolge = Anzeige-Reihenfolge. */
export const WERKZEUGE: RedToolDef[] = [
  WERKZEUG_NOTIZ_SUCHEN,
  WERKZEUG_FINANZ_LESEN,
  WERKZEUG_TODO_LESEN,
  WERKZEUG_KALENDER_LESEN,
  WERKZEUG_GEWOHNHEIT_LESEN,
  WERKZEUG_NOTIZ_ANLEGEN,
  WERKZEUG_TODO_ANLEGEN,
  WERKZEUG_ERINNERUNG_ANLEGEN,
  WERKZEUG_TERMIN_ANLEGEN,
  WERKZEUG_BUCHUNG_ERFASSEN,
  WERKZEUG_ZIEL_ANLEGEN,
];

/** Nur lesende Werkzeuge (dürfen ohne Bestätigung sofort ausgeführt werden). */
export const LESENDE_WERKZEUGE = WERKZEUGE.filter((w) => !w.schreibt);

export const WERKZEUG_BY_NAME: Record<string, RedToolDef> = Object.fromEntries(WERKZEUGE.map((w) => [w.name, w]));

/** Nur schreibende Werkzeuge (brauchen Verify-Gate + Bestätigung). */
export const SCHREIBENDE_WERKZEUGE = WERKZEUGE.filter((w) => w.schreibt);
