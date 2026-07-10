import type { SzeneModell, SzeneTeil } from "../../../universe/explorer3d/typen";
import type { SzeneForm } from "../../../universe/explorer3d/formGeometrie";

/* 🛸 RED Drone — Drohnen-Explorer als echtes 3D-Modell (Quadcopter, Canvas 2D). */

const T = (
  id: string, label: string, x: number, y: number, z: number, farbe: string,
  schichtId: string, form: SzeneForm, text: string,
  fakten: { label: string; wert: string }[] = [], groesse = 1,
): SzeneTeil => ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, form, inhalt: { text, fakten, quizFachId: null } });

const RAD = Math.PI / 2;

export function baueDrohne(): SzeneModell {
  return {
    titel: "RED Drone",
    akzent: "#22d3ee",
    schichten: [
      { id: "rahmen", label: "Rahmen", farbe: "#64748b" },
      { id: "antrieb", label: "Antrieb", farbe: "#22d3ee" },
      { id: "steuerung", label: "Steuerung & Sensorik", farbe: "#a78bfa" },
      { id: "nutzlast", label: "Nutzlast", farbe: "#f59e0b" },
    ],
    teile: [
      // — Rahmen (Zentralkörper + 4 Ausleger) —
      T("body", "🛸 Zentralkörper", 0, 0, 0, "#475569", "rahmen",
        { art: "box", masse: { x: 0.14, y: 0.05, z: 0.14 } },
        "Der Rahmen trägt Flugregler, Akku und die vier Ausleger — leicht und steif.",
        [{ label: "Ziel", wert: "leicht + steif" }], 1),
      T("arm-vl", "➖ Ausleger v-l", -0.24, 0, 0.24, "#334155", "rahmen",
        { art: "zylinder", masse: { r: 0.014, h: 0.34 }, dreh: { z: RAD, y: RAD * 0.5 } },
        "Vier Ausleger spannen die Rotoren möglichst weit auseinander — mehr Hebel, ruhigerer Flug.",
        [{ label: "Zahl", wert: "4 Arme" }], 0.8),
      T("arm-vr", "➖ Ausleger v-r", 0.24, 0, 0.24, "#334155", "rahmen",
        { art: "zylinder", masse: { r: 0.014, h: 0.34 }, dreh: { z: RAD, y: -RAD * 0.5 } },
        "Der Ausleger führt die Motorkabel geschützt zum Zentralkörper.",
        [{ label: "Führt", wert: "Motorkabel" }], 0.8),
      // — Antrieb (4 Rotoren als flache Scheiben) —
      T("rotor_vl", "🌀 Rotor v-l", -0.42, -0.06, 0.42, "#22d3ee", "antrieb",
        { art: "zylinder", masse: { r: 0.14, h: 0.012 } },
        "Ein von vier Rotoren — unterschiedliche Drehzahlen kippen und drehen die Drohne.",
        [{ label: "Zahl", wert: "meist 4" }], 1),
      T("rotor_vr", "🌀 Rotor v-r", 0.42, -0.06, 0.42, "#06b6d4", "antrieb",
        { art: "zylinder", masse: { r: 0.14, h: 0.012 } },
        "Gegenläufige Rotoren gleichen das Drehmoment aus — sonst würde sich die Drohne drehen.",
        [{ label: "Trick", wert: "gegenläufig" }], 1),
      T("rotor_hl", "🌀 Rotor h-l", -0.42, -0.06, -0.42, "#0891b2", "antrieb",
        { art: "zylinder", masse: { r: 0.14, h: 0.012 } },
        "Alle vier Rotoren zusammen erzeugen den Auftrieb — Gas heisst: alle schneller.",
        [{ label: "Auftrieb", wert: "alle 4" }], 1),
      T("rotor_hr", "🌀 Rotor h-r", 0.42, -0.06, -0.42, "#0e7490", "antrieb",
        { art: "zylinder", masse: { r: 0.14, h: 0.012 } },
        "Der Flugregler mischt die vier Drehzahlen zu Steigen, Kippen und Drehen.",
        [{ label: "Mischung", wert: "Flugregler" }], 1),
      T("motor", "⚙️ Motoren", 0.42, 0, 0.42, "#0e7490", "antrieb",
        { art: "zylinder", masse: { r: 0.03, h: 0.04 } },
        "Bürstenlose Motoren treiben die Rotoren schnell und effizient an.",
        [{ label: "Typ", wert: "brushless" }], 0.9),
      // — Steuerung —
      T("flugregler", "🧠 Flugregler", 0, -0.06, 0, "#a78bfa", "steuerung",
        { art: "box", masse: { x: 0.06, y: 0.015, z: 0.06 } },
        "Der Autopilot — hält mit Gyroskop und Beschleunigungssensor die Lage stabil.",
        [{ label: "Sensor", wert: "Gyro + Accel" }], 1),
      T("gps", "📡 GPS", -0.06, -0.08, 0, "#c4b5fd", "steuerung",
        { art: "kugel", masse: { r: 0.03 } },
        "Bestimmt die Position per Satellit — ermöglicht Halten und automatische Rückkehr.",
        [{ label: "Funktion", wert: "Position" }], 0.9),
      T("akku", "🔋 Akku", 0, 0.06, 0, "#8b5cf6", "steuerung",
        { art: "box", masse: { x: 0.1, y: 0.03, z: 0.05 } },
        "LiPo-Akku liefert viel Strom — begrenzt aber die Flugzeit auf oft 20–30 Minuten.",
        [{ label: "Flugzeit", wert: "~20–30 min" }], 0.95),
      // — Nutzlast —
      T("kamera", "📷 Kamera", 0, 0.12, 0.1, "#f59e0b", "nutzlast",
        { art: "box", masse: { x: 0.05, y: 0.04, z: 0.05 } },
        "Filmt aus der Luft — ein Gimbal hält das Bild trotz Bewegung ruhig.",
        [{ label: "Hilfe", wert: "Gimbal" }], 1),
    ],
    hinweis: "RED Drone ist ein schematischer Lern-Explorer — echte Flüge nur nach den Regeln.",
  };
}
