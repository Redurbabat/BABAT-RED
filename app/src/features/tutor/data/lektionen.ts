/* ============================================================
 * 🎓 RED Tutor — Lektions-Katalog (statisch, additiv).
 * Eine Lektion besteht aus Blöcken: Text (Markdown), eingebettete
 * Karteikarten und Quiz-Fragen. Kein Server, alles lokal.
 * ============================================================ */

export type LektionBlock =
  | { typ: "text"; id: string; md: string }
  | { typ: "karte"; id: string; front: string; back: string }
  | { typ: "quiz"; id: string; frage: string; optionen: string[]; richtig: number; erklaerung?: string };

export interface Lektion {
  id: string;
  titel: string;
  icon: string;
  thema: string;
  dauer: number; // Minuten (Richtwert)
  bloecke: LektionBlock[];
}

export const LEKTIONEN: Lektion[] = [
  {
    id: "lernen-grundlagen",
    titel: "Besser lernen: Wiederholung & Recall",
    icon: "🧠",
    thema: "Lernmethodik",
    dauer: 8,
    bloecke: [
      {
        typ: "text",
        id: "t1",
        md: "## Warum Wiederholung wirkt\n\nDein Gehirn behält, was du **aktiv abrufst** — nicht, was du nur noch einmal liest. Zwei Techniken schlagen alles andere:\n\n- **Active Recall**: die Antwort selbst aus dem Kopf holen, bevor du nachsiehst.\n- **Spaced Repetition**: in wachsenden Abständen wiederholen (heute, in 3 Tagen, in einer Woche …).\n\nGenau das macht RED Recall automatisch für dich.",
      },
      {
        typ: "karte",
        id: "k1",
        front: "Was bedeutet „Active Recall“?",
        back: "Die Antwort aktiv aus dem Gedächtnis abrufen, statt den Stoff nur erneut zu lesen.",
      },
      {
        typ: "karte",
        id: "k2",
        front: "Warum wachsende Abstände (Spaced Repetition)?",
        back: "Kurz bevor du etwas vergisst, festigt eine Wiederholung das Wissen am stärksten — die Abstände dürfen darum wachsen.",
      },
      {
        typ: "quiz",
        id: "q1",
        frage: "Was festigt Wissen am stärksten?",
        optionen: ["Den Text mehrmals lesen", "Die Antwort aktiv abrufen", "Alles an einem Tag lernen"],
        richtig: 1,
        erklaerung: "Aktives Abrufen (Recall) schlägt passives Wiederlesen deutlich.",
      },
    ],
  },
  {
    id: "elektro-sicherheit",
    titel: "Elektro-Grundlagen: die 5 Sicherheitsregeln",
    icon: "⚡",
    thema: "Elektriker",
    dauer: 6,
    bloecke: [
      {
        typ: "text",
        id: "t1",
        md: "## Die 5 Sicherheitsregeln\n\nVor dem Arbeiten an elektrischen Anlagen — **immer in dieser Reihenfolge**:\n\n1. Freischalten\n2. Gegen Wiedereinschalten sichern\n3. Spannungsfreiheit feststellen\n4. Erden und kurzschließen\n5. Benachbarte, unter Spannung stehende Teile abdecken oder abschranken",
      },
      {
        typ: "karte",
        id: "k1",
        front: "Erste der 5 Sicherheitsregeln?",
        back: "Freischalten (allpolig vom Netz trennen).",
      },
      {
        typ: "karte",
        id: "k2",
        front: "Womit stellst du Spannungsfreiheit fest?",
        back: "Mit einem geprüften zweipoligen Spannungsprüfer — an allen Leitern.",
      },
      {
        typ: "quiz",
        id: "q1",
        frage: "Welche Regel kommt direkt nach dem Freischalten?",
        optionen: ["Erden und kurzschließen", "Gegen Wiedereinschalten sichern", "Spannungsfreiheit feststellen"],
        richtig: 1,
        erklaerung: "Reihenfolge: 1) Freischalten 2) Gegen Wiedereinschalten sichern …",
      },
    ],
  },
  {
    id: "kurmanci-start",
    titel: "Kurmancî: die ersten Wörter",
    icon: "📖",
    thema: "Sprache",
    dauer: 5,
    bloecke: [
      {
        typ: "text",
        id: "t1",
        md: "## Willkommen — Bi xêr hatî!\n\nKurmancî nutzt das lateinische **Hawar-Alphabet**. Ein paar Grüße zum Start — hör sie dir in LEXIS an (🔊).",
      },
      { typ: "karte", id: "k1", front: "Silav", back: "Hallo / Gruß" },
      { typ: "karte", id: "k2", front: "Spas", back: "Danke" },
      { typ: "karte", id: "k3", front: "Erê / Na", back: "Ja / Nein" },
      {
        typ: "quiz",
        id: "q1",
        frage: "Was heißt „Spas“?",
        optionen: ["Hallo", "Danke", "Tschüss"],
        richtig: 1,
      },
    ],
  },
];

export function findeLektion(id: string): Lektion | undefined {
  return LEKTIONEN.find((l) => l.id === id);
}
