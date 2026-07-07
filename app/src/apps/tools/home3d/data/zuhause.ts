import type { SzeneModell, SzeneTeil } from "../../../../features/explorer3d/typen";

/* 🏠 RED Home — Zuhause-Explorer (schematisch, lehrreich). */

const T = (id: string, label: string, x: number, y: number, z: number, farbe: string, schichtId: string, text: string, fakten: { label: string; wert: string }[], groesse = 1): SzeneTeil =>
  ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, inhalt: { text, fakten, quizFachId: null } });

export function baueZuhause(): SzeneModell {
  return {
    titel: "RED Home",
    akzent: "#f472b6",
    schichten: [
      { id: "raeume", label: "Räume", farbe: "#f472b6" },
      { id: "technik", label: "Smart Home", farbe: "#38bdf8" },
      { id: "energie", label: "Energie", farbe: "#a3e635" },
    ],
    teile: [
      T("wohnzimmer", "🛋 Wohnzimmer", -0.6, -0.35, 0.2, "#f472b6", "raeume",
        "Der Gemeinschaftsraum — Sofa, Licht und Medien. Gemütlichkeit durch warmes Licht.",
        [{ label: "Fokus", wert: "Aufenthalt" }], 1.1),
      T("kueche", "🍳 Küche", -0.45, -0.05, -0.15, "#ec4899", "raeume",
        "Herzstück des Alltags — Herd, Kühlschrank und Vorrat. Hoher Stromverbrauch.",
        [{ label: "Geräte", wert: "Herd/Kühl" }], 1),
      T("schlaf", "🛏 Schlafzimmer", -0.55, 0.3, 0.1, "#f9a8d4", "raeume",
        "Rückzugsort für Erholung — Dunkelheit und Ruhe fördern guten Schlaf.",
        [{ label: "Ziel", wert: "Erholung" }], 1),
      T("bad", "🚿 Bad", -0.2, 0.45, -0.1, "#fbcfe8", "raeume",
        "Wasser und Wärme — Lüften beugt Feuchtigkeit und Schimmel vor.",
        [{ label: "Tipp", wert: "lüften" }], 0.9),
      T("licht", "💡 Smart-Licht", 0.2, -0.4, 0.2, "#38bdf8", "technik",
        "Steuerbares Licht per App oder Sprache — Szenen und Zeitpläne sparen Energie.",
        [{ label: "Steuerung", wert: "App/Sprache" }], 0.9),
      T("thermostat", "🌡 Thermostat", 0.4, -0.1, -0.15, "#0ea5e9", "technik",
        "Regelt die Heizung nach Zeit und Anwesenheit — spart spürbar Heizkosten.",
        [{ label: "Spart", wert: "Heizkosten" }], 0.9),
      T("sicherheit", "🔒 Sicherheit", 0.25, 0.35, 0.15, "#7dd3fc", "technik",
        "Sensoren an Tür und Fenster, Rauchmelder und Kamera erhöhen die Sicherheit.",
        [{ label: "Pflicht", wert: "Rauchmelder" }], 0.9),
      T("solar", "☀️ Solaranlage", 0.6, -0.3, 0.2, "#a3e635", "energie",
        "Erzeugt Strom aus Sonnenlicht — reduziert Kosten und CO₂.",
        [{ label: "Quelle", wert: "Sonne" }], 1),
      T("speicher", "🔋 Stromspeicher", 0.55, 0.2, -0.1, "#84cc16", "energie",
        "Speichert Solarstrom für abends — macht unabhängiger vom Netz.",
        [{ label: "Nutzen", wert: "Eigenverbrauch" }], 0.9),
    ],
    hinweis: "RED Home ist ein schematischer Lern-Explorer.",
  };
}
