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
  {
    id: "anatomie",
    icon: "🫀",
    titel: "Körper & Anatomie",
    unterzeile: "Geschlechtsorgane, Zyklus-Anatomie, Fakten sachlich erklärt",
    artikel: [
      {
        id: "ana-weiblich",
        titel: "Weibliche Anatomie (Grundlagen)",
        kurz: "Eierstöcke, Gebärmutter, Zyklus — sachlich erklärt.",
        phasen: ["jugend", "erwachsen"],
        absaetze: [
          "Zu den inneren Geschlechtsorganen zählen Eierstöcke, Eileiter, Gebärmutter und Scheide. Die Eierstöcke bilden Eizellen und Hormone (Östrogen, Progesteron).",
          "Zur Zyklusmitte reift eine Eizelle heran und wird beim Eisprung freigesetzt. Die Gebärmutterschleimhaut baut sich auf und wird bei ausbleibender Befruchtung mit der Menstruation abgestoßen.",
          "Anatomie ist von Mensch zu Mensch verschieden — es gibt kein „normales“ Aussehen. Wissen über den eigenen Körper stärkt Selbstbestimmung und Gesundheit.",
        ],
        tipp: "Der eigene Körper ist kein Tabu — ihn zu kennen ist ein Teil der Gesundheit.",
      },
      {
        id: "ana-maennlich",
        titel: "Männliche Anatomie (Grundlagen)",
        kurz: "Hoden, Samenwege, Hormone — sachlich erklärt.",
        phasen: ["jugend", "erwachsen"],
        absaetze: [
          "Zu den männlichen Geschlechtsorganen gehören Hoden, Nebenhoden, Samenleiter und Penis. In den Hoden werden Spermien und das Hormon Testosteron gebildet.",
          "Die Spermienbildung beginnt in der Pubertät und läuft danach fortlaufend. Testosteron steuert u. a. Muskelaufbau, Stimme und Körperbehaarung.",
          "Auch hier gilt: Form und Größe variieren stark und sagen nichts über Gesundheit oder Fähigkeiten aus.",
        ],
      },
      {
        id: "ana-vielfalt",
        titel: "Vielfalt & Körperbild",
        kurz: "Kein Körper gleicht dem anderen — und das ist normal.",
        phasen: ["jugend", "erwachsen", "eltern"],
        absaetze: [
          "Menschen unterscheiden sich in Körperbau, Entwicklungstempo und Merkmalen. Auch geschlechtliche Vielfalt (u. a. intergeschlechtliche Menschen) gehört zur menschlichen Wirklichkeit.",
          "Idealbilder aus Medien und Werbung sind oft bearbeitet und nicht die Realität. Ein gesundes Körperbild bedeutet, den eigenen Körper zu respektieren statt ihn zu vergleichen.",
        ],
        tipp: "Vergleiche mit bearbeiteten Bildern schaden dem Selbstwert — Realität ist vielfältig.",
      },
    ],
  },
  {
    id: "hormone",
    icon: "⚗️",
    titel: "Hormone & Pubertät",
    unterzeile: "Botenstoffe, Entwicklung, Stimmungen verstehen",
    artikel: [
      {
        id: "hor-was",
        titel: "Was Hormone tun",
        kurz: "Botenstoffe, die Körper und Gefühle steuern.",
        phasen: ["jugend", "erwachsen"],
        absaetze: [
          "Hormone sind Botenstoffe, die über das Blut wirken und viele Vorgänge steuern: Wachstum, Zyklus, Schlaf, Appetit und Stimmung.",
          "In der Pubertät steigen Geschlechtshormone (Östrogen, Testosteron) stark an und lösen die körperliche Entwicklung aus. Das erklärt auch, warum Gefühle in dieser Zeit intensiver schwanken können.",
        ],
      },
      {
        id: "hor-pubertaet",
        titel: "Pubertät im Verlauf",
        kurz: "Was wann passiert — in eigenem Tempo.",
        phasen: ["jugend", "eltern"],
        absaetze: [
          "Die Pubertät verläuft in Etappen über mehrere Jahre und beginnt bei jedem Menschen zu unterschiedlicher Zeit. Ein früher oder später Start ist meist völlig normal.",
          "Typische Veränderungen sind Wachstumsschübe, Körperbehaarung, Brustentwicklung bzw. Stimmbruch, erste Menstruation bzw. erster Samenerguss und eine sich verändernde Haut.",
        ],
        tipp: "Es gibt kein „zu früh“ oder „zu spät“ — Entwicklung hat viele normale Tempi.",
      },
      {
        id: "hor-stimmung",
        titel: "Stimmung & seelisches Gleichgewicht",
        kurz: "Gefühlsschwankungen einordnen.",
        phasen: ["jugend", "erwachsen"],
        absaetze: [
          "Hormonelle Umstellungen können Stimmung, Antrieb und Schlaf beeinflussen — etwa in der Pubertät, im Zyklusverlauf oder in den Wechseljahren.",
          "Bewegung, Schlaf, soziale Kontakte und Gespräche helfen dem Gleichgewicht. Bei anhaltender Niedergeschlagenheit ist Unterstützung sinnvoll — das ist ein Zeichen von Stärke, nicht von Schwäche.",
        ],
      },
    ],
  },
  {
    id: "fortpflanzung",
    icon: "🌱",
    titel: "Fortpflanzung & Schwangerschaft",
    unterzeile: "Fruchtbarkeit, Befruchtung, Schwangerschaft, Geburt",
    artikel: [
      {
        id: "for-fruchtbarkeit",
        titel: "Fruchtbarkeit verstehen",
        kurz: "Wann eine Schwangerschaft möglich ist.",
        phasen: ["erwachsen"],
        absaetze: [
          "Eine Schwangerschaft kann entstehen, wenn eine Samenzelle eine Eizelle befruchtet. Die fruchtbaren Tage liegen rund um den Eisprung; Samenzellen können mehrere Tage überleben.",
          "Fruchtbarkeit verändert sich mit dem Alter und der Gesundheit beider Personen. Sie ist kein Dauerzustand und lässt sich nicht exakt vorhersagen — Zyklen schwanken.",
        ],
        tipp: "Zyklus-Wissen ersetzt keine sichere Verhütung, wenn keine Schwangerschaft gewünscht ist.",
      },
      {
        id: "for-schwangerschaft",
        titel: "Schwangerschaft im Überblick",
        kurz: "Neun Monate in drei Abschnitten.",
        phasen: ["erwachsen", "eltern"],
        absaetze: [
          "Eine Schwangerschaft dauert im Schnitt etwa 40 Wochen und wird in drei Trimester eingeteilt. In dieser Zeit entwickelt sich aus der befruchteten Eizelle ein Kind.",
          "Regelmäßige Vorsorge begleitet Schwangerschaft und Gesundheit. Ernährung, Verzicht auf Alkohol und Nikotin sowie ärztliche Begleitung sind wichtig.",
        ],
      },
      {
        id: "for-geburt",
        titel: "Geburt & danach",
        kurz: "Wie ein Kind zur Welt kommt.",
        phasen: ["erwachsen", "eltern"],
        absaetze: [
          "Die Geburt kann auf verschiedene Weise verlaufen; Fachpersonal begleitet sie. Nach der Geburt braucht der Körper Zeit zur Erholung.",
          "Auch die seelische Umstellung nach einer Geburt ist bedeutsam. Unterstützung durch Familie, Hebammen und ärztliches Fachpersonal ist normal und hilfreich.",
        ],
      },
    ],
  },
  {
    id: "verhuetung2",
    icon: "🛡️",
    titel: "Verhütung vertieft",
    unterzeile: "Methoden, Sicherheit, Notfallverhütung, gemeinsame Verantwortung",
    artikel: [
      {
        id: "ver-methoden",
        titel: "Methoden im Vergleich",
        kurz: "Hormonell, mechanisch, natürlich — Unterschiede.",
        phasen: ["jugend", "erwachsen"],
        absaetze: [
          "Verhütungsmethoden unterscheiden sich in Wirkprinzip, Sicherheit, Anwendung und Nebenwirkungen. Hormonelle Methoden (z. B. Pille, Hormonspirale), mechanische (z. B. Kondom, Kupferspirale) und natürliche Methoden (Zyklusbeobachtung).",
          "Die Sicherheit wird oft mit dem Pearl-Index angegeben: Je niedriger, desto sicherer. Anwendungsfehler senken die Sicherheit — die korrekte Nutzung ist entscheidend.",
        ],
        tipp: "Welche Methode passt, hängt von Gesundheit und Leben ab — ärztliche Beratung hilft bei der Wahl.",
      },
      {
        id: "ver-kondom",
        titel: "Kondom — doppelter Schutz",
        kurz: "Das einzige Mittel gegen Schwangerschaft UND viele Infektionen.",
        phasen: ["jugend", "erwachsen"],
        absaetze: [
          "Das Kondom schützt bei richtiger Anwendung zugleich vor einer ungewollten Schwangerschaft und vor vielen sexuell übertragbaren Infektionen.",
          "Wichtig sind Haltbarkeitsdatum, unbeschädigte Verpackung und korrektes Anwenden. Es lässt sich gut mit anderen Methoden kombinieren.",
        ],
      },
      {
        id: "ver-notfall",
        titel: "Notfallverhütung",
        kurz: "Wenn die Verhütung versagt hat.",
        phasen: ["erwachsen"],
        absaetze: [
          "Wenn ein Verhütungsmittel versagt hat oder keines verwendet wurde, gibt es Notfallverhütung. Sie wirkt umso besser, je früher sie nach dem Vorfall eingesetzt wird.",
          "Notfallverhütung ist kein Ersatz für regelmäßige Verhütung. In solchen Situationen berät eine Apotheke oder ärztliches Fachpersonal rasch und vertraulich.",
        ],
        tipp: "Bei Unsicherheit gilt: schnell handeln und Beratung suchen.",
      },
    ],
  },
  {
    id: "sti2",
    icon: "🧪",
    titel: "Sexualgesundheit vertieft",
    unterzeile: "Infektionen, Tests, Schutz, Verantwortung",
    artikel: [
      {
        id: "sti-haeufige",
        titel: "Häufige Infektionen",
        kurz: "Was es gibt und wie man vorbeugt.",
        phasen: ["erwachsen"],
        absaetze: [
          "Zu den häufigen sexuell übertragbaren Infektionen zählen u. a. Chlamydien, Tripper (Gonorrhö), HPV, Herpes, Syphilis und HIV. Viele sind gut behandelbar, wenn sie erkannt werden.",
          "Manche verlaufen lange ohne Symptome. Deshalb sind Schutz (z. B. Kondom) und regelmäßige Tests bei wechselnden Partnerschaften wichtig.",
        ],
      },
      {
        id: "sti-tests",
        titel: "Tests & Behandlung",
        kurz: "Ein Test ist Routine — kein Grund zur Scham.",
        phasen: ["erwachsen"],
        absaetze: [
          "Tests sind einfach, oft vertraulich und teils anonym möglich. Eine frühe Diagnose macht die Behandlung meist unkompliziert und schützt auch andere.",
          "Bei einer festgestellten Infektion sollten Partnerinnen und Partner informiert werden, damit sie sich ebenfalls testen lassen können.",
        ],
        tipp: "Regelmäßige Tests gehören zu einem verantwortungsvollen Umgang mit Sexualität.",
      },
      {
        id: "sti-impfung",
        titel: "Schutz durch Impfung",
        kurz: "Gegen manche Infektionen gibt es eine Impfung.",
        phasen: ["jugend", "erwachsen", "eltern"],
        absaetze: [
          "Gegen bestimmte Infektionen wie HPV und Hepatitis B gibt es Schutzimpfungen. Die HPV-Impfung wird oft schon im Jugendalter empfohlen.",
          "Welche Impfungen sinnvoll sind, klärt ärztliches Fachpersonal individuell.",
        ],
      },
    ],
  },
  {
    id: "consent",
    icon: "🤝",
    titel: "Consent & Sicherheit",
    unterzeile: "Einvernehmen, Respekt, Recht, Hilfe",
    artikel: [
      {
        id: "con-consent",
        titel: "Consent verstehen",
        kurz: "Nur ein klares, freiwilliges Ja zählt.",
        phasen: ["jugend", "erwachsen"],
        absaetze: [
          "Consent (Einvernehmen) bedeutet: alle Beteiligten stimmen freiwillig, informiert und ohne Druck zu — und können ihre Zustimmung jederzeit zurücknehmen.",
          "Schweigen, Zögern oder Passivität sind kein Ja. Wer unter Einfluss von Alkohol/Drogen steht oder schläft, kann nicht zustimmen. Im Zweifel gilt: nachfragen und respektieren.",
        ],
        tipp: "Ein Ja kann jederzeit wieder zu einem Nein werden — das ist immer zu respektieren.",
      },
      {
        id: "con-digital",
        titel: "Sicherheit im Digitalen",
        kurz: "Bilder, Daten und Grenzen online.",
        phasen: ["jugend", "erwachsen"],
        absaetze: [
          "Persönliche oder intime Bilder sollten nie unter Druck geteilt werden. Einmal verschickt, lässt sich ihre Verbreitung kaum kontrollieren.",
          "Das Weiterleiten intimer Bilder ohne Einverständnis ist ein Vertrauensbruch und vielerorts strafbar. Wer betroffen ist, sollte Hilfe suchen — das ist kein eigenes Verschulden.",
        ],
        tipp: "Kein Mensch schuldet jemandem Bilder — ein Nein braucht keine Begründung.",
      },
      {
        id: "con-hilfe",
        titel: "Grenzverletzungen & Hilfe",
        kurz: "Wo es Unterstützung gibt.",
        phasen: ["jugend", "erwachsen", "eltern", "aelter"],
        absaetze: [
          "Grenzüberschreitungen sind nie die Schuld der betroffenen Person. Es gibt vertrauliche Beratungsstellen, die zuhören und Wege aufzeigen.",
          "Sich anzuvertrauen — einer vertrauten Person oder einer Beratungsstelle — ist ein wichtiger erster Schritt. Niemand muss so etwas allein bewältigen.",
        ],
        tipp: "In akuter Gefahr gilt immer: sofort Notruf wählen und Sicherheit suchen.",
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
  anatomie: [
    { frage: "Wo werden Eizellen und weibliche Hormone gebildet?", optionen: ["In der Gebärmutter", "In den Eierstöcken", "In der Scheide"], richtig: 1 },
    { frage: "Wo werden Spermien gebildet?", optionen: ["In den Hoden", "In der Blase", "In den Nieren"], richtig: 0 },
    { frage: "Gibt es ein „normales“ Aussehen der Geschlechtsorgane?", optionen: ["Ja, nur eine Form ist normal", "Nein, Anatomie ist von Mensch zu Mensch verschieden", "Nur was in Medien gezeigt wird"], richtig: 1 },
  ],
  hormone: [
    { frage: "Was sind Hormone?", optionen: ["Muskelfasern", "Botenstoffe, die über das Blut wirken", "Knochenbestandteile"], richtig: 1 },
    { frage: "Wann beginnt die Pubertät?", optionen: ["Bei allen exakt gleich", "Zu unterschiedlicher Zeit, meist normal", "Immer mit genau 12 Jahren"], richtig: 1 },
    { frage: "Was hilft dem seelischen Gleichgewicht?", optionen: ["Schlaf, Bewegung, Gespräche", "Nur Abwarten", "Sich isolieren"], richtig: 0 },
  ],
  fortpflanzung: [
    { frage: "Wann liegen die fruchtbaren Tage?", optionen: ["Rund um den Eisprung", "Nur während der Menstruation", "Es gibt keine"], richtig: 0 },
    { frage: "Wie lange dauert eine Schwangerschaft im Schnitt?", optionen: ["Etwa 40 Wochen", "Genau 6 Monate", "Etwa 20 Wochen"], richtig: 0 },
    { frage: "Ersetzt Zyklus-Wissen eine sichere Verhütung?", optionen: ["Ja, vollständig", "Nein", "Nur im Sommer"], richtig: 1 },
  ],
  verhuetung2: [
    { frage: "Was gibt der Pearl-Index an?", optionen: ["Die Kosten einer Methode", "Die Sicherheit einer Verhütungsmethode", "Die Farbe der Verpackung"], richtig: 1 },
    { frage: "Welche Methode schützt zugleich vor vielen Infektionen?", optionen: ["Das Kondom", "Die Hormonspirale", "Zyklusbeobachtung"], richtig: 0 },
    { frage: "Was gilt für Notfallverhütung?", optionen: ["Sie ersetzt regelmäßige Verhütung", "Je früher, desto besser", "Sie wirkt immer 100 %"], richtig: 1 },
  ],
  sti2: [
    { frage: "Können Infektionen ohne Symptome verlaufen?", optionen: ["Nein, nie", "Ja, viele bleiben lange unbemerkt", "Nur bei Erkältung"], richtig: 1 },
    { frage: "Was ist bei einer festgestellten Infektion wichtig?", optionen: ["Nichts sagen", "Partnerinnen/Partner informieren", "Abwarten"], richtig: 1 },
    { frage: "Gegen welche Infektion wird oft im Jugendalter geimpft?", optionen: ["HPV", "Gegen keine", "Nur Grippe"], richtig: 0 },
  ],
  consent: [
    { frage: "Was zählt als Zustimmung?", optionen: ["Schweigen", "Ein freiwilliges, klares Ja", "Passivität"], richtig: 1 },
    { frage: "Kann jemand im Schlaf oder stark betrunken zustimmen?", optionen: ["Ja, immer", "Nein", "Nur mit Vertrag"], richtig: 1 },
    { frage: "Was gilt beim Teilen intimer Bilder ohne Einverständnis?", optionen: ["Völlig harmlos", "Ein Vertrauensbruch und vielerorts strafbar", "Pflicht in Beziehungen"], richtig: 1 },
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
