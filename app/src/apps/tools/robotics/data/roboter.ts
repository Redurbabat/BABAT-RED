import type { SzeneModell, SzeneTeil } from "../../../../features/explorer3d/typen";

/* 🤖 RED Robotics — Roboter-Explorer (schematisch, lehrreich). */

const T = (id: string, label: string, x: number, y: number, z: number, farbe: string, schichtId: string, text: string, fakten: { label: string; wert: string }[], groesse = 1): SzeneTeil =>
  ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, inhalt: { text, fakten, quizFachId: null } });

export function baueRoboter(): SzeneModell {
  return {
    titel: "RED Robotics",
    akzent: "#38bdf8",
    schichten: [
      { id: "wahrnehmung", label: "Wahrnehmung", farbe: "#38bdf8" },
      { id: "denken", label: "Steuerung & KI", farbe: "#a78bfa" },
      { id: "aktion", label: "Bewegung", farbe: "#f59e0b" },
    ],
    teile: [
      T("kamera", "📷 Kamera", -0.5, -0.5, 0.25, "#38bdf8", "wahrnehmung",
        "Das Auge des Roboters — liefert Bilder, aus denen die KI Objekte erkennt.",
        [{ label: "Sinn", wert: "Sehen" }], 1),
      T("abstand", "📡 Abstandssensor", -0.6, -0.15, -0.15, "#0ea5e9", "wahrnehmung",
        "Misst per Ultraschall oder Laser die Entfernung zu Hindernissen.",
        [{ label: "Technik", wert: "Ultraschall/LiDAR" }], 0.9),
      T("mikro", "🎤 Mikrofon", -0.4, 0.2, 0.1, "#7dd3fc", "wahrnehmung",
        "Nimmt Sprache und Geräusche auf — für Sprachsteuerung und Orientierung.",
        [{ label: "Sinn", wert: "Hören" }], 0.8),
      T("cpu", "🧠 Steuerung (CPU)", 0.1, -0.4, 0.2, "#a78bfa", "denken",
        "Das Gehirn — verarbeitet Sensordaten und entscheidet über Aktionen.",
        [{ label: "Rolle", wert: "Entscheidung" }], 1.2),
      T("ki", "✨ KI-Modell", 0.0, 0.05, -0.2, "#c4b5fd", "denken",
        "Lernt aus Daten Muster zu erkennen — z. B. Gesichter oder Wege.",
        [{ label: "Lernt", wert: "aus Daten" }], 1),
      T("akku", "🔋 Akku", 0.25, 0.35, 0.15, "#8b5cf6", "denken",
        "Versorgt alle Komponenten mit Energie — bestimmt die Laufzeit.",
        [{ label: "Grenze", wert: "Laufzeit" }], 0.9),
      T("arm", "🦾 Roboterarm", 0.55, -0.3, 0.2, "#f59e0b", "aktion",
        "Greift und bewegt Objekte — Gelenke (Achsen) geben Beweglichkeit.",
        [{ label: "Freiheitsgrade", wert: "mehrere Achsen" }], 1.1),
      T("motor", "⚙️ Motoren", 0.5, 0.1, -0.1, "#fbbf24", "aktion",
        "Wandeln Strom in Bewegung — Servos steuern Winkel sehr genau.",
        [{ label: "Typ", wert: "Servo/Getriebe" }], 0.9),
      T("raeder", "🛞 Räder / Beine", 0.35, 0.45, -0.2, "#f97316", "aktion",
        "Machen den Roboter mobil — Räder für Tempo, Beine für schwieriges Gelände.",
        [{ label: "Fortbewegung", wert: "Räder/Beine" }], 0.9),
    ],
    hinweis: "RED Robotics ist ein schematischer Lern-Explorer.",
  };
}
