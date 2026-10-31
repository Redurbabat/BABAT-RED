export interface Flashcard {
  id: string;
  fachId: string;
  front: string;
  back: string;
  /** 500er #177: Bild-Emoji als Gedächtnisanker (additiv). */
  emoji?: string;
  /** 500er #193: Tags quer zu Fächern (additiv). */
  tags?: string[];
  /* SM-2 Spaced Repetition (RED OS Lernen) — optional, additiv */
  srsFaellig?: string; // ISO-Datum der nächsten Wiederholung
  srsIntervall?: number; // Tage
  srsEf?: number; // Easiness-Faktor (Start 2.5)
  srsWdh?: number; // erfolgreiche Wiederholungen in Folge
  /* FSRS-4.5-light (RED Recall) — optional, additiv, PARALLEL zu SM-2.
   * Eigener moderner Review-Modus; die SM-2-Felder bleiben unangetastet. */
  fsrsS?: number; // Stabilität (Tage bis Retention auf 90 % fällt)
  fsrsD?: number; // Difficulty 1..10
  fsrsFaellig?: string; // ISO-Datum der nächsten FSRS-Wiederholung
  fsrsWdh?: number; // Anzahl FSRS-Reviews
}

/* ===== RED OS: Lernen ===== */
export interface LernplanEintrag {
  id: string;
  fachId: string;
  thema: string;
  wochentag: number; // 0=So … 6=Sa
  minuten: number;
}

export interface QuizErgebnis {
  id: string;
  fachId: string;
  datum: string;
  richtig: number;
  gesamt: number;
}

/* ===== ⚡ RED Schalt-Sim ===== */
/** Eigene Schaltung aus dem Editor. bauteile/draehte sind strukturell
 * BauteilDef[]/DrahtDef[] der SchaltSimEngine — hier bewusst lose typisiert,
 * damit schema.ts keine App-Module importiert. */
export interface SchaltSimEigene {
  id: string;
  name: string;
  datum: string;
  bauteile: Record<string, unknown>[];
  draehte: Record<string, unknown>[];
}

export interface SchaltSimState {
  eigene: SchaltSimEigene[];
  /** Schaltungs-ID → ISO-Datum der ersten erfolgreichen Erkundung. */
  erkundet: Record<string, string>;
  /** Fehlersuche: IDs gelöster Aufgaben. */
  fehlerGeloest: string[];
  zeichenBest?: number;
  farbenBest?: number;
  runnerBest?: number;
  bossBest?: number;
  /** ⚡ VOLT-Arena Blitz-Modus (60-s-Quiz) — Bestwert, additiv. */
  blitzBest?: number;
}

/* ===== 🕸 RED Lexis Lern-Graph ===== */
export type LexisGraphNodeTyp =
  | "konzept" | "vokabel" | "grammatik" | "lektion"
  | "pruefung" | "thema" | "faehigkeit" | "lernziel";
export type LexisGraphRelation =
  | "prerequisite_of" | "related_to" | "part_of" | "example_of"
  | "tests" | "improves" | "blocks" | "unlocks";

/** Ein Lern-Knoten. Bei `ref` wird der Inhalt NICHT dupliziert, sondern auf
 * bestehende Daten gezeigt (wort→lexis.woerter, grammatik→GRAMM-Id,
 * pruefung→db.pruefungen); mastery wird dann ABGELEITET. */
export interface LexisGraphNode {
  id: string;
  type: LexisGraphNodeTyp;
  title: string;
  description: string;
  language: string;      // z. B. "kurmanci", "de", "" = sprachneutral
  level: string;         // A1–C2 oder ""
  tags: string[];
  mastery: number;       // 0–100 (bei ref abgeleitet, Feld dann ignoriert)
  ref?: { art: "wort" | "grammatik" | "pruefung"; refId: string };
  /** Ziel-Datum für Lernziel-Knoten (ISO, LX-084, additiv). */
  zielDatum?: string;
  /** Mastery-Verlauf: letzte 5 Änderungen (500er #119, additiv). */
  verlauf?: { t: string; m: number }[];
  createdAt: string;
  updatedAt: string;
}

export interface LexisGraphEdge {
  id: string;
  from: string;          // Knoten-Id
  to: string;            // Knoten-Id
  relation: LexisGraphRelation;
  strength: "hard" | "soft";
  explanation: string;   // 1 Zeile: warum diese Verbindung
}

