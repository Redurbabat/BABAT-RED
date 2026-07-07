import type { SzeneModell, SzeneTeil } from "../../../../features/explorer3d/typen";

/* ⚙️ RED Engineer — Mechanik-Explorer (schematisch, lehrreich). */

const T = (id: string, label: string, x: number, y: number, z: number, farbe: string, schichtId: string, text: string, fakten: { label: string; wert: string }[], groesse = 1): SzeneTeil =>
  ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, inhalt: { text, fakten, quizFachId: null } });

export function baueMechanik(): SzeneModell {
  return {
    titel: "RED Engineer",
    akzent: "#22d3ee",
    schichten: [
      { id: "getriebe", label: "Zahnräder & Getriebe", farbe: "#22d3ee" },
      { id: "kraft", label: "Kraftübertragung", farbe: "#f59e0b" },
      { id: "fluid", label: "Hydraulik & Pneumatik", farbe: "#a78bfa" },
    ],
    teile: [
      T("zahnrad", "⚙️ Zahnrad", -0.55, -0.35, 0.25, "#22d3ee", "getriebe",
        "Überträgt Drehbewegung formschlüssig — die Zähnezahl bestimmt die Übersetzung.",
        [{ label: "Übersetzung", wert: "Zähne-Verhältnis" }], 1.2),
      T("getriebe", "🔩 Getriebe", -0.3, -0.05, 0.05, "#06b6d4", "getriebe",
        "Kombiniert Zahnräder, um Drehzahl und Drehmoment gezielt zu wandeln.",
        [{ label: "Wandelt", wert: "Drehzahl/Moment" }], 1.1),
      T("kette", "⛓ Kettentrieb", -0.65, 0.2, -0.15, "#0891b2", "getriebe",
        "Verbindet zwei Zahnräder über Distanz — wie bei Fahrrad und Motorrad.",
        [{ label: "Beispiel", wert: "Fahrrad" }], 0.9),
      T("hebel", "🪝 Hebel", 0.3, -0.4, 0.2, "#f59e0b", "kraft",
        "Verstärkt Kraft über den Abstand zum Drehpunkt — Grundprinzip vieler Werkzeuge.",
        [{ label: "Gesetz", wert: "Kraft × Weg" }], 1),
      T("rolle", "🎡 Rolle & Flaschenzug", 0.55, -0.1, -0.1, "#eab308", "kraft",
        "Lenkt Seilkräfte um; mehrere Rollen teilen die Last und verringern die nötige Kraft.",
        [{ label: "Wirkung", wert: "Kraft ÷ n" }], 1),
      T("lager", "⭕ Lager", 0.2, 0.35, 0.15, "#fbbf24", "kraft",
        "Führt drehende Teile mit wenig Reibung — Kugellager tragen Wellen.",
        [{ label: "Ziel", wert: "wenig Reibung" }], 0.9),
      T("hydraulik", "💧 Hydraulik", -0.1, 0.45, -0.2, "#a78bfa", "fluid",
        "Überträgt Kraft über Flüssigkeit — kleine Kraft, große Wirkung (Bagger, Bremse).",
        [{ label: "Medium", wert: "Öl" }], 1),
      T("pneumatik", "🌬 Pneumatik", 0.4, 0.4, -0.25, "#c4b5fd", "fluid",
        "Nutzt Druckluft für schnelle, saubere Bewegungen — z. B. in Fabriken.",
        [{ label: "Medium", wert: "Luft" }], 1),
      T("turbine", "🌀 Turbine", 0.65, 0.15, 0.2, "#8b5cf6", "fluid",
        "Wandelt Strömung (Dampf, Wasser, Gas) in Drehbewegung — Basis vieler Kraftwerke.",
        [{ label: "Wandelt", wert: "Strömung→Dreh" }], 1.1),
    ],
    hinweis: "RED Engineer ist ein schematischer Lern-Explorer.",
  };
}
