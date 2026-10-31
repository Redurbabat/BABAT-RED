import type { RedMemory, WissenNotiz, Zeitkapsel } from "./brain";
import type {
  AgentChat,
  AutomationEintrag,
  AutomationRegel,
  ConductorState,
  Entscheidung,
  KiPersoenlichkeit,
  LoopState,
  MediaStudioState,
  OpsState,
  PromptVorlage,
  RedGitConfig,
  RedMaxState,
  RedSkill,
  ToolCallState,
  TrustState,
} from "./ai";
import type {
  Elektriker,
  Fach,
  Flashcard,
  HausaufgabeEintrag,
  LernChallenge,
  LernplanEintrag,
  LexisGraphEdge,
  LexisGraphNode,
  LexisState,
  PruefungEintrag,
  QuizErgebnis,
  SchaltSimState,
  Semester,
  SprachLernstand,
  StundenplanEintrag,
} from "./learning";
import type { AtlasState, CreatorState, Kategorie, LifeScoreTag, MusicState } from "./home";
import type { FinanzenExtra, FinanzenState, InvestState, TradeEintrag } from "./finance";
import type { Gesundheit, GymState, IntimaState } from "./health";
import type { FitnessState } from "../../apps/health/fitness/models/fitness";
import type { PasswortEintrag, Profil, RedStudioConfig, Settings, Theme } from "./system";
import type { TwinObjekt } from "./universe";
import type {
  AutoTracking,
  BaustelleEintrag,
  BoardKarte,
  Buch,
  ContentIdee,
  EinkaufItem,
  Erinnerung,
  Fahrt,
  Gewohnheit,
  GlobalTimer,
  InventarItem,
  KalenderEvent,
  Kontakt,
  Kunde,
  MaterialPosten,
  NotfallKontakt,
  Reise,
  Rezept,
  TagebuchEintrag,
  TodoEintrag,
  UrlaubsTage,
  Ziel,
} from "./projects";
import type { DokumentMeta } from "./documents";