/** 🏁 Eine 30/60/100-Tage-Challenge (Blueprint LEX-007, ohne KI). */
export interface LernChallenge {
  id: string;
  titel: string;
  icon: string;
  tage: number;           // Ziel-Länge (z. B. 30/60/100)
  start: string;          // ISO-Datum des Starts
  checks: string[];       // abgehakte ISO-Tage
  beendet: boolean;
  /** 🤝 500er #364: lokaler Team-Modus — zweiter Mitspieler auf DIESEM Gerät.
   * checks bleibt Spieler A (kompatibel); checksB gehört Spieler B. */
  team?: { nameA: string; nameB: string; checksB: string[] };
}

/* ===== 📖 RED LEXIS (Sprach-Ökosystem) ===== */
export type LexisWortart =
  | "substantiv" | "verb" | "adjektiv" | "adverb"
  | "phrase" | "zahl" | "pronomen" | "partikel";
export type LexisNiveau = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export interface LexisWort {
  id: string;
  /** Wort in der Zielsprache (z. B. Kurmancî, Hawar-Alphabet). */
  wort: string;
  /** Deutsche Übersetzung. */
  uebers: string;
  /** Englische Übersetzung (optional). */
  en?: string;
  art: LexisWortart;
  niveau: LexisNiveau;
  /** Thema/Kategorie (z. B. "Familie", "Zahlen", "Baustelle"). */
  thema: string;
  /** Beispielsatz in der Zielsprache. */
  bsp: string;
  /** Übersetzung des Beispielsatzes. */
  bspUebers: string;
  /** Aussprache-Hinweis als Text (deutsche Vergleichslaute). */
  aussprache?: string;
  /** Dialekt-Varianten (nur wo bekannt/gesichert). */
  dialekt?: { sorani?: string; zazaki?: string };
  /** Herkunft/Etymologie-Notiz (optional). */
  herkunft?: string;
  /** Merk-Emoji (LX-037, additiv — visuelles Gedächtnis, max 2 Zeichen). */
  emoji?: string;
  /** 🗂 Sammlungen (team/lexis-batch2, additiv): freie Tag-Namen wie „Prüfung". */
  sammlungen?: string[];
  /** 500er #99: manuell als Härtefall markiert (Extra-Drill, additiv). */
  drill?: boolean;
  /** 🔬 Sprachlabor (Vision 2.0): kuratierte Relationen — nur wo gesichert. */
  synonyme?: string[];
  antonyme?: string[];
  /** Wort-Zerlegung, z. B. „xwendin = xwend (Stamm) + -in (Infinitiv)“. */
  zerlegung?: string;
  /** Kultur-Notiz am Wort (Vision 2.0: Sprache + Kultur verbunden). */
  kultur?: string;
  favorit: boolean;
  /** Eigene Notiz des Lernenden. */
  notiz: string;
  quelle: "starter" | "eigen";
  /* SM-2 Spaced Repetition — gleiche Felder wie Flashcard (LernenService.sm2) */
  srsFaellig?: string;
  srsIntervall?: number;
  srsEf?: number;
  srsWdh?: number;
  /* FSRS-4.5-light PARALLEL zu SM-2 (LX-061, additiv — Muster Flashcard/Recall;
   * die sm2()-Engine bleibt unangetastet). */
  fsrsS?: number;
  fsrsD?: number;
  fsrsFaellig?: string;
  fsrsWdh?: number;
}

/* ============ LEXIS-AUFTRAG P1: Lernmodell V2 (additiv) ============
 * Kernproblem V1: wortAntwort() bewertet IMMER denselben Wortdatensatz —
 * Erkennen, aktives Abrufen, Hören und Schreiben landen im selben SRS-
 * Zustand. V2 führt einen Lernzustand PRO Fertigkeit+Richtung ein.
 * Die alten srs*-/fsrs*-Felder am Wort bleiben UNANGETASTET (Migration
 * verlustfrei: sie dienen als vorsichtige Ausgangsschätzung, Auftrag §7). */

/** Trainierbare Fertigkeit (Auftrag §7; speaking/usage/reading reserviert für P3). */
export type LexisSkill = "recognition" | "recall" | "listening" | "spelling" | "speaking" | "usage" | "reading";

/** Abfrage-Richtung eines Lernzustands. */
export type LexisRichtungV2 = "ziel-basis" | "basis-ziel" | "nur-ziel";

/** SRS-Zustand pro Wort × Fertigkeit × Richtung. Die Felder spiegeln SM-2
 * (führende Engine, Auftrag §7: nie zwei Systeme über Fälligkeit entscheiden
 * lassen); `legacyMixed` markiert aus dem alten Misch-Zustand gesäte Items. */
export interface LexisLernItem {
  id: string;             // `${wortId}|${skill}|${richtung}`
  wortId: string;
  skill: LexisSkill;
  richtung: LexisRichtungV2;
  srsFaellig?: string;
  srsIntervall?: number;
  srsEf?: number;
  srsWdh?: number;
  /** true = Startzustand aus den alten Misch-srs*-Feldern übernommen;
   * wird nach der ersten echten Antwort auf false gesetzt. */
  legacyMixed?: boolean;
  erstellt: string;       // ISO-Datum
}

