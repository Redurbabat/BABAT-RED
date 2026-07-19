/* ============================================================
 * 🎓 RED Tutor — Lektions-Katalog (statisch, additiv).
 * Eine Lektion besteht aus Blöcken: Text (Markdown), eingebettete
 * Karteikarten und Quiz-Fragen. Kein Server, alles lokal.
 * ============================================================ */

import { LEKTIONEN_W9 } from "./lektionenWelle9";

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

LEKTIONEN.push(
  {
    id: "finanz-basics",
    titel: "Geld im Griff: die 3 Grundregeln",
    icon: "💰",
    thema: "Finanzen",
    dauer: 6,
    bloecke: [
      { typ: "text", id: "t1", md: "## Drei Grundregeln\n\n1. **Zahl dir zuerst** — spare einen festen Teil, bevor du ausgibst.\n2. **Kenne deine Fixkosten** — Miete, Abos, Versicherungen zuerst.\n3. **Notgroschen** — 3 Monatsausgaben als Puffer." },
      { typ: "karte", id: "k1", front: "Was heißt „Zahl dir zuerst“?", back: "Erst sparen (fester Betrag), dann den Rest ausgeben." },
      { typ: "karte", id: "k2", front: "Wie groß sollte der Notgroschen sein?", back: "Etwa 3 Monatsausgaben." },
      { typ: "quiz", id: "q1", frage: "Was gehört zu den Fixkosten?", optionen: ["Kino-Besuch", "Miete", "Geschenk"], richtig: 1 },
    ],
  },
  {
    id: "schlaf-basics",
    titel: "Besser schlafen: 3 Hebel",
    icon: "😴",
    thema: "Gesundheit",
    dauer: 5,
    bloecke: [
      { typ: "text", id: "t1", md: "## Schlaf-Hebel\n\n- **Feste Zeiten** — jeden Tag ähnlich ins Bett und aufstehen.\n- **Licht** — morgens hell, abends dunkel.\n- **Kein Koffein** spät am Tag." },
      { typ: "karte", id: "k1", front: "Was hilft dem Einschlafen abends?", back: "Dunkles, warmes Licht und feste Zeiten." },
      { typ: "quiz", id: "q1", frage: "Was stört den Schlaf am meisten?", optionen: ["Morgensonne", "Koffein am Abend", "Feste Zeiten"], richtig: 1 },
    ],
  },
  {
    id: "zeit-basics",
    titel: "Zeitmanagement: die 2-Minuten-Regel",
    icon: "⏱",
    thema: "Produktivität",
    dauer: 4,
    bloecke: [
      { typ: "text", id: "t1", md: "## Klein anfangen\n\nDie **2-Minuten-Regel**: Dauert etwas unter 2 Minuten, mach es sofort. Größere Aufgaben in kleine Schritte zerlegen." },
      { typ: "karte", id: "k1", front: "Was sagt die 2-Minuten-Regel?", back: "Unter 2 Minuten → sofort erledigen." },
      { typ: "quiz", id: "q1", frage: "Wie packt man große Aufgaben an?", optionen: ["Aufschieben", "In kleine Schritte teilen", "Ignorieren"], richtig: 1 },
    ],
  },
  {
    id: "kurmanci-zahlen",
    titel: "Kurmancî: Zahlen 1–5",
    icon: "🔢",
    thema: "Sprache",
    dauer: 4,
    bloecke: [
      { typ: "text", id: "t1", md: "## Hejmar — Zahlen\n\nDie ersten fünf Zahlen auf Kurmancî." },
      { typ: "karte", id: "k1", front: "yek", back: "eins" },
      { typ: "karte", id: "k2", front: "didu", back: "zwei" },
      { typ: "karte", id: "k3", front: "sê", back: "drei" },
      { typ: "quiz", id: "q1", frage: "Was heißt „didu“?", optionen: ["eins", "zwei", "drei"], richtig: 1 },
    ],
  },
  {
    id: "elektro-messen",
    titel: "Elektro: sicher messen",
    icon: "🔌",
    thema: "Elektriker",
    dauer: 6,
    bloecke: [
      { typ: "text", id: "t1", md: "## Vor dem Messen\n\n- Messgerät und Prüfspitzen prüfen.\n- Am bekannten Netz testen (Funktion prüfen).\n- Richtiger Messbereich (V/A/Ω)." },
      { typ: "karte", id: "k1", front: "Einheit der Spannung?", back: "Volt (V)" },
      { typ: "karte", id: "k2", front: "Einheit des Widerstands?", back: "Ohm (Ω)" },
      { typ: "quiz", id: "q1", frage: "Womit misst man Strom?", optionen: ["Voltmeter", "Amperemeter", "Ohmmeter"], richtig: 1 },
    ],
  },
);

/* Inhalts-Welle L9: 8 reichere Lektionen aus eigener Datei (REGEL 33). */
LEKTIONEN.push(...LEKTIONEN_W9);

export function findeLektion(id: string): Lektion | undefined {
  return LEKTIONEN.find((l) => l.id === id);
}