export interface RedOs {
  notizen: WissenNotiz[];
  chats: AgentChat[];
  memory: RedMemory;
  lernplan: LernplanEintrag[];
  quizVerlauf: QuizErgebnis[];
  /* 🔥 Karten-Wiederholungen je Tag (ISO-Datum → Anzahl, Kappe 400 Tage).
   * Additiv (Phase 4) — Quelle für die Lern-Heatmap; Quiz/LEXIS werden
   * beim Lesen dazugerechnet (lernAktivitaetProTag), nie doppelt gespeichert. */
  lernAktivitaet?: Record<string, number>;
  automatikLog: AutomationEintrag[];
  /* ⚙️ Wenn→Dann-Regeln der Automation Engine (Kernel 1c). Additiv. */
  automationRegeln?: AutomationRegel[];
  letzterDailyRun: string; // ISO-Datum
  letzteWeeklyWoche: string; // "2026-W27"
  ollamaUrl: string;
  ollamaModel: string;
  /* Optionales Secret für die RED Local AI Bridge (Header x-red-secret).
   * Leer = direkte Ollama-Verbindung ohne Bridge. */
  ollamaSecret?: string;
  /* KI-Anbieter: lokal (Ollama) ODER ein OpenAI-kompatibler Cloud-Dienst
   * (OpenRouter, DeepSeek, Qwen, GLM, LM Studio …). Schlüssel bleibt NUR lokal. */
  kiProvider?: "ollama" | "openai" | "anthropic";
  openaiUrl?: string; // Basis-URL, z.B. https://openrouter.ai/api/v1
  openaiKey?: string; // API-Schlüssel des Nutzers (nur localStorage/Backup)
  openaiModel?: string; // z.B. deepseek/deepseek-chat
  anthropicUrl?: string; // Standard https://api.anthropic.com
  anthropicKey?: string; // Anthropic-Schlüssel des Nutzers (nur localStorage/Backup, Datenpaket-tabu)
  anthropicModel?: string; // z.B. claude-opus-4-8
  // RED Sidecar-Gateway: vom Nutzer selbst gehostete Dienste (Crawl4AI, Stirling-PDF …).
  // URL/Token nur lokal (Datenpaket-tabu). RED betreibt nichts, dockt nur an.
  sidecars?: Record<string, { url?: string; token?: string; enabled?: boolean }>;
  sidecarLog?: { zeit: string; id: string; ms: number; ok: boolean; note?: string }[];
  /** 🎵 Team Musik — Verbindungsstatus + Tokens (Spotify/YouTube). Additiv/optional,
   * Datenpaket-tabu (liegt unter redOs). API-Keys kommen aus Cloudflare-Build-Variablen. */
  music?: MusicState;
  /* Consent-Matrix fürs RED-CEO-Briefing (Master-Plan R1): finanzen =
   * Monatsbilanz-Aggregat (Standard AN = bisheriges Verhalten, abschaltbar),
   * gesundheit = Wasser/Schlaf/Gewicht-Aggregat (Standard AUS, Opt-in).
   * Gilt auch für die KI-Verdichtung, da sie nur den Briefing-Text erhält. */
  ceoConsent?: { finanzen: boolean; gesundheit: boolean };
  /** 🔐 RED Datenschutz-/Consent-Center (aus RED-Max-PDF „Consent by default",
   * FADP/GDPR Art. 9). Additiv/optional; steuert externen KI-Zugriff je
   * Datenklasse. Intima/Tresor/Tagebuch bleiben IMMER privat (kein Schalter). */
  consent?: { aiExtern?: boolean; health?: boolean; finanzen?: boolean; analytics?: boolean };
  /* 🧩 Dashboard-Widget-Editor (RED OS Control Center S3): Reihenfolge =
   * Array-Reihenfolge; unbekannte IDs werden beim Lesen verworfen,
   * fehlende mit Defaults ergänzt (selbstheilend, additiv). */
  dashboardWidgets?: { id: string; an: boolean; groesse: "halb" | "voll" }[];
  /* 🎨 Agenten-Personalisierung (RED OS Control Center S9): Overrides je
   * Agent-ID — leere Felder = Registry-Standard bleibt. Die Registry
   * (data/agents.ts) bleibt die Quelle für Ziele/Regeln/Arbeitsweise. */
  agentenConfig?: Record<string, { name?: string; farbe?: string; rolle?: string; stil?: string; emoji?: string }>;
  /* 🏆 RED Life Score (RED Universe Stufe 1): ein Tages-Snapshot pro Datum,
   * berechnet NUR aus lokalen App-Daten (LifeScoreService). Additiv/optional —
   * alte Backups bleiben gültig. */
  lifeScore?: LifeScoreTag[];
  /** 📈 RED Invest AI (Finance-Space): Profil, Watchlist, Alarme, Positionen. Additiv/optional. */
  invest?: InvestState;
  /** 🔮 KI-Persönlichkeit: vom Nutzer definierter Charakter, wirkt auf ALLE
   * Agenten-Antworten (fliesst in baueSystemPrompt). Additiv/optional. */
  persoenlichkeit?: KiPersoenlichkeit;
  /** 🔮 Was-wäre-wenn-Simulator: Entscheidungsarchiv. Additiv/optional. */
  entscheidungen?: Entscheidung[];
  /** 🏗 RED Creator Studio: eigene Themes & Widgets. Additiv/optional. */
  creator?: CreatorState;
  /** 🕰 Zeitkapseln: Botschaften ans zukünftige Ich, versiegelt bis Datum. Additiv/optional. */
  zeitkapseln?: Zeitkapsel[];
  /** ⚙️ RED Ops (RED-Max-Report „ops/costs"): Trace + Kostenschätzung je LLM-Aufruf.
   * Nur lokal, Datenpaket-tabu. Additiv/selbstheilend (OpsService.opsState). */
  ops?: OpsState;
  /** 🛡 RED Trust (Report „loop/verify"): Trust-Ledger je autonomer Aktion
   * (watch→queue→auto) + Verifier-Statistik. Additiv/selbstheilend (TrustService). */
  trust?: TrustState;
  /** 🔁 RED Conductor (Report „loop/conductor"): letzte autonome Ticks. Additiv/selbstheilend. */
  conductor?: ConductorState;
  /** 🟥 RED MAX (Autonomous AI Development OS): Planner→Build→Verify→Report-Runs.
   * Rein lokal, gate-getrieben. Additiv/selbstheilend (RedMaxService). Datenpaket-tabu. */
  redmax?: RedMaxState;
  /** 🔄 RED Loop OS (TEAM LOOP): kontrollierte Agenten-Schleifen mit Stopp-
   * Bedingungen, Human Gate und Not-Aus. Additiv/selbstheilend (LoopEngineService).
   * Datenpaket-tabu. */
  loop?: LoopState;
  /** 🔀 RED Git — GitHub-Token/Owner/Repo für echtes Branch→Commit→PR aus dem Browser.
   * Token nur lokal, Datenpaket-tabu (liegt unter redOs). */
  git?: RedGitConfig;
  /** 🧩 RED Skills (Report „anthropics/skills"): eigene wiederverwendbare Vorlagen. Additiv. */
  skills?: { eigene: RedSkill[] };
  /** 🎛 RED Tool-Calling (echtes JSON-Schema-Function-Calling): der Schalter
   * (`aktiv`, Standard AUS) + ein kleiner Ausführungs-Verlauf. Additiv/selbstheilend
   * (ToolCallSettings). Rein lokal, Datenpaket-tabu (liegt unter redOs). */
  toolcall?: ToolCallState;
  /** 🏆 Missionen/Gamification: XP, eingesammelte Missionen, Streak,
   * letzter Sammel-Tag und XP-Verlauf (für Seasons). Additiv/optional. */
  gamification?: {
    xp: number;
    claims: string[];
    streak?: number;
    letzterTag?: string; // ISO-Datum des letzten Einsammelns
    verlauf?: { datum: string; xp: number }[]; // XP pro Tag (für Season/Chart)
  };
  /** 🎮 RED Arena — echtes Canvas-Spiel. Speichert NUR den Fortschritt
   * (Highscore/letzter Score/Anzahl Spiele/beste Welle). Additiv/optional;
   * selbstheilend im ArenaService. */
  arena?: {
    highscore: number;
    letzterScore: number;
    gespielt: number;
    besteWelle: number;
  };
  /** 📖 RED LEXIS — Sprach-Ökosystem (Kurdisch zuerst, sprachagnostisch).
   * Additiv/optional; selbstheilend über lex() im LexisService. */
  lexis?: LexisState;
  /** 🏙 RED REALM — begehbare Ansicht des OS. Speichert NUR Avatar/Skin/
   * besuchte Gebäude; die Welt selbst ist eine Projektion (baueRealm).
   * Additiv/optional; selbstheilend im RealmService. */
  realm?: {
    avatarX: number;
    avatarY: number;
    skin: "city" | "cyberpunk" | "minimal" | "nacht";
    besucht: string[];
  };
  /** 🏋️ RED Gym (Nachtschicht Block 5) — lokales Trainings-Log. Additiv/
   * optional; selbstheilend im GymService. Übungs-KATALOG ist Code (data/),
   * hier liegen nur die eigenen Trainings-Einträge + Rotations-Zustand. */
  gym?: GymState;
  /** 🏋️ RED Fitness (Phase 1) — selbstheilender Teilbaum für Ernährungs-,
   * Meal-Prep-, Vorrats-, Fortschritts- und Trainings-Instanzdaten. Additiv/
   * optional; wird je Zugriff über fitnessState(db) angelegt. Gewicht/Wasser/
   * Schlaf/Kraft bleiben Quelle der Wahrheit in db.gesundheit/db.redOs.gym. */
  fitness?: FitnessState;
  /** 🎛 RED Studio: Nav-Konfiguration (additiv, Verbesserungsplan Teil 2b). */
  studio?: RedStudioConfig;
  /** ❤️ RED Intima — privater 18+-Bildungsbereich (Aufklärung/Beziehungen/
   * Gesundheit). Additiv/optional; selbstheilend im IntimaService. Liegt unter
   * `redOs` → automatisch vom KI-/Datenpaket-Export ausgeschlossen. Reflexionen
   * sind privat wie Tagebuch/Tresor. */
  intima?: IntimaState;
  /** 🎭 RED Persona — aktiver Arbeitsmodus (Rollen-ID). Additiv/optional;
   * setzt beim Wählen Look-Preset + Start-Bereich (PersonaService). */
  persona?: string;
  /** 🎓 RED Tutor — Fortschritt je Lektion: Liste erledigter Block-IDs.
   * Additiv/optional; selbstheilend im TutorService. */
  tutor?: { fortschritt: Record<string, string[]> };
  /** 📸 RED Foto-Vokabeln — Lernfortschritt zum Foto-Wortschatz (Welle L1).
   * Additiv/optional; selbstheilend im FotoVokabelnService. Die Wort-DATEN
   * (Fotos + Übersetzungen) sind statische Assets unter public/lernbilder/
   * — hier liegt NUR der persönliche Fortschritt (localStorage-schonend). */
  fotoVokabeln?: { gelernt: string[]; richtig: number; falsch: number };
  /** ⚙️ RED Automations — Ein/Aus + letzte Ausführung je Regel (Katalog in
   * apps/ai/automationen/data). Additiv/optional; selbstheilend. */
  automationen?: { regeln: Record<string, { aktiv: boolean; letzteAusfuehrung?: string }> };
  /** 🚀 RED Onboarding — Nutzer hat die Erste-Schritte-Hilfe geschlossen.
   * Additiv/optional; blendet den Assistenten dauerhaft aus. */
  onboardingWeg?: boolean;
  /** 💰 RED Budget — Monatsbudget je Ausgaben-Kategorie (Umschlag-Prinzip).
   * Additiv/optional; selbstheilend im BudgetService. */
  budgets?: Record<string, number>;
  /** 💰 RED Budget — Wochenbudget je Ausgaben-Kategorie (ISO-Woche, Umschlag-
   * Prinzip wie budgets, nur kürzerer Zeitraum). Additiv/optional. */
  wochenBudgets?: Record<string, number>;
  /** 🌿 RED Wohl — privates Stimmungs-/Energie-Tagebuch (bleibt privat wie
   * Tagebuch: nie an KI/Export). Additiv/optional; selbstheilend. */
  wohl?: { eintraege: { datum: string; stimmung: number; energie: number; notiz: string }[] };
  /** 🔎 RED Suche — gespeicherte Suchanfragen. Additiv/optional. */
  savedSearches?: string[];
  /** 🔔 RED Erinnerungen — lokale Benachrichtigungen (opt-in). Additiv/optional. */
  pings?: { aktiv: boolean; letzteFuerTag?: string };
  /** 🎨 RED Palette — gewählte Akzentfarben (--wow-accent…). Additiv/optional. */
  palette?: { accent: string; accent2: string; accent3: string };
  /** 🪞 RED Digital Twin — dein Zuhause als anklickbare Szene. Objekte selbst
   * angelegt (Zimmer/PC/Werkzeuge/Bücher/Geräte), je mit freier Info und
   * optionaler Wissens-Verknüpfung. Additiv/optional; selbstheilend im
   * TwinService; privat unter `redOs`. */
  twin?: { objekte: TwinObjekt[] };
  /** 📦 RED Inventar (Blueprint SPC-009) — Haushaltsinventar mit Garantien.
   * Additiv/optional; selbstheilend im InventarService. */
  inventar?: InventarItem[];
  /** 🏁 RED Challenges (Blueprint LEX-007) — 30/60/100-Tage-Challenges,
   * ohne KI, tageweise abhakbar. Additiv/optional; selbstheilend. */
  challenges?: LernChallenge[];
  /** 📚 RED Prompts (Blueprint AI-008) — persönliche Prompt-Bibliothek.
   * Additiv/optional; selbstheilend im PromptService. */
  prompts?: PromptVorlage[];
  /** ✈️ RED Reisen (Blueprint SPC-016) — Reisen mit Checkliste, Budget,
   * Journal. Additiv/optional; selbstheilend im ReisenService. */
  reisen?: Reise[];
  /** 💼 RED Business (Blueprint SPC-013) — CRM light: Kunden, Angebote,
   * Pipeline. Additiv/optional; selbstheilend im BusinessService. */
  kunden?: Kunde[];
  /** 🍽 RED Wochenplan (Blueprint SPC-011) — Mahlzeitenplan: ISO-Datum →
   * Rezept-ID. Additiv/optional; selbstheilend im WochenplanService. */
  mealplan?: Record<string, string>;
  /** 🎥 RED Creator (Blueprint SPC-014) — Content-Ideen + Plan.
   * Additiv/optional; selbstheilend im CreatorService. */
  contentIdeen?: ContentIdee[];
  /** 🗂 RED Board (500er #337, team/apps) — Kanban für private Vorhaben.
   * Additiv/optional; selbstheilend im BoardService. */
  projektBoard?: BoardKarte[];
  /** 📓 RED Trading-Journal (Blueprint SPC-012) — Trades mit Lektion.
   * Additiv/optional; selbstheilend im TradingJournalService. */
  trades?: TradeEintrag[];
  /** 🚗 RED Fahrtenbuch (Blueprint SPC-010) — Fahrten mit Zweck.
   * Additiv/optional; selbstheilend im FahrtenService. */
  fahrten?: Fahrt[];
  /** 🕸 RED Lexis Lern-Graph (Marble-Prinzip, clean-room — siehe
   * docs/architecture/OS_TAXONOMY_LEXIS.md): typisierte Lern-Knoten +
   * Voraussetzungs-DAG. Additiv/optional; selbstheilend im LexisGraphService. */
  lexisGraph?: { nodes: LexisGraphNode[]; edges: LexisGraphEdge[] };
  /** ⚡ RED Schalt-Sim (Team VOLT) — Elektro-Schaltungssimulator: erkundete
   * Schaltungen, eigene Editor-Schaltungen, Fehlersuche-Fortschritt und
   * Spiel-Bestwerte. Additiv/optional; selbstheilend im SchaltSimService. */
  schaltsim?: SchaltSimState;
  /** 🎬 RED Media Studio (Team Comfy) — KI-Medienstudio über eine austauschbare
   * MediaEngine (erste Engine: ComfyUI als Sidecar, offizielle API, kein Code kopiert).
   * Nur Metadaten hier — Bilder liegen als Blob in IndexedDB `redOsStudioMedia`.
   * Additiv/optional; selbstheilend im StudioService. */
  mediaStudio?: MediaStudioState;
}