/** Gemeinsamer Versuchs-Datensatz aller Übungsformen (Auftrag §6/§23).
 * Bewusst schlank und GEKAPPT (localStorage!) — Verdichtung im Service. */
export interface LexisVersuch {
  id: string;
  ts: string;             // ISO-Datum+Zeit
  wortId: string;
  skill: LexisSkill;
  richtung: LexisRichtungV2;
  korrekt: boolean;
  bewertung?: number;     // SrsBewertung 0-3, wo vorhanden
  quelle: "training" | "foto" | "hoeren" | "diktat" | "quiz" | "check";
}

export interface LexisSprache {
  code: string;
  woerter: LexisWort[];
  streak: number;
  letzterLerntag: string; // ISO-Datum
  xp: number;
  /** Gelernte Buchstaben (Alphabet-Trainer). */
  alphabetGelernt: string[];
  /** 🧠 AI-Memory-Log: zuletzt falsch bewertete Wörter (gekappt auf 40) —
   * fließt in den System-Prompt des RED-Lexis-Assistenten. Additiv/optional. */
  fehler?: { wortId: string; datum: string }[];
  /** 📈 Lern-Aktivität pro Tag (ISO-Datum → Anzahl Bewertungen) für den
   * Lern-Coach; gekappt auf die letzten ~30 Tage. Additiv/optional. */
  lernVerlauf?: Record<string, number>;
  /** P1: Lernzustände pro Fertigkeit+Richtung (LernItemService, selbstheilend).
   * Additiv/optional — V1-Training funktioniert ohne sie unverändert. */
  lernItems?: LexisLernItem[];
  /** P1: gemeinsames Versuchs-Log aller Übungsformen (gekappt auf 500). */
  versuche?: LexisVersuch[];
}

export interface LexisLernConfig {
  /** Nur diese Niveaus lernen (leer = alle; "ohne" = Einträge ohne Niveau). */
  niveaus: string[];
  /** Nur diese Themen (leer = alle). */
  themen: string[];
  /** Nur diese Wortarten (leer = alle). */
  wortarten: string[];
  /** Abfrage-Richtung im Training. */
  richtung: "ku-de" | "de-ku" | "gemischt";
  /** Max. Wiederholungen pro Tag (0 = unbegrenzt). */
  maxWdhProTag: number;
  /** Neue Wörter automatisch aus dem Basis-Lexikon nachziehen. */
  autoNachschub: boolean;
  /** Persönliches Lernziel (Freitext, fließt in KI-Prompts). */
  ziel: string;
  /** Wochenziel: geübte Wörter pro Woche (0/undefined = aus). LX-041, additiv. */
  proWoche?: number;
}

/** 📖 RED Lexis Reader (additiv): Bücher-Metadaten — der Roh-Text/die EPUB-
 * Datei liegt als Blob in IndexedDB (LexisReaderService), NICHT hier
 * (localStorage-schonend, Muster Dokumente). */
export interface LexisBuch {
  id: string;
  titel: string;
  format: "txt" | "epub";
  sprache: string; // LEXIS-Sprachcode, z. B. "kurmanci"
  hinzugefuegt: string; // ISO-Datum
  woerterGesamt: number;
  /** Lese-Position als Zeichen-Offset im extrahierten Text. */
  position: number;
  zuletztGelesen?: string; // ISO-Datum
  abgeschlossen?: boolean;
}

/** 🎓 RED Lexis Prüfungssimulation (additiv): Ergebnis-Verlauf. */
export interface LexisPruefungErgebnis {
  id: string;
  datum: string; // ISO-Datum
  sprache: string;
  niveau: LexisNiveau;
  richtig: number;
  gesamt: number;
  dauerSek: number;
  bestanden: boolean;
}

/** ✍️ RED Lexis Schreiben (additiv): eigene freie Texte je Sprache. */
export interface LexisText {
  id: string;
  titel: string;
  text: string;
  sprache: string;
  erstellt: string; // ISO-Datum
  bearbeitet: string; // ISO-Datum
  /** Letzte KI-Korrektur (Freitext) — nur wenn der Nutzer sie angefordert hat. */
  korrektur?: string;
}

