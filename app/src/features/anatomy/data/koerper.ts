import type { SzeneModell, SzeneTeil } from "../../../apps/universe/explorer3d/typen";

/* ============================================================
 * 🧬 RED Human — schematisches Körper-Modell für den Explorer.
 * Positionen grob am Körper (y: -1 Kopf … +1 Füße), Schichten von außen
 * nach innen. Deutsche Kurz-Infos, lehrreich (nicht medizinisch/diagnostisch).
 * ============================================================ */

const T = (id: string, label: string, x: number, y: number, z: number, farbe: string, schichtId: string, text: string, fakten: { label: string; wert: string }[], groesse = 1): SzeneTeil =>
  ({ id, label, pos: { x, y, z }, farbe, schichtId, groesse, inhalt: { text, fakten, quizFachId: null } });

export function baueKoerperModell(): SzeneModell {
  return {
    titel: "RED Human",
    akzent: "#f472b6",
    schichten: [
      { id: "organe", label: "Organe", farbe: "#f472b6" },
      { id: "skelett", label: "Skelett", farbe: "#e2e8f0" },
      { id: "muskeln", label: "Muskeln", farbe: "#fb7185" },
      { id: "nerven", label: "Nerven", farbe: "#facc15" },
      { id: "blut", label: "Blutkreislauf", farbe: "#ef4444" },
      { id: "sinne", label: "Sinne & Zähne", farbe: "#38bdf8" },
    ],
    teile: [
      T("gehirn", "🧠 Gehirn", 0, -0.85, 0.05, "#f0abfc", "nerven",
        "Steuerzentrale des Körpers: verarbeitet Sinne, steuert Bewegung, Denken und Gefühle.",
        [{ label: "Neuronen", wert: "~86 Mrd." }, { label: "Gewicht", wert: "~1,4 kg" }], 1.3),
      T("augen", "👁 Augen", -0.22, -0.82, 0.35, "#38bdf8", "sinne",
        "Wandeln Licht in Nervensignale um — schärfstes Sehen in der Netzhaut-Mitte (Fovea).",
        [{ label: "Zäpfchen", wert: "~6 Mio." }], 0.8),
      T("ohren", "👂 Ohren", 0.3, -0.8, -0.1, "#38bdf8", "sinne",
        "Hören + Gleichgewicht: Schall wird im Innenohr (Cochlea) in Signale übersetzt.",
        [{ label: "Hörbereich", wert: "20–20.000 Hz" }], 0.8),
      T("zaehne", "🦷 Zähne", 0, -0.68, 0.3, "#e2e8f0", "sinne",
        "Zerkleinern die Nahrung. Erwachsene haben 32 Zähne inkl. Weisheitszähne.",
        [{ label: "Zähne", wert: "32" }], 0.7),
      T("lunge_l", "🫁 Lunge", -0.28, -0.28, 0.1, "#67e8f9", "organe",
        "Gasaustausch: Sauerstoff ins Blut, CO₂ heraus. Millionen Lungenbläschen (Alveolen).",
        [{ label: "Atemzüge/Tag", wert: "~20.000" }], 1.2),
      T("lunge_r", "🫁 Lunge (r.)", 0.28, -0.28, 0.1, "#67e8f9", "organe",
        "Die rechte Lunge hat 3 Lappen, die linke 2 — dort liegt das Herz.",
        [{ label: "Lungenlappen", wert: "3 + 2" }], 1.1),
      T("herz", "❤️ Herz", -0.05, -0.2, 0.2, "#ef4444", "organe",
        "Muskelpumpe, die das Blut durch den Körper treibt — etwa 100.000 Schläge pro Tag.",
        [{ label: "Ruhepuls", wert: "60–80/min" }, { label: "Kammern", wert: "4" }], 1.2),
      T("magen", "🍽 Magen", -0.15, 0.05, 0.2, "#fbbf24", "organe",
        "Zersetzt Nahrung mit Magensäure und Enzymen zu Nahrungsbrei.",
        [{ label: "pH", wert: "~1,5–3" }], 1),
      T("leber", "🟤 Leber", 0.2, 0.02, 0.2, "#b45309", "organe",
        "Chemiefabrik des Körpers: entgiftet, speichert Energie, bildet Gallenflüssigkeit.",
        [{ label: "Funktionen", wert: "500+" }], 1.2),
      T("nieren", "🫘 Nieren", 0.05, 0.18, -0.1, "#a78bfa", "organe",
        "Filtern das Blut und bilden Urin — regulieren Wasser- und Salzhaushalt.",
        [{ label: "Filtration/Tag", wert: "~180 L" }], 0.9),
      T("darm", "🌀 Darm", 0, 0.35, 0.2, "#f59e0b", "organe",
        "Nährstoffaufnahme im Dünndarm; Wasser + Mikrobiom im Dickdarm.",
        [{ label: "Länge", wert: "~7–8 m" }], 1.1),
      T("skelett", "🦴 Skelett", 0, 0.1, -0.35, "#e2e8f0", "skelett",
        "Stützt den Körper, schützt Organe und bildet im Mark neue Blutzellen.",
        [{ label: "Knochen", wert: "206" }], 1.4),
      T("muskeln", "💪 Muskeln", -0.35, 0.15, 0.1, "#fb7185", "muskeln",
        "Bewegen den Körper; der Herzmuskel arbeitet unermüdlich, Skelettmuskeln willkürlich.",
        [{ label: "Muskeln", wert: "~640" }], 1.2),
      T("dna", "🧬 DNA", 0.35, -0.5, 0.3, "#22d3ee", "nerven",
        "Bauplan des Lebens in jeder Zelle — 4 Basen (A,T,G,C) codieren alle Gene.",
        [{ label: "Basenpaare", wert: "~3 Mrd." }], 0.9),
      T("immun", "🦠 Immunsystem", -0.35, -0.45, -0.2, "#4ade80", "blut",
        "Abwehr gegen Krankheitserreger — weiße Blutzellen erkennen und bekämpfen Eindringlinge.",
        [{ label: "Leukozyten", wert: "4.000–11.000/µl" }], 0.9),
      T("hormone", "🧪 Hormonsystem", 0.35, 0.35, -0.2, "#e879f9", "nerven",
        "Botenstoffe steuern Wachstum, Stoffwechsel und Stimmung (z. B. Insulin, Adrenalin).",
        [{ label: "Drüsen", wert: "u. a. Schilddrüse" }], 0.9),
      T("blut", "🩸 Blutkreislauf", 0, 0, 0.4, "#ef4444", "blut",
        "Transportiert Sauerstoff, Nährstoffe und Abwehrzellen — Gefäße sind zusammen ~100.000 km lang.",
        [{ label: "Blutmenge", wert: "~5 L" }], 1.1),
    ],
    hinweis: "RED Human ist ein schematischer Lern-Explorer — keine medizinische Beratung.",
  };
}
