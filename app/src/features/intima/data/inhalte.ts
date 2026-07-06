/* ❤️ RED Intima — Bildungsinhalte (Deutsch, sachlich, nicht explizit).
 *
 * Statisches Wissens-Asset (wie das LEXIS-Basislexikon): allgemein-
 * verständliche, wissenschaftlich orientierte Aufklärung zu Beziehungen,
 * Sexualaufklärung und Sexualgesundheit. KEINE medizinische Beratung —
 * im Zweifel ärztlichen Rat einholen. Quellen: allgemeine Gesundheits-
 * aufklärung (BZgA-/WHO-Prinzip). Jugendfrei formuliert; Erotik ist kein Ziel. */

export type IntimaLebensphase = "jugend" | "erwachsen" | "eltern" | "aelter";

export interface IntimaArtikel {
  id: string;
  titel: string;
  kurz: string;               // Teaser
  absaetze: string[];         // sachliche Erklärung
  phasen: IntimaLebensphase[];
  tipp?: string;
}

export interface IntimaThema {
  id: string;
  icon: string;
  titel: string;
  unterzeile: string;
  artikel: IntimaArtikel[];
}

export const THEMEN: IntimaThema[] = [
  {
    id: "beziehungen",
    icon: "❤️",
    titel: "Beziehungen",
    unterzeile: "Kommunikation, Vertrauen, Grenzen, emotionale Intelligenz",
    artikel: [
      {
        id: "bez-kommunikation",
        titel: "Gute Kommunikation",
        kurz: "Zuhören, Ich-Botschaften und ehrliches Nachfragen.",
        phasen: ["jugend", "erwachsen", "eltern", "aelter"],
        absaetze: [
          "Kommunikation ist das Fundament jeder Beziehung. Wichtig ist aktives Zuhören: die andere Person ausreden lassen und in eigenen Worten zusammenfassen, was angekommen ist.",
          "Ich-Botschaften (Sätze wie: ich fühle mich übergangen, wenn …) wirken weniger vorwurfsvoll als Du-Botschaften und halten das Gespräch offen.",
          "Regelmäßige, ruhige Gespräche über Bedürfnisse und Erwartungen beugen Missverständnissen vor. Kein Thema ist zu klein, wenn es einem der Beteiligten wichtig ist.",
        ],
        tipp: "Feste Gesprächszeit ohne Handy hilft, ehrlich im Kontakt zu bleiben.",
      },
      {
        id: "bez-vertrauen",
        titel: "Vertrauen aufbauen",
        kurz: "Verlässlichkeit, Ehrlichkeit und Zeit.",
        phasen: ["erwachsen", "eltern", "aelter"],
        absaetze: [
          "Vertrauen entsteht durch Verlässlichkeit über Zeit: Gesagtes einhalten, ehrlich sein, auch wenn es unangenehm ist.",
          "Nach einem Vertrauensbruch braucht es Transparenz, Geduld und oft Unterstützung von außen. Vertrauen lässt sich reparieren, aber nicht erzwingen.",
        ],
      },
      {
        id: "bez-grenzen",
        titel: "Grenzen setzen & Konsens",
        kurz: "Ein klares Ja, ein klares Nein — jederzeit.",
        phasen: ["jugend", "erwachsen"],
        absaetze: [
          "Jeder Mensch hat das Recht auf eigene Grenzen. Diese zu benennen ist kein Zeichen von Ablehnung, sondern von Selbstachtung.",
          "Konsens bedeutet: freiwilliges, informiertes und jederzeit widerrufbares Einverständnis aller Beteiligten. Ein Nein oder ein Zögern ist immer zu respektieren.",
          "Druck, Überredung oder das Ausnutzen von Abhängigkeit sind kein Konsens. Im Zweifel gilt: nachfragen statt annehmen.",
        ],
        tipp: "Grenzen dürfen sich ändern — was gestern okay war, muss es heute nicht sein.",
      },
      {
        id: "bez-konflikte",
        titel: "Konflikte lösen",
        kurz: "Streiten, ohne zu verletzen.",
        phasen: ["erwachsen", "eltern", "aelter"],
        absaetze: [
          "Konflikte gehören zu jeder Beziehung. Entscheidend ist die Art: beim Thema bleiben, nicht verallgemeinern, keine Beleidigungen.",
          "Eine kurze Pause bei starker Erregung verhindert, dass Dinge gesagt werden, die man bereut. Danach das Gespräch bewusst wieder aufnehmen.",
        ],
      },
    ],
  },
  {
    id: "aufklaerung",
    icon: "🧠",
    titel: "Sexualaufklärung",
    unterzeile: "Körper, Pubertät, Zyklus, Verhütung, Fakten statt Mythen",
    artikel: [
      {
        id: "auf-pubertaet",
        titel: "Pubertät & Hormone",
        kurz: "Warum sich Körper und Gefühle verändern.",
        phasen: ["jugend"],
        absaetze: [
          "In der Pubertät stellt der Körper auf das Erwachsenwerden um. Hormone steuern Wachstum, Körperbehaarung, Stimme und die Entwicklung der Geschlechtsorgane.",
          "Auch Stimmungen schwanken stärker — das ist normal. Jeder Mensch entwickelt sich in eigenem Tempo; Vergleiche mit anderen führen oft in die Irre.",
        ],
      },
      {
        id: "auf-zyklus",
        titel: "Menstruationszyklus",
        kurz: "Der monatliche Ablauf, einfach erklärt.",
        phasen: ["jugend", "erwachsen"],
        absaetze: [
          "Der Zyklus dauert im Schnitt etwa 28 Tage, kann aber individuell kürzer oder länger sein. Er bereitet den Körper auf eine mögliche Schwangerschaft vor.",
          "Zur Zyklusmitte findet der Eisprung statt — die fruchtbarste Phase. Kommt es nicht zur Befruchtung, folgt die Menstruation.",
          "Zyklus-Beschwerden sind häufig; starke Schmerzen sollten ärztlich abgeklärt werden.",
        ],
        tipp: "Einen Zyklus zu beobachten hilft, den eigenen Körper besser zu verstehen.",
      },
      {
        id: "auf-verhuetung",
        titel: "Verhütung im Überblick",
        kurz: "Methoden, Wirkung und Schutz vor Infektionen.",
        phasen: ["jugend", "erwachsen"],
        absaetze: [
          "Es gibt hormonelle (z. B. die Pille), mechanische (z. B. das Kondom) und weitere Methoden. Sie unterscheiden sich in Sicherheit, Anwendung und Nebenwirkungen.",
          "Nur das Kondom schützt zugleich vor vielen sexuell übertragbaren Infektionen. Welche Methode passt, hängt von Gesundheit und Lebenssituation ab — dazu berät ärztliches Fachpersonal.",
        ],
        tipp: "Verhütung ist gemeinsame Verantwortung, nicht die eines Einzelnen.",
      },
      {
        id: "auf-mythen",
        titel: "Mythen & Fakten",
        kurz: "Verbreitete Irrtümer richtiggestellt.",
        phasen: ["jugend", "erwachsen"],
        absaetze: [
          "Mythos: Beim ersten Mal kann nichts passieren. Fakt: Eine Schwangerschaft ist auch beim ersten Mal möglich.",
          "Mythos: Man merkt eine Infektion immer. Fakt: Viele Infektionen verlaufen ohne Symptome — regelmäßige Tests sind wichtig.",
        ],
      },
    ],
  },
  {
    id: "gesundheit",
    icon: "💖",
    titel: "Sexualgesundheit",
    unterzeile: "Prävention, Vorsorge, Hygiene, Warnzeichen",
    artikel: [
      {
        id: "ges-sti",
        titel: "Infektionen verstehen & vorbeugen",
        kurz: "Sexuell übertragbare Infektionen erkennen und vermeiden.",
        phasen: ["jugend", "erwachsen"],
        absaetze: [
          "Sexuell übertragbare Infektionen werden beim Sex übertragen. Viele sind gut behandelbar, manche vermeidbar durch Impfung (z. B. gegen HPV oder Hepatitis B).",
          "Kondome senken das Risiko deutlich. Bei wechselnden Partnerschaften sind regelmäßige Tests sinnvoll — auch ohne Beschwerden.",
        ],
        tipp: "Ein Test ist Routine und nichts, wofür man sich schämen müsste.",
      },
      {
        id: "ges-vorsorge",
        titel: "Vorsorge & Arztbesuche",
        kurz: "Wann ein Check-up sinnvoll ist.",
        phasen: ["erwachsen", "eltern", "aelter"],
        absaetze: [
          "Regelmäßige Vorsorge hilft, Erkrankungen früh zu erkennen. Welche Untersuchungen wann sinnvoll sind, hängt von Alter und Geschlecht ab.",
          "Ärztliche Gespräche sind vertraulich. Fragen zu Sexualität und Gesundheit gehören ausdrücklich dazu.",
        ],
      },
      {
        id: "ges-warnzeichen",
        titel: "Warnzeichen ernst nehmen",
        kurz: "Wann man ärztlichen Rat suchen sollte.",
        phasen: ["jugend", "erwachsen", "eltern", "aelter"],
        absaetze: [
          "Anhaltende Schmerzen, ungewöhnlicher Ausfluss, Juckreiz, Brennen oder Auffälligkeiten der Haut sollten ärztlich abgeklärt werden.",
          "Auch anhaltende seelische Belastung rund um Sexualität oder Beziehung ist ein guter Grund, Unterstützung zu suchen.",
        ],
        tipp: "Früh nachfragen ist immer besser als abwarten.",
      },
    ],
  },
];

