// Type-only Referenz auf das Fitness-Datenmodell (zur Compile-Zeit gelöscht →
// keine Laufzeit-/Bundle-Kopplung des Kern-Schemas an das Feature-Modul).
import type { FitnessState } from "../apps/health/fitness/models/fitness";

export interface Profil {
  name: string;
  emoji: string;
  email: string;
  rolle?: string;
}

export interface Theme {
  grad1: string;
  grad2: string;
  grad3: string;
  grad4: string;
  accent: string;
  bg: string;
  mode: string;
}

export interface SyncConfig {
  url: string;
  key: string;
  id: string;
  auto: boolean;
}

export interface VaultBox {
  v: number;
  iv: string;
  data: string;
}

export interface VaultMeta {
  v: number;
  salt: string;
  iterations: number;
  check: VaultBox;
}

export interface PasswortEintrag {
  id: string;
  srv: string;
  usr: string;
  secret: VaultBox;
  note: string;
}

export interface Settings {
  feiertage: boolean;
  lohn: number;
  sollProTag: number;
  sollProWoche: number;
  lastBackup: string | null;
  lang: string;
  autoLockMin: number;
  loginMode: string;
  sync: SyncConfig;
  suchverlauf: string[];
  kmRate: number;
  hiddenKats: string[];
  backupHistory: unknown[];
  workspace: string;
  activeTab: string | null;
  passwordVault?: VaultMeta;
  fontSize?: string;
  baselFerien?: boolean;
  cloud?: { auto?: boolean };
  /** ⚙️ Kernel-Freigaben (Vision #1): z. B. "automation.ki". Additiv/optional. */
  freigaben?: Record<string, boolean>;
}

export interface Kategorie {
  id: string;
  name: string;
  color: string;
}

export interface FinanzEintrag {
  id: string;
  betrag: number;
  typ: "ein" | "aus";
  kat: string;
  date: string;
  note: string;
  quelle: string;
  /** Konto-Zuordnung (optional — alte Einträge und Einträge ohne Konto-Wahl
   * bleiben gültig, zählen als "kein Konto zugewiesen"). */
  kontoId?: string;
}

export type FinKontoTyp = "giro" | "spar" | "tagesgeld" | "kreditkarte" | "bar" | "wallet";

export interface FinKonto {
  id: string;
  name: string;
  typ: FinKontoTyp;
  /** Saldo zum Zeitpunkt der Konto-Anlage — spätere Ein-/Ausgänge kommen aus
   * den zugeordneten FinanzEintrag-Buchungen dazu. */
  startsaldo: number;
  waehrung: string;
  archiviert?: boolean;
}

export interface Gewohnheit {
  id: string;
  name: string;
  ico: string;
  checks: string[];
  /* 📅 Aktive Wochentage (500er #352, additiv): getDay()-Werte 0=So…6=Sa.
   * Leer/undefined = täglich. Inaktive Tage brechen die Streak NICHT. */
  tage?: number[];
  /* ⏭ 500er #354: bewusst übersprungene Tage (krank/Reise …) — Streak-fair,
   * zählen weder als Erfolg noch als Riss. */
  skips?: { datum: string; grund: string }[];
}

export interface Milestone {
  txt: string;
  done: boolean;
}

export interface Ziel {
  id: string;
  txt: string;
  kat: string;
  frist: string | null;
  pct: number;
  milestones: Milestone[];
  done: boolean;
  date: string;
  /** 500er #357 — „Warum will ich das?" (Motivation bei Durchhängern, additiv). */
  warum?: string;
  /* 🗄 500er #375: archiviert mit Abschluss-Notiz (Learnings) — statt löschen. */
  archiviert?: boolean;
  abschlussNotiz?: string;
}

export interface Buch {
  id: string;
  titel: string;
  autor: string;
  status: "liste" | "lesen" | "gelesen";
  seiten: number;
  bew: number;
  notiz: string;
  date: string;
}

export interface EinkaufItem {
  id: string;
  name: string;
  menge: string;
  kat: string;
  done: boolean;
}

export interface Kontakt {
  id: string;
  name: string;
  ico: string;
  tel: string;
  email: string;
  geb: string;
  gruppe: string;
  notiz: string;
  /** 500er #338: wann zuletzt gemeldet (ISO-Datum, additiv). */
  zuletztGemeldet?: string;
}

export interface NotfallKontakt {
  id: string;
  name: string;
  tel: string;
  rel: string;
  note: string;
}

export interface TagebuchEintrag {
  id: string;
  date: string;
  mood: string;
  text: string;
  dank: string;
}

export interface Rezept {
  id: string;
  name: string;
  kat: string;
  port: string;
  zeit: string;
  zutaten: string;
  anleitung: string;
}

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

/* ===== RED OS: Wissen (Knowledge Space) ===== */
export type WissenOrdner = "inbox" | "projects" | "areas" | "resources" | "archive";

export interface WissenNotiz {
  id: string;
  titel: string;
  inhalt: string; // Markdown; [[Wikilinks]] und #tags werden daraus gelesen
  ordner: WissenOrdner;
  favorit: boolean;
  vorlage: boolean; // Template
  erstellt: string; // ISO-Datum+Zeit
  geaendert: string;
}

/* ===== RED OS: Agenten & Memory ===== */
export interface AgentNachricht {
  rolle: "user" | "agent";
  text: string;
  zeit: string;
}

export interface AgentChat {
  agentId: string;
  nachrichten: AgentNachricht[];
}

export interface MemoryEreignis {
  id: string;
  text: string;
  zeit: string; // ISO-Datum+Zeit
  quelle: string; // Modul/Automation
}

export interface MemoryWoche {
  woche: string; // z.B. "2026-W27"
  zusammenfassung: string;
}

export interface MemoryFakt {
  id: string;
  text: string;
  zeit: string;
  /** Herkunft/Art (welle38, additiv): "redmax" = von RED-MAX-Runs geschrieben. Ersetzt das
   * brüchige Filtern über text.startsWith("RED MAX") — Alt-Fakten ohne Feld bleiben gültig. */
  art?: "redmax" | "nutzer";
}