export interface DB {
  /** Version of the persisted local database. Missing in legacy data means v0. */
  schemaVersion?: number;
  /** Payload-freies, additives Protokoll erfolgreich angewendeter DB-Migrationen. */
  migrationLog?: Array<{
    id: string;
    fromVersion: number;
    toVersion: number;
    status: "ok";
  }>;
  /* 🚚 Master-Audit Nr. 27/28: Speicherort je Bereich. Getrennt von
   * `migrationLog` (Schema-Versionskette) — hier steht, welcher Bereich bereits
   * nach IndexedDB kopiert wurde. Genau ein gültiger Wert: "kopiert".
   * Fehlt der Eintrag, ist `localStorage` massgeblich
   * (`docs/audit/MIGRATIONSVERFAHREN.md`). */
  migrationen?: Record<string, "kopiert">;
  pwHash: string | null;
  pinHash: string | null;
  profil: Profil;
  theme: Theme;
  settings: Settings;
  zitatVerlauf: unknown[];
  kalender: KalenderEvent[];
  kategorien: Kategorie[];
  semester: Semester[];
  faecher: Fach[];
  stundenplan: StundenplanEintrag[];
  hausaufgaben: HausaufgabeEintrag[];
  todos: TodoEintrag[];
  baustellen: { id: string; name: string }[];
  baustelle: BaustelleEintrag[];
  /* 🧱 500er #343 (team/apps): Material-Liste je Baustelle, selbstheilend. */
  baustellenMaterial?: MaterialPosten[];
  notfallKontakte: NotfallKontakt[];
  /* 🆘 500er #287 (team/apps): ICE-Notfallinfo, selbstheilend/optional. */
  notfallInfo?: { blutgruppe?: string; allergien?: string; hinweise?: string };
  passwoerter: PasswortEintrag[];
  tagebuch: TagebuchEintrag[];
  finanzen: FinanzenState;
  gewohnheiten: Gewohnheit[];
  rezepte: Rezept[];
  einkaufsliste: EinkaufItem[];
  flashcards: Flashcard[];
  pruefungen: PruefungEintrag[];
  gesundheit: Gesundheit;
  buecher: Buch[];
  ziele: Ziel[];
  letzteAktionen: unknown[];
  schnellNotiz: string;
  lieblingsZitate: unknown[];
  nutzungsStats: Record<string, unknown>;
  kollegen: unknown[];
  materialien: unknown[];
  urlaubsTage: UrlaubsTage;
  finanzenExtra: FinanzenExtra;
  kontakte: Kontakt[];
  autoTracking: AutoTracking;
  erinnerungen: Erinnerung[];
  globalTimer: GlobalTimer;
  /** Altbestand des früheren Bereichs "Sprachen" — eigene Vokabeln wurden nach LEXIS migriert; Daten bleiben erhalten. */
  sprachen: Record<string, SprachLernstand>;
  elektriker?: Elektriker;
  dokumente?: DokumentMeta[];
  redOs?: RedOs;
  atlas?: AtlasState;
}
