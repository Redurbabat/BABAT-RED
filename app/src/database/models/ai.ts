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