export interface LexisState {
  /** Aktive Sprache (Code aus der LEXIS-Sprachregistry, z. B. "kurmanci"). */
  aktiv: string;
  /** Tagesziel: neue Wörter pro Tag. */
  tagesziel: number;
  sprachen: Record<string, LexisSprache>;
  /** 🎛 Lernmodus-Einstellungen — additiv/optional, selbstheilend. */
  lernConfig?: LexisLernConfig;
  /** 🎯 Szenario-Kampagnen: Kampagnen-ID -> Anzahl abgeschlossener Etappen (additiv). */
  kampagnen?: Record<string, number>;
  /** 📖 Reader: Bücher-Bibliothek (additiv, Blobs separat in IndexedDB). */
  buecher?: LexisBuch[];
  /** 🎓 Prüfungssimulation: Ergebnis-Verlauf (additiv, gekappt auf 50). */
  pruefungen?: LexisPruefungErgebnis[];
  /** ✍️ Schreiben: eigene freie Texte (additiv, gekappt auf 100). */
  texte?: LexisText[];
  /** 500er #74: frei gewählte Emojis je Thema (Thema-Name → Emoji, additiv). */
  themaEmojis?: Record<string, string>;
  /** 🎙 Sprechtrainer (batch2): Aufnahme-Metadaten (Blobs separat in IndexedDB). */
  aufnahmen?: LexisAufnahme[];
  /** 🎯 Mehrfach-Ziele (batch2, Woche/Monat/Jahr, unabhängig vom Tagesziel). */
  ziele?: LexisZiel[];
}

/** 🎙 Sprechtrainer (batch2): Metadaten zu einer eigenen Aussprache-Aufnahme. */
export interface LexisAufnahme {
  id: string;
  bezug: string; // Wort oder Freitext, zu dem die Aufnahme gehört
  erstellt: string; // ISO-Datum
}

/** 🎯 Mehrfach-Ziele (batch2): Fortschritt wird IMMER aus lexisStats neu
 * berechnet (startGelernt ist nur die Basislinie, kein gespeicherter Endwert). */
export interface LexisZiel {
  id: string;
  typ: "woche" | "monat" | "jahr";
  zielWoerter: number;
  startGelernt: number;
  startDatum: string; // ISO-Datum
  zielDatum: string; // ISO-Datum
  sprache: string;
  erreicht?: boolean;
}

export interface Semester {
  id: string;
  name: string;
  klasse: string;
}

export interface NoteEintrag {
  id: string;
  wert: number;
  gewichtung: number;
  titel: string;
  datum: string;
  dispensiert?: boolean;
  typ?: string; // Notion-Select-Eigenschaft: Prüfung/Test/mündlich/Projekt/… (optional, additiv)
}

export interface Fach {
  id: string;
  name: string;
  color: string;
  /** 500er #170: optionales Emoji-Icon fürs Fach (additiv). */
  icon?: string;
  semesterId: string;
  noten: NoteEintrag[];
  summary: string;
  wunschnote: string;
  zeugnisziel: string;
  zeugnisAnzahl: number;
  /** 500er #167: archiviert statt gelöscht (additiv). */
  archiviert?: boolean;
  /** 500er #159: verpasste Lektionen (additiv). */
  absenzen?: { id: string; datum: string; grund?: string }[];
}

export interface StundenplanEintrag {
  id: string;
  tag: number;
  stunde: number;
  name: string;
  raum: string;
  lehrer: string;
  color: string;
}

export interface HausaufgabeEintrag {
  id: string;
  titel: string;
  fachId: string;
  faellig: string;
  done: boolean;
}

export interface PruefungEintrag {
  id: string;
  fachId: string;
  titel: string;
  date: string;
  gew: number;
}

export interface Vokabel {
  id: string;
  wort: string;
  übers: string;
  bsp: string;
  niveau: string;
  kontext: string;
  tries: number;
  richtig: number;
  letzteWdh: number;
}

export interface SprachFehler {
  id: string;
  typ: string;
  inhalt: string;
  datum: string;
}

export interface SprachLernstand {
  niveau: string;
  ziel: string;
  streak: number;
  letzterLerntag: string | null;
  lernzeitMin: number;
  niveauFortschritt: Record<string, number>;
  vokabeln: Vokabel[];
  grammatikErledigt: string[];
  fehler: SprachFehler[];
  stats: {
    wörterGelernt: number;
    übungen: number;
    quizRichtig: number;
    quizTotal: number;
  };
}

export interface ElFehler {
  datum: string;
  thema: string;
  frage: string;
}

export interface ElPruefungResult {
  datum: string;
  typ: string;
  richtig: number;
  total: number;
}

export interface Elektriker {
  lernzeit: number;
  xp: number;
  streak: number;
  letzterTag: string | null;
  fortschritt: Record<string, { datum: string }>;
  fehler: ElFehler[];
  berechnungen: number;
  schaltungen: number;
  pruefungen: ElPruefungResult[];
  favoriten: string[];
  notizen: Record<string, string>;
}
