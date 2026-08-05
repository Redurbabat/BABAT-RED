import type { SzeneModell, SzeneTeil } from "../../explorer3d/typen";

/* ============================================================
 * 🌊 RED Ocean — schematischer Tiefen-Explorer für den Ozean.
 * Schichten nach Tiefe (Oberfläche → Tiefsee), y wächst nach unten.
 * Deutsche Kurz-Infos je Lebewesen/Zone. Lehrreich, nicht exakt.
 * ============================================================ */

const T = (id: string, label: string, x: number, y: number, z: number, farbe: string, schichtId: string, text: string, fakten: { label: string; wert: string }[], groesse = 1): SzeneTeil =>
  ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, inhalt: { text, fakten, quizFachId: null } });

export function baueOzeanModell(): SzeneModell {
  return {
    titel: "RED Ocean",
    akzent: "#38bdf8",
    schichten: [
      { id: "sonne", label: "Sonnenlichtzone (0–200 m)", farbe: "#38bdf8" },
      { id: "daemmer", label: "Dämmerzone (200–1000 m)", farbe: "#6366f1" },
      { id: "tiefsee", label: "Tiefsee (>1000 m)", farbe: "#1e293b" },
    ],
    teile: [
      T("delfin", "🐬 Delfin", -0.4, -0.85, 0.2, "#7dd3fc", "sonne",
        "Intelligentes Meeressäugetier — jagt im Team und verständigt sich mit Klicklauten und Pfiffen.",
        [{ label: "Tiefe", wert: "bis ~300 m" }], 1.1),
      T("koralle", "🪸 Korallenriff", 0.35, -0.7, 0.1, "#fb7185", "sonne",
        "Aus Millionen winziger Polypen gebaut — Lebensraum für ein Viertel aller Meeresarten.",
        [{ label: "Bedroht durch", wert: "Erwärmung" }], 1),
      T("schildkroete", "🐢 Meeresschildkröte", 0.1, -0.78, -0.25, "#4ade80", "sonne",
        "Wandert Tausende Kilometer und kehrt zum Eierlegen an ihren Geburtsstrand zurück.",
        [{ label: "Alter", wert: "50–100 Jahre" }], 0.9),
      T("hai", "🦈 Hai", -0.2, -0.5, 0.3, "#94a3b8", "sonne",
        "Uralte Jäger — es gibt Haie seit über 400 Millionen Jahren, älter als die Dinosaurier.",
        [{ label: "Arten", wert: "~500" }], 1.2),
      T("qualle", "🪼 Qualle", 0.3, -0.15, 0.15, "#c4b5fd", "daemmer",
        "Zu über 95 % aus Wasser — treibt ohne Gehirn und Herz durch die Strömung.",
        [{ label: "Existenz", wert: "~500 Mio. Jahre" }], 0.85),
      T("tintenfisch", "🦑 Riesenkalmar", -0.35, 0.05, -0.2, "#818cf8", "daemmer",
        "Selten gesehener Tiefsee-Gigant mit den größten Augen im Tierreich.",
        [{ label: "Länge", wert: "bis ~13 m" }], 1.1),
      T("laterne", "🎣 Anglerfisch", 0.15, 0.55, 0.1, "#0ea5e9", "tiefsee",
        "Lockt Beute mit einem leuchtenden Fortsatz in völliger Dunkelheit an (Biolumineszenz).",
        [{ label: "Tiefe", wert: "~1000–2500 m" }], 0.9),
      T("schlot", "🌋 Schwarzer Raucher", -0.25, 0.8, -0.1, "#f97316", "tiefsee",
        "Heiße Quellen am Meeresboden — hier lebt eine Nahrungskette ganz ohne Sonnenlicht.",
        [{ label: "Wasser", wert: "bis ~400 °C" }], 1),
      T("graben", "🕳 Marianengraben", 0.25, 0.92, 0.2, "#0f172a", "tiefsee",
        "Tiefste bekannte Stelle der Ozeane — der Druck ist über 1000-mal höher als an der Oberfläche.",
        [{ label: "Tiefe", wert: "~10.984 m" }], 1.2),
      /* ===== Inhalts-Welle L17 (2026-07-19): 4 weitere Stationen ===== */
      T("blauwal", "🐋 Blauwal", 0.55, -0.55, -0.15, "#60a5fa", "sonne",
        "Das größte Tier, das je gelebt hat — größer als jeder Dinosaurier. Er frisst täglich Tonnen von winzigem Krill.",
        [{ label: "Länge", wert: "bis ~30 m" }, { label: "Herz", wert: "so groß wie ein Kleinwagen" }], 1.4),
      T("plankton", "🦠 Plankton", -0.6, -0.68, -0.2, "#86efac", "sonne",
        "Winzige Pflanzen und Tiere, die mit der Strömung treiben — die Basis fast aller Nahrungsketten im Meer. Phytoplankton erzeugt rund die Hälfte des Sauerstoffs der Erde.",
        [{ label: "Leistung", wert: "~50 % des O₂" }], 0.7),
      T("pottwal", "🐳 Pottwal", 0.05, 0.12, 0.28, "#64748b", "daemmer",
        "Rekord-Taucher unter den Säugetieren — jagt in über 1000 m Tiefe Riesenkalmare und ortet sie mit Klicklauten (Echoortung).",
        [{ label: "Tauchgang", wert: "über 1 Stunde" }], 1.2),
      T("manta", "🐟 Mantarochen", -0.55, -0.35, 0.25, "#38bdf8", "sonne",
        "Sanfter Riese mit bis zu sieben Metern Flügelspannweite — filtert Plankton und schadet niemandem.",
        [{ label: "Spannweite", wert: "bis ~7 m" }], 1.1),
    ],
    hinweis: "RED Ocean ist ein schematischer Lern-Explorer — Tiefen und Größen sind gerundet.",
  };
}
