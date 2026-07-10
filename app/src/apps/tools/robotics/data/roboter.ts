import type { SzeneModell, SzeneTeil } from "../../../universe/explorer3d/typen";
import type { SzeneForm } from "../../../universe/explorer3d/formGeometrie";

/* 🤖 RED Robotics — Roboter-Explorer als echtes 3D-Modell (Canvas 2D). */

const T = (
  id: string, label: string, x: number, y: number, z: number, farbe: string,
  schichtId: string, form: SzeneForm, text: string,
  fakten: { label: string; wert: string }[] = [], groesse = 1,
): SzeneTeil => ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, form, inhalt: { text, fakten, quizFachId: null } });

const RAD = Math.PI / 2;

export function baueRoboter(): SzeneModell {
  return {
    titel: "RED Robotics",
    akzent: "#38bdf8",
    schichten: [
      { id: "koerper", label: "Körper", farbe: "#94a3b8" },
      { id: "wahrnehmung", label: "Wahrnehmung", farbe: "#38bdf8" },
      { id: "denken", label: "Steuerung & KI", farbe: "#a78bfa" },
      { id: "aktion", label: "Bewegung", farbe: "#f59e0b" },
    ],
    teile: [
      // — Körper (gibt die Roboter-Silhouette) —
      T("kopf", "🤖 Kopf", 0, -0.5, 0, "#cbd5e1", "koerper",
        { art: "box", masse: { x: 0.13, y: 0.11, z: 0.13 } },
        "Der Kopf trägt Kamera und Mikrofon — die Sinne des Roboters.",
        [{ label: "Trägt", wert: "Sensoren" }], 1),
      T("rumpf", "🧍 Rumpf", 0, -0.16, 0, "#94a3b8", "koerper",
        { art: "box", masse: { x: 0.18, y: 0.2, z: 0.15 } },
        "Der Rumpf beherbergt Steuerung und Akku — das Zentrum des Roboters.",
        [{ label: "Enthält", wert: "CPU + Akku" }], 1.1),
      // — Wahrnehmung —
      T("kamera", "📷 Kamera", 0, -0.55, 0.14, "#38bdf8", "wahrnehmung",
        { art: "kugel", masse: { r: 0.04 } },
        "Das Auge des Roboters — liefert Bilder, aus denen die KI Objekte erkennt.",
        [{ label: "Sinn", wert: "Sehen" }], 1),
      T("abstand", "📡 Abstandssensor", 0.12, -0.18, 0.16, "#0ea5e9", "wahrnehmung",
        { art: "zylinder", masse: { r: 0.03, h: 0.03 }, dreh: { x: RAD } },
        "Misst per Ultraschall oder Laser die Entfernung zu Hindernissen.",
        [{ label: "Technik", wert: "Ultraschall/LiDAR" }], 0.9),
      T("mikro", "🎤 Mikrofon", -0.12, -0.5, 0.1, "#7dd3fc", "wahrnehmung",
        { art: "zylinder", masse: { r: 0.018, h: 0.04 } },
        "Nimmt Sprache und Geräusche auf — für Sprachsteuerung und Orientierung.",
        [{ label: "Sinn", wert: "Hören" }], 0.8),
      // — Steuerung & KI —
      T("cpu", "🧠 Steuerung (CPU)", 0, -0.16, 0.02, "#a78bfa", "denken",
        { art: "box", masse: { x: 0.08, y: 0.02, z: 0.08 } },
        "Das Gehirn — verarbeitet Sensordaten und entscheidet über Aktionen.",
        [{ label: "Rolle", wert: "Entscheidung" }], 1),
      T("akku", "🔋 Akku", 0, -0.08, -0.08, "#8b5cf6", "denken",
        { art: "box", masse: { x: 0.1, y: 0.06, z: 0.04 } },
        "Versorgt alle Komponenten mit Energie — bestimmt die Laufzeit.",
        [{ label: "Grenze", wert: "Laufzeit" }], 0.9),
      // — Bewegung —
      T("arm-l", "🦾 Arm links", -0.24, -0.14, 0, "#f59e0b", "aktion",
        { art: "zylinder", masse: { r: 0.03, h: 0.28 } },
        "Greift und bewegt Objekte — Gelenke (Achsen) geben Beweglichkeit.",
        [{ label: "Freiheitsgrade", wert: "mehrere Achsen" }], 1),
      T("arm-r", "🦾 Arm rechts", 0.24, -0.14, 0, "#f59e0b", "aktion",
        { art: "zylinder", masse: { r: 0.03, h: 0.28 } },
        "Der zweite Arm — koordinierte Bewegung erlaubt komplexe Aufgaben.",
        [{ label: "Antrieb", wert: "Servomotoren" }], 1),
      T("motor", "⚙️ Motoren", 0, 0.02, 0.08, "#fbbf24", "aktion",
        { art: "zylinder", masse: { r: 0.04, h: 0.06 }, dreh: { x: RAD } },
        "Wandeln Strom in Bewegung — Servos steuern Winkel sehr genau.",
        [{ label: "Typ", wert: "Servo/Getriebe" }], 0.9),
      T("rad-l", "🛞 Rad links", -0.14, 0.28, 0, "#f97316", "aktion",
        { art: "zylinder", masse: { r: 0.12, h: 0.06 }, dreh: { x: RAD } },
        "Machen den Roboter mobil — Räder für Tempo, Beine für schwieriges Gelände.",
        [{ label: "Fortbewegung", wert: "Räder/Beine" }], 0.9),
      T("rad-r", "🛞 Rad rechts", 0.14, 0.28, 0, "#f97316", "aktion",
        { art: "zylinder", masse: { r: 0.12, h: 0.06 }, dreh: { x: RAD } },
        "Zwei angetriebene Räder erlauben Vorwärtsfahrt und Drehen auf der Stelle.",
        [{ label: "Lenkung", wert: "Differenzial" }], 0.9),
    ],
    hinweis: "RED Robotics ist ein schematischer Lern-Explorer.",
  };
}