/** Alle Artikel flach — für Fortschritt/Zählung. */
export const ALLE_ARTIKEL: IntimaArtikel[] = THEMEN.flatMap((t) => t.artikel);

/* ===== Quiz je Thema (Wissenscheck, sachlich) ===== */
export interface IntimaQuizFrage {
  frage: string;
  optionen: string[];
  richtig: number;
}
export const QUIZ: Record<string, IntimaQuizFrage[]> = {
  beziehungen: [
    { frage: "Was kennzeichnet Konsens?", optionen: ["Einmalige Zustimmung für immer", "Freiwillig, informiert und jederzeit widerrufbar", "Schweigen als Zustimmung"], richtig: 1 },
    { frage: "Was ist eine Ich-Botschaft?", optionen: ["Ein Vorwurf wie: du machst immer alles falsch", "Eine Aussage über das eigene Gefühl, etwa: ich fühle mich übergangen", "Eine Verallgemeinerung wie: alle finden das komisch"], richtig: 1 },
    { frage: "Wie hilft eine kurze Pause im Streit?", optionen: ["Sie beendet die Beziehung", "Sie senkt die Erregung, damit man sachlich weiterreden kann", "Sie zeigt Desinteresse"], richtig: 1 },
  ],
  aufklaerung: [
    { frage: "Kann beim ersten Mal eine Schwangerschaft entstehen?", optionen: ["Nein, nie", "Ja, das ist möglich", "Nur mit Hormonen"], richtig: 1 },
    { frage: "Welche Methode schützt zugleich vor vielen Infektionen?", optionen: ["Die Pille", "Das Kondom", "Zyklus-Beobachtung"], richtig: 1 },
    { frage: "Wie lang ist ein Zyklus im Durchschnitt?", optionen: ["Etwa 28 Tage", "Genau 30 Tage bei allen", "Immer 14 Tage"], richtig: 0 },
  ],
  gesundheit: [
    { frage: "Verlaufen Infektionen immer mit Symptomen?", optionen: ["Ja, immer spürbar", "Nein, viele verlaufen ohne Symptome", "Nur im Winter"], richtig: 1 },
    { frage: "Gegen welche Infektionen gibt es u. a. eine Impfung?", optionen: ["HPV und Hepatitis B", "Gegen keine", "Nur gegen Erkältung"], richtig: 0 },
    { frage: "Was tun bei anhaltenden Beschwerden?", optionen: ["Abwarten und hoffen", "Ärztlich abklären lassen", "Im Internet selbst diagnostizieren"], richtig: 1 },
  ],
};

