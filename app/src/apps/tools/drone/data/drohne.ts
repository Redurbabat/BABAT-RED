import type { SzeneModell, SzeneTeil } from "../../../../features/explorer3d/typen";

/* 🛸 RED Drone — Drohnen-Explorer (schematisch, lehrreich). */

const T = (id: string, label: string, x: number, y: number, z: number, farbe: string, schichtId: string, text: string, fakten: { label: string; wert: string }[], groesse = 1): SzeneTeil =>
  ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, inhalt: { text, fakten, quizFachId: null } });

export function baueDrohne(): SzeneModell {
  return {
    titel: "RED Drone",
    akzent: "#22d3ee",
    schichten: [
      { id: "antrieb", label: "Antrieb", farbe: "#22d3ee" },
      { id: "steuerung", label: "Steuerung & Sensorik", farbe: "#a78bfa" },
      { id: "nutzlast", label: "Nutzlast", farbe: "#f59e0b" },
    ],
    teile: [
      T("rotor_vl", "🌀 Rotor v-l", -0.45, -0.4, 0.35, "#22d3ee", "antrieb",
        "Ein von vier Rotoren — unterschiedliche Drehzahlen kippen und drehen die Drohne.",
        [{ label: "Zahl", wert: "meist 4" }], 1),
      T("rotor_vr", "🌀 Rotor v-r", 0.45, -0.4, 0.35, "#06b6d4", "antrieb",
        "Gegenläufige Rotoren gleichen das Drehmoment aus — sonst würde sich die Drohne drehen.",
        [{ label: "Trick", wert: "gegenläufig" }], 1),
      T("motor", "⚙️ Motoren", 0, -0.15, 0.1, "#0891b2", "antrieb",
        "Bürstenlose Motoren treiben die Rotoren schnell und effizient an.",
        [{ label: "Typ", wert: "brushless" }], 0.9),
      T("flugregler", "🧠 Flugregler", 0, 0.05, -0.15, "#a78bfa", "steuerung",
        "Der Autopilot — hält mit Gyroskop und Beschleunigungssensor die Lage stabil.",
        [{ label: "Sensor", wert: "Gyro + Accel" }], 1.1),
      T("gps", "📡 GPS", -0.3, 0.3, 0.1, "#c4b5fd", "steuerung",
        "Bestimmt die Position per Satellit — ermöglicht Halten und automatische Rückkehr.",
        [{ label: "Funktion", wert: "Position" }], 0.9),
      T("akku", "🔋 Akku", 0.3, 0.3, -0.1, "#8b5cf6", "steuerung",
        "LiPo-Akku liefert viel Strom — begrenzt aber die Flugzeit auf oft 20–30 Minuten.",
        [{ label: "Flugzeit", wert: "~20–30 min" }], 0.95),
      T("kamera", "📷 Kamera", 0, 0.45, 0.2, "#f59e0b", "nutzlast",
        "Filmt aus der Luft — ein Gimbal hält das Bild trotz Bewegung ruhig.",
        [{ label: "Hilfe", wert: "Gimbal" }], 1),
      T("funk", "📶 Fernsteuerung", -0.5, 0.05, -0.2, "#fbbf24", "steuerung",
        "Sender und Empfänger verbinden Pilot und Drohne — Reichweite und Latenz zählen.",
        [{ label: "Verbindung", wert: "Funk 2,4 GHz" }], 0.85),
    ],
    hinweis: "RED Drone ist ein schematischer Lern-Explorer — echte Flüge nur nach den Regeln.",
  };
}
