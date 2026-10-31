/** Public compatibility facade. Persisted shapes live in models/; no data migration. */
import type { DB, RedOs } from "./models/database";
export type * from "./models/ai";
export type * from "./models/brain";
export type * from "./models/database";
export type * from "./models/documents";
export type * from "./models/finance";
export type * from "./models/health";
export type * from "./models/home";
export type * from "./models/learning";
export type * from "./models/projects";
export type * from "./models/system";
export type * from "./models/universe";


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