/* ===== Glossar / Begriffslexikon ===== */
export const GLOSSAR: { begriff: string; erklaerung: string }[] = [
  { begriff: "Konsens", erklaerung: "Freiwilliges, informiertes und jederzeit widerrufbares Einverständnis aller Beteiligten." },
  { begriff: "STI", erklaerung: "Sexuell übertragbare Infektion (englisch: sexually transmitted infection)." },
  { begriff: "Verhütung", erklaerung: "Methoden, um eine ungewollte Schwangerschaft zu vermeiden." },
  { begriff: "Eisprung", erklaerung: "Freisetzung einer Eizelle etwa zur Zyklusmitte — die fruchtbarste Phase." },
  { begriff: "HPV", erklaerung: "Humane Papillomviren; gegen bestimmte Typen gibt es eine Schutzimpfung." },
  { begriff: "Hormone", erklaerung: "Botenstoffe des Körpers, die u. a. Entwicklung und Zyklus steuern." },
  { begriff: "Prävention", erklaerung: "Vorbeugung, z. B. durch Schutzmaßnahmen, Impfung und Tests." },
  { begriff: "Vorsorge", erklaerung: "Regelmäßige Untersuchungen zur Früherkennung von Erkrankungen." },
  { begriff: "Emotionale Intelligenz", erklaerung: "Die Fähigkeit, eigene und fremde Gefühle wahrzunehmen und angemessen damit umzugehen." },
  { begriff: "Grenze", erklaerung: "Persönliche Linie dessen, was jemand möchte oder nicht — jederzeit veränderbar." },
];

