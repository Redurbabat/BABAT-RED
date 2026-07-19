/* 🔄 RED Loop OS — 1-Klick-Vorlagen (Welle 2, Muster RedMax BUILTIN_VORLAGEN).
 * Bewusst harmlose, unkritische Standard-Aufgaben: sie füllen nur das
 * Ziel-Feld — gestartet wird immer sichtbar vom Nutzer. */
export interface LoopVorlage { id: string; icon: string; name: string; ziel: string; agent: string }

export const LOOP_VORLAGEN: LoopVorlage[] = [
  { id: "woche", icon: "🗓", name: "Wochen-Rückblick", ziel: "Fasse meine Woche zusammen", agent: "pm" },
  { id: "lernen", icon: "📚", name: "Gelerntes", ziel: "Fasse zusammen, was ich diese Woche gelernt habe", agent: "teacher" },
  { id: "ziele", icon: "🎯", name: "Ziele priorisieren", ziel: "Priorisiere meine offenen Ziele und begründe die Reihenfolge", agent: "pm" },
  { id: "ideen", icon: "💡", name: "Ideen-Recherche", ziel: "Recherchiere in meinen Notizen nach offenen Ideen und fasse die drei besten zusammen", agent: "research" },
  { id: "plan", icon: "🧭", name: "Morgen planen", ziel: "Plane meinen morgigen Tag als kurze Liste konkreter Schritte", agent: "cto" },
  /* Inhalts-Welle L16: 3 weitere unkritische Vorlagen. */
  { id: "finanzblick", icon: "💸", name: "Ausgaben-Check", ziel: "Fasse meine Ausgaben dieser Woche zusammen und nenne Auffälligkeiten", agent: "pm" },
  { id: "lerncoach", icon: "🃏", name: "Lern-Coach", ziel: "Analysiere meine fälligen Lernkarten und schlage einen Lernplan für heute vor", agent: "teacher" },
  { id: "inbox", icon: "🧹", name: "Inbox sichten", ziel: "Sichte meine Inbox-Notizen und schlage vor, welche zusammengehören", agent: "research" },
];
