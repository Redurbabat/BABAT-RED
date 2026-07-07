/* 🎯 Szenario-Kampagnen (Vision 2.0, Säule 5 — Real World Learning):
 * geführte Lernreisen durch echte Alltagssituationen auf Kurmancî.
 * Jede Etappe: Schlüsselwörter (mit Übersetzung), eine Sprech-Aufgabe für
 * den RED-Lexis-Chat und ein Mini-Check. Kuratiert v1 — Korrekturen willkommen. */

export type KampagnenWort = { w: string; ue: string };
export type KampagnenEtappe = {
  titel: string;
  ziel: string;
  woerter: KampagnenWort[];
  aufgabe: string;
};
export type Kampagne = { id: string; ico: string; titel: string; ort: string; etappen: KampagnenEtappe[] };

export const KAMPAGNEN: Kampagne[] = [
  {
    id: "markt", ico: "🛒", titel: "Auf dem Markt", ort: "Bazar",
    etappen: [
      { titel: "Begrüßung & Fragen", ziel: "Höflich ankommen und nach Ware fragen",
        woerter: [{ w: "bazar", ue: "Markt" }, { w: "firotin", ue: "verkaufen" }, { w: "kirîn", ue: "kaufen" }, { w: "çend", ue: "wie viel" }],
        aufgabe: "Begrüße den Händler und frage, was er heute Frisches hat." },
      { titel: "Preise verhandeln", ziel: "Nach dem Preis fragen und handeln",
        woerter: [{ w: "biha", ue: "Preis / teuer" }, { w: "erzan", ue: "billig" }, { w: "pere", ue: "Geld" }, { w: "kêm", ue: "wenig" }],
        aufgabe: "Frage nach dem Preis für Tomaten und handle ihn freundlich herunter." },
      { titel: "Einkauf abschließen", ziel: "Bezahlen und sich verabschieden",
        woerter: [{ w: "sêv", ue: "Apfel" }, { w: "nan", ue: "Brot" }, { w: "spas", ue: "danke" }, { w: "bi xatirê te", ue: "auf Wiedersehen" }],
        aufgabe: "Kaufe Äpfel und Brot, bedanke dich und verabschiede dich." },
    ],
  },
  {
    id: "arzt", ico: "🏥", titel: "Beim Arzt", ort: "Nexweşxane",
    etappen: [
      { titel: "Termin & Anmeldung", ziel: "Sagen, warum du da bist",
        woerter: [{ w: "bijîşk", ue: "Arzt" }, { w: "nexweş", ue: "krank" }, { w: "dem", ue: "Zeit / Termin" }, { w: "alîkarî", ue: "Hilfe" }],
        aufgabe: "Melde dich an und sag, dass du dich seit gestern krank fühlst." },
      { titel: "Beschwerden beschreiben", ziel: "Schmerzen und Symptome benennen",
        woerter: [{ w: "êş", ue: "Schmerz" }, { w: "ser", ue: "Kopf" }, { w: "zik", ue: "Bauch" }, { w: "ta", ue: "Fieber" }],
        aufgabe: "Beschreibe dem Arzt deine Kopf- und Bauchschmerzen." },
      { titel: "Behandlung verstehen", ziel: "Anweisungen und Medikamente verstehen",
        woerter: [{ w: "derman", ue: "Medikament" }, { w: "roj", ue: "Tag" }, { w: "vexwarin", ue: "trinken/einnehmen" }, { w: "baş", ue: "gut" }],
        aufgabe: "Frage, wie oft am Tag du das Medikament nehmen sollst." },
    ],
  },
  {
    id: "behoerde", ico: "🏛", titel: "Auf der Behörde", ort: "Daîre",
    etappen: [
      { titel: "Anliegen vortragen", ziel: "Sagen, welches Dokument du brauchst",
        woerter: [{ w: "belge", ue: "Dokument" }, { w: "nav", ue: "Name" }, { w: "navnîşan", ue: "Adresse" }, { w: "pêwîst", ue: "nötig" }],
        aufgabe: "Erkläre am Schalter, dass du ein Dokument brauchst, und nenne Name und Adresse." },
      { titel: "Formular ausfüllen", ziel: "Nachfragen, wenn etwas unklar ist",
        woerter: [{ w: "nivîsîn", ue: "schreiben" }, { w: "pirs", ue: "Frage" }, { w: "jêr", ue: "unten" }, { w: "îmze", ue: "Unterschrift" }],
        aufgabe: "Frage, wo du unterschreiben musst und was in Zeile 3 gemeint ist." },
      { titel: "Abschluss & Dank", ziel: "Nach der Wartezeit fragen und danken",
        woerter: [{ w: "sibe", ue: "morgen" }, { w: "hefte", ue: "Woche" }, { w: "amade", ue: "fertig/bereit" }, { w: "gelek spas", ue: "vielen Dank" }],
        aufgabe: "Frage, wann das Dokument fertig ist, und bedanke dich." },
    ],
  },
];