/* ===== FAQ ===== */
export const FAQ: { frage: string; antwort: string }[] = [
  { frage: "Ist RED Intima ein Ersatz für ärztlichen Rat?", antwort: "Nein. Alle Inhalte dienen der Bildung. Bei Beschwerden oder Unsicherheit ist ärztlicher Rat der richtige Weg." },
  { frage: "Sind meine Notizen privat?", antwort: "Ja. Reflexionen bleiben lokal auf deinem Gerät, werden nie an eine KI gesendet und sind vom Datenexport ausgeschlossen — wie Tagebuch und Tresor." },
  { frage: "Warum eine Altersbestätigung?", antwort: "Der Bereich richtet sich an Erwachsene (18+). Die Bestätigung ist eine einfache Selbstauskunft, keine Ausweisprüfung." },
  { frage: "Enthält der Bereich explizite Inhalte?", antwort: "Nein. Der Fokus liegt auf sachlicher Aufklärung, Gesundheit und Beziehungen — nicht auf Erotik." },
];

/* ===== Beziehungskompass — Reflexionsfragen ===== */
export const REFLEXIONSFRAGEN: string[] = [
  "Was schätze ich in meinen wichtigsten Beziehungen am meisten?",
  "Wo fällt es mir schwer, meine Grenzen zu benennen — und warum?",
  "Wie zeige ich der anderen Person, dass ich wirklich zuhöre?",
  "Welches gemeinsame Ziel möchte ich in einer Beziehung verfolgen?",
  "Wie gehe ich mit Streit um — und was würde ich gern anders machen?",
  "Was brauche ich, um mich sicher und vertraut zu fühlen?",
  "Wann habe ich zuletzt ehrlich über meine Bedürfnisse gesprochen?",
  "Was bedeutet Vertrauen für mich ganz konkret?",
];

/* ===== Weltkarte-Vergleich (Fakten, allgemein) ===== */
export const WELTVERGLEICH: { thema: string; hinweis: string }[] = [
  { thema: "Schutzalter", hinweis: "Das gesetzliche Schutzalter unterscheidet sich je nach Land — informiere dich über die Regeln an deinem Wohnort." },
  { thema: "Gesundheitsversorgung", hinweis: "Zugang zu Beratung, Verhütung und Tests ist weltweit sehr unterschiedlich geregelt." },
  { thema: "Aufklärung in Schulen", hinweis: "Umfang und Inhalt der schulischen Aufklärung variieren stark zwischen Ländern." },
  { thema: "Familienmodelle", hinweis: "Es gibt viele gleichwertige Formen von Familie und Partnerschaft." },
];

export const PHASE_LABEL: Record<IntimaLebensphase, string> = {
  jugend: "Jugendliche",
  erwachsen: "Erwachsene",
  eltern: "Eltern",
  aelter: "Ältere Menschen",
};