export interface RedMemory {
  kurzzeit: MemoryEreignis[]; // rollierend, max ~200
  mittelfristig: MemoryWoche[]; // rollierend, max 26 Wochen
  langzeit: MemoryFakt[]; // dauerhaft, nutzerverwaltet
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

/* ===== RED OS: Automation ===== */
export interface AutomationEintrag {
  id: string;
  zeit: string;
  typ: "daily" | "weekly" | "hinweis" | "aufgabe" | "duplikat" | "veraltet";
  text: string;
}

/* ⚙️ Automation Engine (Kernel-Stufe 1c): Wenn→Dann-Regel des Nutzers. */
export interface AutomationRegel {
  id: string;
  wennEvent: string;
  dannAktion: string;
  aktiv: boolean;
  erstellt: string;
}

/* ⚙️ RED Ops — Trace + Kostenschätzung je LLM-Aufruf (local-first). */
export type BudgetTier = "hobby" | "startup" | "production";
export interface OpsEintrag {
  id: string;
  zeit: string;
  provider: string;
  model: string;
  agent?: string;
  tokensIn: number;
  tokensOut: number;
  kosten: number;
  ms: number;
  ok: boolean;
  geschaetzt?: boolean; // true = Token per chars/4 geschätzt, false = echte Provider-usage
  /** Bei ok:false die Fehler-Art (netzwerk/auth/modell/leer/ratelimit/unbekannt) —
   * macht das Ops-Log diagnostisch: „warum" schlug der Aufruf fehl? Additiv/optional. */
  fehlerArt?: string;
}
export interface OpsState {
  preisIn: number;
  preisOut: number;
  tier: BudgetTier;
  log: OpsEintrag[];
}

/* 🛡 RED Trust — Trust-Ledger je autonomer Aktion (watch→queue→auto). */
export type TrustTier = "watch" | "queue" | "auto";
export interface TrustAktion {
  id: string;         // stabile Aktions-ID (z. B. Automations-/Workflow-Id)
  label: string;
  laeufe: number;
  ok: number;
  tier: TrustTier;
  letzteZeit?: string;
  letzterGrund?: string;
}
export interface TrustEreignis {
  id: string;
  zeit: string;
  aktion: string;     // Aktions-ID
  ok: boolean;
  gruende: string[];
}
export interface TrustState {
  aktionen: Record<string, TrustAktion>;
  ereignisse: TrustEreignis[];
}

/* 🎛 RED Tool-Calling — echtes JSON-Schema-Function-Calling (toolcall/). Der
 * Schalter (`aktiv`, Standard AUS) plus ein kleiner Ausführungs-Verlauf für
 * Transparenz. Rein lokal, Datenpaket-tabu. */
export interface ToolCallVerlaufEintrag {
  id: string;
  zeit: string;
  toolId: string;
  label: string;
  ok: boolean;
  grund: string;
}
export interface ToolCallState {
  aktiv?: boolean;
  verlauf?: ToolCallVerlaufEintrag[];
}

/* 🧩 RED Skills — wiederverwendbare Vorlagen (Report „anthropics/skills"). */
export type SkillTyp = "notiz" | "prompt";
export interface RedSkill {
  id: string;
  name: string;
  icon: string;
  kategorie: string;
  beschreibung: string;
  typ: SkillTyp;
  vorlage: string;
  eigen?: boolean;
}

/* 🔁 RED Conductor — der lokale autonome Tick (Report „loop/conductor"). */
export interface ConductorAufgabe { name: string; ok: boolean; detail: string }
export interface ConductorTick { zeit: string; aufgaben: ConductorAufgabe[] }
export interface ConductorState {
  letzterTag?: string;
  ticks: ConductorTick[];
  /** Workflow-Id → aktiv (fehlt = an). autoStart = beim App-Boot 1×/Tag ticken. */
  config?: Record<string, boolean>;
  autoStart?: boolean;
}

/* 🟥 RED MAX — Autonomous AI Development OS (Orchestrator über die bestehenden
 * Systeme: Planner→Research→Build→Verify→Report mit Freigabe-Gates). Rein lokal,
 * schritt-/gate-getrieben (kein Wall-Clock-Daemon). Additiv/selbstheilend. */
export type RedMaxPhase = "verstehen" | "research" | "plan" | "bauen" | "verify" | "bericht";
export type RedMaxStatus = "laufend" | "warte_freigabe" | "fertig" | "verworfen" | "fehler";
export interface RedMaxPlanSchritt { titel: string; werkzeug: string; pfad?: string; begruendung?: string }
export interface RedMaxPlan {
  ziel: string;
  module: string[];
  vorhanden: string;
  fehlt: string;
  risiken: string[];
  schritte: RedMaxPlanSchritt[];
}
export interface RedMaxSchritt {
  titel: string;
  werkzeug?: string;
  pfad?: string;
  status: "offen" | "ok" | "fehler" | "uebersprungen";
  detail?: string;
  versionId?: string; // Backup-Snapshot für Rollback (Teil 3)
  dauerMs?: number; // ⏱ 500er #401: Dauer des Schritts (Transparenz)
  /** true = dieser Schritt hat die Datei NEU angelegt (existierte vorher nicht).
   * Rollback nutzt es, um NUR wirklich neue Dateien zu löschen — bearbeitete
   * (mit versionId) werden restauriert, nie gelöscht. Additiv. */
  erstellt?: boolean;
}
export interface RedMaxQuelle { quelle: string; text: string }
/** 🧠 RED CEO — Urteil eines Rats-Agenten zum Plan (Multi-Agent-Supervisor, Teil 11).
 * Rein beratend: die Genehmigung bleibt beim Nutzer; bei „rot" hält Auto-Weiter an. */
export interface RedMaxRatUrteil {
  agent: string; // Agent-id (cto/vault/research)
  label: string; // Anzeigename (ATLAS/VAULT/ORION)
  icon: string;
  ampel: "gruen" | "gelb" | "rot";
  urteil: string; // Kurz-Einschätzung des Agenten
  revidiert?: boolean; // welle38: 2. Beratungsrunde — Rat sah einen 🔴-Einwand und nahm erneut Stellung
}
export interface RedMaxRun {
  id: string;
  ziel: string;
  status: RedMaxStatus;
  phase: RedMaxPhase;
  plan?: RedMaxPlan;
  research?: RedMaxQuelle[];
  rat?: RedMaxRatUrteil[]; // 🧠 RED CEO — Rats-Urteile zum Plan (Teil 11)
  schritte: RedMaxSchritt[];
  bericht?: string;
  prUrl?: string; // GitHub-PR-Link (RED Git, Teil 9)
  log: { zeit: string; text: string }[];
  zeit: string;
}
/** 🔀 RED Git — Konfiguration für echtes Branch→Commit→PR über die GitHub-API
 * (Token nur lokal, Datenpaket-tabu wie anthropicKey). */
export interface RedGitConfig { token?: string; owner?: string; repo?: string; base?: string; letzterPr?: { url: string; zeit: string } }
export interface RedMaxVorlage { id: string; name: string; icon: string; ziel: string; eigen?: boolean }
export type RedMaxAufgabeStatus = "heute" | "morgen" | "blockiert" | "review" | "fertig";
export interface RedMaxAufgabe { id: string; ziel: string; status: RedMaxAufgabeStatus; zeit: string }
export interface RedMaxState {
  runs: RedMaxRun[];
  autoWeiter?: boolean;
  vorlagen?: RedMaxVorlage[];
  queue?: RedMaxAufgabe[];
}

/* 🔄 RED Loop OS — Orchestrierungs-Zentrale (TEAM LOOP): kontrollierte
 * Agenten-Schleifen (Plan→Handeln→Validieren→Human Gate) mit HARTEN
 * Stopp-Bedingungen (Iterationen/Zeit/Kosten/Fehlerfolge) und Not-Aus.
 * Orchestriert NUR Bestehendes (Trust/Ops/Agenten/Memory), doppelt nichts.
 * Rein lokal unter redOs (Datenpaket-tabu). Additiv/selbstheilend (loopState). */
export type LoopAufgabeStatus = "offen" | "laufend" | "warte_gate" | "fertig" | "gestoppt" | "fehler";
export type LoopPhase = "plan" | "handeln" | "validieren" | "gate" | "stopp";
export type LoopModellWahl = "auto" | "lokal" | "cloud";
export interface LoopTraceEintrag {
  id: string;
  zeit: string;
  aufgabeId: string;
  zyklus: number; // Iterations-Nr. innerhalb der Aufgabe
  phase: LoopPhase;
  agent?: string; // Agent-Id (Registry)
  model?: string; // z. B. "ollama/llama3.2" oder "☁️ openai/…"
  text: string; // was + warum + Ergebnis (Kurzform)
  ok?: boolean;
}
export interface LoopGateAnfrage {
  id: string;
  aufgabeId: string;
  zeit: string;
  /** Gate-Art trägt die Steuerung (Review-Fix W7): "schritt" = kritischer
   * Plan-Schritt VOR der Ausführung, "ergebnis" = Übernahme am Lauf-Ende.
   * Optional nur für Altbestand — neuer Code setzt sie immer. */
  typ?: "schritt" | "ergebnis";
  grund: string; // warum das Gate greift (kritisch / Tier watch/queue) — NUR Anzeige
  vorschlag: string; // was der Loop tun/übernehmen möchte
  status: "offen" | "ja" | "nein";
  /** 🧠 RED-CEO-Rat zum Vorschlag (ATLAS/VAULT/ORION) — rein beratend,
   * die Entscheidung bleibt beim Nutzer. */
  rat?: RedMaxRatUrteil[];
}
export interface LoopAufgabe {
  id: string;
  ziel: string;
  typ: string; // Aufgabentyp = Trust-Aktions-Id ("loop:<typ>")
  agent: string; // Agent-Id aus der bestehenden Registry
  modellWahl?: LoopModellWahl; // manuelle Router-Übersteuerung
  status: LoopAufgabeStatus;
  zyklen: number; // gelaufene Iterationen
  fehlerFolge: number; // Fehler in Folge (Stopp bei 3)
  plan?: string[]; // Schritt-Titel aus der Plan-Phase
  schrittIndex?: number; // nächster offener Schritt
  gateOkIndex?: number; // dieser Schritt wurde am Human Gate freigegeben
  ergebnis?: string; // Endergebnis (Text-Vorschlag)
  aktionenUebernommen?: boolean; // Aktions-Zeilen wurden bereits als Aufgaben übernommen
  erinnerungenUebernommen?: boolean; // @Datum-Zeilen wurden bereits als Erinnerungen übernommen
  termineUebernommen?: boolean; // @Datum-Zeilen wurden bereits als Kalender-Termine übernommen
  kosten: number; // geschätzte Kosten dieses Laufs (USD)
  gestartet?: string; // ISO-Zeit (für das Laufzeit-Limit)
  beendet?: string;
  stoppGrund?: string; // warum der Loop endete (Transparenz)
  zeit: string; // angelegt
}
export interface LoopRegeln {
  maxZyklen: number; // Default 10
  maxMinuten: number; // Default 15
  maxKostenUsd: number; // Kosten-Budget pro Lauf (Default 0.5)
  maxFehlerFolge: number; // Default 3
}
/** 🔁 Wiederkehrende Loop-Aufgabe: der Conductor-Tick legt sie fällig als
 * „offen" in die Queue — gestartet (= KI/Kosten) wird NUR sichtbar im Loop OS. */
export interface LoopWiederkehrend {
  id: string;
  ziel: string;
  agent: string;
  tage: number; // Rhythmus in Tagen (min. 1)
  letzter?: string; // ISO-Datum der letzten Anlage
}
export interface LoopState {
  aufgaben: LoopAufgabe[];
  trace: LoopTraceEintrag[]; // Cap 200
  gate: LoopGateAnfrage[]; // Human-Gate-Postfach (Cap 50)
  regeln?: Partial<LoopRegeln>;
  wiederkehrend?: LoopWiederkehrend[]; // Cap 12
  notAus?: boolean; // roter Not-Aus: hält ALLE Loops sofort an
}

/** 🏋️ RED Gym: EIN geloggter Trainingssatz-Block (Übung × Gewicht × Wdh × Sätze). */
export interface GymLog {
  id: string;
  datum: string;      // ISO-Tag (lokal)
  uebungId: string;   // Referenz auf den Code-Katalog (data/uebungen.ts)
  gewicht: number;    // kg (0 = Körpergewicht)
  wdh: number;
  /** ⚠️ Das Live-Training loggt JEDEN Satz einzeln (saetze = 1); nur der
   * manuelle Verlauf-Tab schreibt Blöcke > 1. Auswertungen multiplizieren
   * gewicht × wdh × saetze — nie zusätzlich mit einer Satz-Annahme. */
  saetze: number;
  /** Geführte Einheit (G1, additiv): gruppiert Sätze einer Session. Alt-Logs haben das Feld nicht. */
  sessionId?: string;
  /** Plan, aus dem die Einheit gestartet wurde (Referenz auf data/trainingsplaene.ts). */
  planId?: string;
}

/** 🏋️ RED Gym — Zustand unter redOs.gym (additiv, selbstheilend im GymService). */
export interface GymState {
  logs: GymLog[];
  /** 🔁 Datumsfreie Trainings-Rotation (G4): Position rückt NUR beim Abschluss
   * einer Einheit vor — nie durch Zeitablauf. Pause ⇒ dieselbe Einheit wartet. */
  rotation?: { reihenfolge: string[]; position: number };
  /** Trainings-Einheiten-Ziel pro Woche (Default 5). */
  wochenZiel?: number;
}

/* ============================================================
 * 🎵 Team Musik — Spotify/YouTube-Anbindung über die offiziellen APIs.
 * Tokens liegen unter `redOs` → automatisch Datenpaket-tabu (kein Export).
 * API-Keys/Client-IDs kommen aus Cloudflare-Build-Variablen, NIE in die DB.
 * ============================================================ */
export type MusicProviderId = "spotify" | "youtube";
export interface MusicConn {
  verbunden: boolean;
  token?: string; // Access-Token (nur lokal, Datenpaket-tabu)
  refresh?: string; // Refresh-Token (Spotify)
  ablauf?: number; // Ablauf des Access-Tokens (ms seit Epoch)
  nutzer?: string; // Anzeigename des verbundenen Kontos
}
export interface MusicState {
  aktiv?: MusicProviderId; // aktuell gewählte Quelle
  spotify?: MusicConn;
  youtube?: MusicConn;
  lautstaerke?: number; // 0..100
  /* 🎵 Welle 1 (100er-Liste, additiv): lokale Klangwelten + Lern-Bezug. */
  klang?: string; // zuletzt gewählte Klangwelt (SoundEngine)
  autoPauseKarten?: boolean; // #42: Musik pausiert bei Karteikarten-Frage (Standard AN)
  fokusMinuten?: Record<string, number>; // #51: ISO-Datum → Minuten mit Lern-Klang (Kappe ~180 Tage)
  /* 🎵 Welle 2 (additiv): */
  nachtLeiser?: boolean; // #88: abends (21–7 Uhr) leiser starten — Opt-in, Standard AUS
  /* 🎵 Welle 3 (additiv): */
  klangNutzung?: Record<string, number>; // #83: Klang-Id → Anzahl Starts (Höranalyse)
  klangVerlauf?: { klang: string; zeit: string }[]; // #15: „Gerade eben gespielt" (Kappe 10)
  /* 🎵 MEGA-500 (team/musik, additiv): */
  hoerVerlauf?: { titel: string; quelle: "lokal" | "youtube"; zeit: string }[]; // K1 #15: letzte Titel (Kappe 20)
  /** Block D — Telegram-Bot: Token/Chat NUR lokal (redOs = Datenpaket-tabu, nie ins Repo). */
  telegram?: { token?: string; chatId?: string; whitelist?: string; aktiv?: boolean };
  /** Block E — Vogel-/Klang-Funde („Lebensliste", Kappe 100). Rein lokal erhoben. */
  vogelFunde?: { zeit: string; typ: string; tipp?: string; konfidenz: number; notiz?: string }[];
  /** K7 #151–#175 — Playlists über beide Quellen (lokal-Refs + YouTube-IDs). */
  playlists?: MusikPlaylistEintrag[];
  /** K13 #319 — Hörziel in Minuten/Tag (0/undefined = kein Ziel). */
  hoerZiel?: number;
  /** K11 #266 — Daumen je lokalem Titel (Ref → 1 = 👍, -1 = 👎). */
  daumen?: Record<string, 1 | -1>;
  /** K15 #361 — Nachtruhe: ab 23 Uhr startet der Klang mit Sleep-Timer (Opt-in). */
  nachtRuhe?: boolean;
}

export interface MusikPlaylistEintrag {
  id: string;
  name: string;
  favorit?: boolean;
  items: { typ: "lokal" | "youtube"; ref: string; titel: string }[];
}

/** 🗂 500er #337 (team/apps): Kanban-Karte für das RED Projekte-Board. */
export interface BoardKarte {
  id: string;
  titel: string;
  spalte: "idee" | "laufend" | "wartet" | "fertig";
  notiz?: string;
}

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

/* ===== 🎬 RED Media Studio (Team Comfy) ===== */
export type StudioJobStatus = "wartet" | "laeuft" | "fertig" | "fehler" | "abgebrochen";

/** Ein Generierungs-Job. `id` = prompt_id der Engine; Bilder referenzieren
 * Schlüssel in der IndexedDB `redOsStudioMedia` (nie localStorage — zu groß). */
export interface StudioJob {
  id: string;
  zeit: string;              // ISO-Start
  status: StudioJobStatus;
  engine: string;            // z. B. "comfyui"
  workflow: string;          // Template-Id (txt2img/img2img/upscale/inpaint/eigene:<id>)
  preset?: string;           // Stil-Preset-Id (Portrait/Anime/…)
  prompt: string;
  negativ?: string;
  seed: number;
  steps: number;
  cfg: number;
  breite: number;
  hoehe: number;
  modell?: string;           // Checkpoint-Name der Engine
  lora?: string;
  loraStaerke?: number;
  sampler?: string;
  scheduler?: string;
  denoise?: number;          // img2img/inpaint
  fortschritt?: number;      // 0–100 (WS/Poll, best effort)
  bilder?: string[];         // Keys in redOsStudioMedia
  fehler?: string;
  dauerMs?: number;
}

/** Gespeicherter Prompt in der Prompt-Bibliothek. */
export interface StudioPrompt {
  id: string;
  name: string;
  prompt: string;
  negativ?: string;
  tags?: string[];
  favorit?: boolean;
}

/** Vom Nutzer importierter eigener ComfyUI-Workflow (API-Format-JSON).
 * Klein halten (Cap im Service) — localStorage! */
export interface StudioEigenerWorkflow {
  id: string;
  name: string;
  json: string;
}

export interface MediaStudioState {
  jobs: StudioJob[];                       // rollierend, Cap im Service
  prompts: StudioPrompt[];
  eigeneWorkflows?: StudioEigenerWorkflow[];
  /** ⭐ Favorisierte Einzelbilder (IndexedDB-Key + Metadaten). Bleiben von der
   * Job-Cap-Eviction VERSCHONT — der Blob wird nicht gelöscht, auch wenn der
   * ursprüngliche Job aus dem Verlauf fällt. */
  favoriten?: StudioFavorit[];
  defaults?: {
    modell?: string;
    steps?: number;
    cfg?: number;
    breite?: number;
    hoehe?: number;
    sampler?: string;
    scheduler?: string;
    negativ?: string;
  };
}

export interface StudioFavorit {
  key: string;            // Schlüssel in redOsStudioMedia
  prompt: string;
  seed: number;
  zeit: string;           // ISO
  job: string;            // Job-Id (Herkunft)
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

/** 🚗 Eine Fahrt im Fahrtenbuch (Blueprint SPC-010, ohne KI). */
export interface Fahrt {
  id: string;
  datum: string;   // ISO
  km: number;      // gefahrene km
  zweck: string;   // z. B. Baustelle Basel
  privat: boolean; // privat vs. geschäftlich
}

/** 📓 Ein Trade im Journal (Blueprint SPC-012, manuell, ohne Live-Kurse). */
export interface TradeEintrag {
  id: string;
  symbol: string;
  richtung: "long" | "short";
  einstieg: number;
  ausstieg: number | null;  // null = noch offen
  menge: number;
  datum: string;            // ISO Einstieg
  datumAusstieg: string;    // ISO oder ""
  grund: string;            // Warum eingestiegen?
  lektion: string;          // Was gelernt?
}

/** 🎥 Eine Content-Idee/geplanter Beitrag (Blueprint SPC-014, ohne KI). */
export interface ContentIdee {
  id: string;
  titel: string;
  plattform: string;   // YouTube/TikTok/Instagram/Blog …
  status: "idee" | "geplant" | "produziert" | "veroeffentlicht";
  datum: string;       // geplantes ISO-Datum oder ""
  notiz: string;
}

/** 💼 Ein Kunde/Lead im CRM (Blueprint SPC-013, ohne KI). */
export interface Kunde {
  id: string;
  name: string;
  firma: string;
  email: string;
  tel: string;
  status: "lead" | "aktiv" | "inaktiv";
  notiz: string;
  angebote: { id: string; titel: string; betrag: number; status: "offen" | "angenommen" | "abgelehnt" }[];
}

/** ✈️ Eine Reise (Blueprint SPC-016, ohne KI). */
export interface Reise {
  id: string;
  titel: string;
  ziel: string;          // Ort/Land
  von: string;           // ISO-Datum oder ""
  bis: string;           // ISO-Datum oder ""
  budget: number;        // CHF, 0 = kein Budget
  ausgaben: { id: string; label: string; betrag: number }[];
  checkliste: { txt: string; done: boolean }[];
  journal: { datum: string; text: string }[];
}

/** 📚 Eine gespeicherte Prompt-Vorlage (Blueprint AI-008). */
export interface PromptVorlage {
  id: string;
  titel: string;
  text: string;
  tags: string[];
  favorit: boolean;
  /** 500er #379: wie oft kopiert/genutzt (additiv, fehlt bei Altbestand). */
  nutzungen?: number;
}

/** 📦 Ein Gegenstand im Haushaltsinventar (Blueprint SPC-009). */
export interface InventarItem {
  id: string;
  name: string;
  kategorie: string;      // z. B. Elektronik, Werkzeug, Möbel
  ort: string;            // Lagerort/Raum
  wert: number;           // CHF
  gekauft: string;        // ISO-Datum oder ""
  garantieBis: string;    // ISO-Datum oder ""
  seriennummer: string;
  notiz: string;
  /** 500er #326: Foto als reiner Link (kein Upload — Datenschutz/Speicher). */
  fotoUrl?: string;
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

/** 🪞 Ein Objekt der Digital-Twin-Szene (selbst angelegt, privat). */
export interface TwinObjekt {
  id: string;
  label: string;
  icon: string;
  kategorie: string; // z. B. Raum, Gerät, Werkzeug, Buch
  x: number;
  y: number;
  z: number;
  info?: string; // freie Wartungs-/Info-Notiz
  verknuepft?: boolean; // mit Wissen verknüpft (Sprung nach knowledge)
}

/* ===== ❤️ RED Intima (18+ Bildung — privat) ===== */
export interface IntimaReflexion {
  id: string;
  datum: string;   // ISO
  frage: string;   // Reflexionsfrage/Kontext
  text: string;    // private Antwort des Nutzers
}
export interface IntimaState {
  /** Einmalige Volljährigkeits-Bestätigung (18+). */
  bestaetigt?: boolean;
  /** Gelesene Artikel je Artikel-ID. */
  gelesen?: string[];
  /** Abgeleitete/gesammelte XP im Bereich. */
  xp?: number;
  /** Beste Quiz-Ergebnisse je Thema (Prozent). */
  quiz?: Record<string, number>;
  /** Private Reflexionen (Beziehungskompass) — bleiben lokal, KI-tabu. */
  reflexionen?: IntimaReflexion[];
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

/** 🎛 Lernmodus-Konfiguration: der Nutzer steuert vollständig, WAS und
 * WIE VIEL gelernt wird. Leere Arrays = keine Einschränkung. */
/* 🎛 RED Studio (Verbesserungsplan Teil 2b): Nutzer-Konfiguration der
 * Navigation — Sichtbarkeit, Reihenfolge und eigene Namen für Bereiche und
 * deren Tabs. Alles optional/additiv; fehlende Werte = Standard. */
export interface RedStudioConfig {
  reihenfolge?: string[];
  spaces?: Record<string, { sichtbar?: boolean; label?: string }>;
  tabs?: Record<string, { sichtbar?: boolean; label?: string }>;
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

/* ===== 🏗 RED Creator Studio ===== */
export interface CustomTheme {
  id: string;
  name: string;
  accent: string;  // --wow-accent
  accent2: string; // --wow-accent-2
  accent3: string; // --wow-accent-3
}
export interface CustomWidget {
  id: string;
  label: string;
  ico: string;
  accent: string;
  quelle: string; // Datenquelle-Id (CreatorService.QUELLEN)
}
export interface CreatorState {
  themes: CustomTheme[];
  widgets: CustomWidget[];
  aktivesTheme?: string; // id des angewandten Themes
}

/* ===== 🕰 Zeitkapsel ===== */
export interface Zeitkapsel {
  id: string;
  erstellt: string;   // ISO-Datum der Erstellung
  oeffnetAm: string;  // ISO-Datum "YYYY-MM-DD", ab wann lesbar
  titel: string;
  text: string;
  geoeffnet: boolean; // ob der Nutzer sie nach Reife geöffnet hat
}

/* ===== 🔮 Was-wäre-wenn-Simulator ===== */
export interface EntsOption {
  id: string;
  text: string;
  pro: string[];
  contra: string[];
  gewicht: number; // 1–5 = Zuversicht des Nutzers
  szenarien?: { optimistisch: string; neutral: string; pessimistisch: string };
  chancen?: string[];
  risiken?: string[];
  kiScore?: number; // 0–100 aus der KI-Analyse
}

export interface Entscheidung {
  id: string;
  datum: string; // ISO
  frage: string;
  optionen: EntsOption[];
  gewaehlt?: string; // id der gewählten Option
  empfehlung?: string; // KI-Gesamtempfehlung (ordnet ein, entscheidet nicht)
  notiz?: string;
}

/* ===== 🔮 KI-Persönlichkeit ===== */
export interface KiPersoenlichkeit {
  aktiv: boolean;
  anrede: string;       // wie RED den Nutzer anspricht, z. B. "Redur", "Chef", "du"
  begruessung: string;  // eigene Begrüssung / Grundhaltung
  denkweise: string;    // z. B. "pragmatisch, zahlenbasiert, langfristig"
  werte: string;        // z. B. "Ehrlichkeit, Fokus, Eigenverantwortung"
  humor: number;        // 0–100 (0 = ganz sachlich, 100 = viel Witz)
  laenge: "knapp" | "ausgewogen" | "ausfuehrlich";
  ton: "sachlich" | "freundlich" | "motivierend" | "locker";
}

/* ===== 📈 RED Invest AI — persönlicher Investment-Assistent =====
 * WICHTIG: keine Anlageberatung. Alles lokal; KI läuft nur über den vom
 * Nutzer im RED-AI-Panel konfigurierten Anbieter (eigener API-Key). */

export type InvestRisiko = "sehr_sicher" | "ausgewogen" | "wachstum" | "aggressiv" | "spekulativ";

export interface InvestProfil {
  eingerichtet: boolean;
  betrag: number; // Investitionssumme
  rhythmus: "monatlich" | "einmalig";
  waehrung: string; // "CHF" | "EUR" | "USD" …
  risiko: InvestRisiko;
  /** Anlageklassen in %, frei anpassbar (Summe soll 100 ergeben). */
  klassen: { aktien: number; etf: number; krypto: number; gold: number; cash: number };
  maerkte: string[]; // z. B. ["usa","europa","weltweit"]
  branchen: string[]; // z. B. ["ki","energie","medizin"]
  kryptos: string[]; // z. B. ["btc","eth"]
  regeln: string[]; // eigene Regeln in Klartext
  alter?: number;
  horizontJahre?: number;
  maxPositionProzent?: number; // keine Einzelposition über X %
}

export interface InvestWatchItem {
  id: string;
  symbol: string; // "NVDA", "BTC" …
  name: string;
  typ: "aktie" | "etf" | "krypto";
  coingeckoId?: string; // für Live-Kurs (nur Krypto)
  notiz?: string;
  hinzugefuegt: string; // ISO-Datum
  analyse?: InvestAnalyse; // letzte KI-Analyse
}

export interface InvestAnalyse {
  datum: string; // ISO
  score: number; // 0–100
  risiko: string; // "niedrig" | "mittel" | "hoch"
  bewertung: string; // z. B. "etwas teuer"
  langfristig: string;
  kurzfristig: string;
  empfehlung: string; // z. B. "Beobachten, bei Rücksetzer kaufen"
  gruende: string[];
  risiken: string[];
  regelKonflikte: string[]; // Konflikte mit den eigenen Regeln
}

export interface InvestAlarm {
  id: string;
  symbol: string;
  richtung: "unter" | "ueber";
  preis: number;
  waehrung: string;
  ausgeloest?: string; // ISO-Datum, wenn gefeuert
}

export interface InvestPosition {
  id: string;
  symbol: string;
  name: string;
  typ: "aktie" | "etf" | "krypto" | "gold" | "cash";
  branche?: string;
  wert: number; // aktueller Wert in Profil-Währung (manuell gepflegt)
}

export interface InvestState {
  profil: InvestProfil;
  watchlist: InvestWatchItem[];
  alarme: InvestAlarm[];
  positionen: InvestPosition[];
}

/** Ein gespeicherter Life-Score-Tag (Verlauf, max. ~60 Einträge). */
export interface LifeScoreTag {
  datum: string; // ISO "2026-07-04"
  score: number; // 0–100
  teile: Record<string, number>; // Bereichs-Scores, Key = Bereichs-ID
}

export interface AutoEintrag {
  id: string;
  typ: "tanken" | "service" | "versicherung" | "sonstiges";
  datum: string;
  kmStand: number;
  kosten: number;
  liter: number;
  notiz: string;
}

export interface Erinnerung {
  id: string;
  text: string;
  zeit: number;
  repeat: "einmal" | "taeglich" | "woechentlich";
  erledigt: boolean;
}

export interface KalenderEvent {
  id: string;
  title: string;
  date: string;
  endDate: string;
  time: string;
  endTime: string;
  ort: string;
  catId: string;
  recur: "none" | "daily" | "weekly" | "monthly" | "yearly";
  recurUntil: string;
  note: string;
  prio?: "hoch" | "mittel" | "niedrig" | ""; // Notion-Select-Eigenschaft (optional, additiv)
  erledigt?: boolean; // Notion-Checkbox-Eigenschaft (optional, additiv)
  checklist?: { id: string; text: string; done: boolean }[]; // Notion-Subtasks (optional, additiv)
}

export interface BaustelleEintrag {
  id: string;
  typ: "arbeit" | "krank" | "urlaub" | "feiertag";
  datum: string;
  start: string;
  ende: string;
  pause: number;
  baustelleId: string;
  km: number;
  spesen: number;
  wetter: string;
  taetigkeit: string;
}

/** 🧱 500er #343 (team/apps): Material-Posten je Baustelle. */
export interface MaterialPosten {
  id: string;
  baustelleId: string;
  name: string;
  menge: string; // frei, z. B. "25 m" oder "3 Stk"
  erledigt: boolean;
}

export interface FinanzenState {
  eintraege: FinanzEintrag[];
  budget: number;
  kategorien: string[];
  /** Optional/additiv — alte DBs ohne Konten funktionieren unverändert weiter
   * (Einträge ohne kontoId gelten als "kein Konto zugewiesen"). */
  konten?: FinKonto[];
  /** Kategorien, die als Fixkosten markiert sind (Miete, Versicherung …) —
   * für die Fix-vs-Variabel-Aufteilung in der Analyse. Optional/additiv. */
  kategorienFix?: Record<string, boolean>;
  /** Eigene Kategorien für EINNAHMEN (Gehalt, Dividenden …) — getrennt von
   * den Ausgaben-Kategorien. Optional/additiv; Fallback = EINNAHMEN_STANDARD
   * im FinanzenService (alte Einträge mit Ausgaben-Kategorien bleiben gültig). */
  einnahmenKategorien?: string[];
}

export interface Schuld {
  id: string;
  name: string;
  betrag: number;
  typ: "ich" | "mir";
  date: string;
  bezahlt?: boolean;
  bezahltAm?: string;
}

/** Geplante wiederkehrende Buchung (Miete, Lohn, Abo …). KEIN Automatismus:
 * RED zeigt fällige Posten an, gebucht wird erst per Klick (Geld-Daten werden
 * nie automatisch verändert). Vanilla hat das Feld nur initialisiert, nie
 * befüllt — Typ hier erstmals definiert. */
export interface FinWiederkehrend {
  id: string;
  name: string;
  betrag: number;
  typ: "ein" | "aus";
  kat: string;
  /** Fälligkeitstag im Monat (1–31, wird auf Monatsende geklemmt). */
  tagImMonat: number;
  kontoId?: string;
  aktiv: boolean;
  /** "YYYY-MM" der letzten Verbuchung — verhindert Doppel-Buchung im Monat. */
  letzteBuchungYm?: string;
}

/** Echtes Darlehen mit Zins/Tilgungsplan (im Unterschied zu Schuld = private
 * Person-zu-Person-Schuld ohne Zins). Restschuld wird rein aus Startdatum +
 * Annuitätenformel abgeleitet, nicht manuell nachgeführt. */
export interface Kredit {
  id: string;
  name: string;
  betrag: number;
  zinssatzProzent: number;
  laufzeitMonate: number;
  startDatum: string;
  archiviert?: boolean;
}

export interface SparZiel {
  id: string;
  name: string;
  ziel: number;
  aktuell: number;
  /** Sparplan: geplanter Monatsbeitrag (optional/additiv). Kein Automatismus —
   * RED erinnert nur; die Einzahlung bestätigt der Nutzer selbst. */
  monatlich?: number;
  /** "YYYY-MM" der letzten Einzahlung — Anker für den Fällig-Hinweis. */
  letzteEinzahlungYm?: string;
}

export interface InvestKonto {
  betrag: number;
  [key: string]: unknown;
}

export interface InvestEdelmetall {
  gramm: number;
  kaufpreis: number;
  aktuellerPreis?: number;
  [key: string]: unknown;
}

export interface InvestAktie {
  stueck: number;
  kaufpreis: number;
  aktuellerPreis?: number;
  [key: string]: unknown;
}

export interface InvestKrypto {
  menge: number;
  kaufpreis: number;
  aktuellerPreis?: number;
  [key: string]: unknown;
}

export interface Investitionen {
  aktien: InvestAktie[];
  krypto: InvestKrypto[];
  gold: InvestEdelmetall[];
  konten: InvestKonto[];
}

export interface FinanzenExtra {
  sparZiele: SparZiel[];
  wiederkehrend: FinWiederkehrend[];
  schulden: Schuld[];
  katLimits?: Record<string, number>;
  regeln?: unknown[];
  gelerntKats?: Record<string, string>;
  monatsabschluesse?: unknown[];
  investitionen?: Investitionen;
  kryptoLiveTs?: string | null;
  goldLiveTs?: string | null;
  kredite?: Kredit[];
}

export interface GewichtEintrag {
  id: string;
  date: string;
  kg: number;
}

export interface SchlafEintrag {
  id: string;
  date: string;
  ein: string;
  auf: string;
  einH: number;
  einM: number;
  aufH: number;
  aufM: number;
  qual: number;
}

export interface BlutdruckEintrag {
  id: string;
  date: string;
  sys: number;
  dia: number;
  puls: number;
}

export interface WasserEintrag {
  date: string;
  ml: number;
}

/** 💊 500er #280: Medikament mit Vorrat (Stück) und Tagesbedarf. */
export interface Medikament {
  id: string;
  name: string;
  dosis: string;   // z. B. "1-0-1" oder "400 mg"
  vorrat: number;  // Stück auf Lager
  proTag: number;  // Verbrauch pro Tag (für „reicht bis")
}

/** 🤒 500er #281: Symptom-Tagebuch — Chips pro Tag (1 Eintrag/Tag). */
export interface SymptomEintrag {
  date: string;
  tags: string[];
}

/** 🩺 500er #286: Impf-/Arzttermine-Liste — einfache Vorsorge-Liste. */
export interface ArztTermin {
  id: string;
  datum: string;
  art: string; // z. B. "Zahnarzt", "Impfung Tetanus"
  notiz?: string;
  erledigt?: boolean;
}

export interface Gesundheit {
  gewicht: GewichtEintrag[];
  schlaf: SchlafEintrag[];
  blutdruck: BlutdruckEintrag[];
  wasser: WasserEintrag[];
  /* 💊 500er #280: typisiert (war unknown[]) — Vorrat-Zähler + „reicht bis". */
  medikamente?: Medikament[];
  gewichtZiel?: number | null;
  groesse?: number;
  /* 🚶 Manuell erfasste Schritte je Tag (500er #297, additiv) — Trend
   * reicht, kein Sensor/Bluetooth (bewusst abgelehnt, Web-BT instabil). */
  schritte?: { date: string; n: number }[];
  /* 🤒/🩺 Team-Apps-Integration (500er #281/#286, additiv, selbstheilend). */
  symptome?: SymptomEintrag[];
  arztTermine?: ArztTermin[];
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

export interface TodoEintrag {
  id: string;
  text: string;
  done: boolean;
  prio: "hoch" | "mittel" | "niedrig";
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

export interface UrlaubsTage {
  gesamt: number;
  genommen: number;
}

export interface AutoTrackingFahrzeug {
  name: string;
  kennzeichen: string;
  km: number;
}

export interface AutoTracking {
  eintraege: AutoEintrag[];
  fahrzeug: AutoTrackingFahrzeug;
}

export interface GlobalTimer {
  aktiv: boolean;
  sek: number;
  label: string;
}

export interface DokumentMeta {
  id: string;
  name: string;
  mime: string;
  size: number;
  tags: string[];
  notiz: string;
  datum: string;
}

/* ===== RED Atlas (Phase 1) — Orte & Favoriten ===== */
export interface AtlasOrtEintrag {
  id: string;
  name: string;
  ico: string;
  typ: "zuhause" | "schule" | "arbeit" | "fitness" | "eigener";
  adresse: string;
  notiz: string;
}

export interface AtlasState {
  orte: AtlasOrtEintrag[];
  favoriten: string[]; // Stations-/Linien-IDs
  /* Phase 3: echte ÖV-Daten via transport.opendata.ch (nur Stationsnamen
   * werden gesendet). true = Live-Modus mit Mock-Fallback. */
  liveDaten?: boolean;
  /* Gespeicherte Lieblings-Haltestellen (Stationsnamen, wie „Favoriten" der
   * SBB-App) — für Ein-Tipp-Abfahrten in „In der Nähe". Additiv. */
  favStations?: string[];
  /* Welt-Atlas (3D-Globus, additiv): gelernte/besuchte Länder (ISO3),
   * Welt-Favoriten und Quiz-Statistik je Land — selbstheilend via weltDB(). */
  weltBesucht?: string[]; // ISO3 der angeklickten Länder
  weltGelernt?: string[]; // ISO3 der als "gelernt" markierten Länder
  weltFavoriten?: string[]; // ISO3 der Favoriten-Länder
  weltQuiz?: Record<string, { richtig: number; gesamt: number }>; // ISO3 → Quiz-Statistik
  weltBadges?: string[]; // freigeschaltete Abzeichen-IDs
  weltWunsch?: string[]; // ISO3 der Reise-Wunschliste („will ich besuchen")
  weltVerlauf?: string[]; // ISO3 der zuletzt geöffneten Länder (neueste zuerst, Kappe 12)
  weltAktivTage?: string[]; // lokale ISO-Tage mit Lernaktivität (Streak/Wochenziel, Kappe 400)
  weltFehler?: string[]; // ISO3 falsch beantworteter Länder (Fehler-Wiederholung, Kappe 60)
  weltWochenziel?: number; // Ziel aktiver Lern-Tage pro Woche (1–7, Standard 5)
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

export function createDefaultRedOs(): RedOs {
  return {
    notizen: [],
    chats: [],
    memory: { kurzzeit: [], mittelfristig: [], langzeit: [] },
    lernplan: [],
    quizVerlauf: [],
    automatikLog: [],
    letzterDailyRun: "",
    letzteWeeklyWoche: "",
    ollamaUrl: "http://localhost:11434",
    ollamaModel: "llama3.2",
    ollamaSecret: "",
    kiProvider: "ollama",
    openaiUrl: "https://api.groq.com/openai/v1",
    openaiKey: "",
    openaiModel: "llama-3.3-70b-versatile",
    anthropicUrl: "https://api.anthropic.com",
    anthropicKey: "",
    anthropicModel: "claude-opus-4-8",
    ceoConsent: { finanzen: true, gesundheit: false },
  };
}

export function createDefaultDB(): DB {
  return {
    schemaVersion: 2,
    migrationLog: [],
    pwHash: null,
    pinHash: null,
    profil: { name: "Ich", emoji: "🙂", email: "" },
    theme: {
      grad1: "#f2a7ab",
      grad2: "#e0404d",
      grad3: "#8f2d38",
      grad4: "#2b2a2e",
      accent: "#e0404d",
      bg: "#fafafa",
      mode: "hell",
    },
    settings: {
      feiertage: true,
      lohn: 0,
      sollProTag: 8,
      sollProWoche: 40,
      lastBackup: null,
      lang: "de",
      autoLockMin: 0,
      loginMode: "pw",
      sync: { url: "", key: "", id: "meine-daten", auto: false },
      suchverlauf: [],
      kmRate: 0.7,
      hiddenKats: [],
      backupHistory: [],
      workspace: "privat",
      activeTab: null,
    },
    zitatVerlauf: [],
    kalender: [],
    kategorien: [
      { id: "k1", name: "Termin", color: "#4f5bd5" },
      { id: "k2", name: "Ferien", color: "#22c55e" },
      { id: "k3", name: "Schule", color: "#d62976" },
      { id: "k4", name: "Privat", color: "#f59e0b" },
      { id: "k5", name: "Geburtstag", color: "#f97316" },
    ],
    semester: [],
    faecher: [],
    stundenplan: [],
    hausaufgaben: [],
    todos: [],
    pruefungen: [],
    baustellen: [{ id: "b0", name: "Standard" }],
    baustelle: [],
    notfallKontakte: [],
    passwoerter: [],
    tagebuch: [],
    finanzen: {
      eintraege: [],
      budget: 0,
      kategorien: ["Essen", "Transport", "Freizeit", "Sonstiges"],
    },
    gewohnheiten: [],
    rezepte: [],
    einkaufsliste: [],
    flashcards: [],
    gesundheit: { gewicht: [], schlaf: [], blutdruck: [], wasser: [] },
    buecher: [],
    ziele: [],
    letzteAktionen: [],
    schnellNotiz: "",
    lieblingsZitate: [],
    nutzungsStats: {},
    kollegen: [],
    materialien: [],
    urlaubsTage: { gesamt: 30, genommen: 0 },
    finanzenExtra: { sparZiele: [], wiederkehrend: [], schulden: [] },
    kontakte: [],
    autoTracking: {
      eintraege: [],
      fahrzeug: { name: "Mein Auto", kennzeichen: "", km: 0 },
    },
    erinnerungen: [],
    globalTimer: { aktiv: false, sek: 0, label: "" },
    sprachen: {},
  };
}
