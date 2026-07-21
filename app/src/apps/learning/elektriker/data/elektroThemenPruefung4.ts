import type { ElThema, ElUebung } from "./elektrikerData";

/* ============================================================
 * ⚡ Elektriker-Themen — Prüfungs-Training 4 (2026-07-21):
 * Elektronik-Grundlagen · Erste Hilfe & Arbeitssicherheit. Vierte
 * Prüfungs-Welle, eigene Datei nach REGEL 33; Merge in elektrikerData.ts
 * + elektroQuiz.ts. CH-Kontext. Keine erfundenen Normwerte.
 * Fragetexte ohne typografische Anführungszeichen (String-Bruch-Prävention).
 * ============================================================ */

export const EL_THEMEN_PRUEFUNG4: ElThema[] = [
  {
    id: "pruefung_elektronik", ico: "🔬", titel: "Prüfungs-Mix: Elektronik", farbe: "#7d6fc9",
    erkl: "Grundbauteile der Elektronik: Diode, LED, Transistor, Kondensator und Spule, dazu Gleichrichtung und Widerstands-Farbcode — das elektronische Basiswissen für die Prüfung.",
    formeln: ["Kondensator: Q = C · U", "Diode leitet nur in Durchlassrichtung"],
    bsp: "Eine LED braucht einen Vorwiderstand: Er begrenzt den Strom, sonst wird die LED zerstört.",
    fakten: [
      "Die Diode leitet den Strom nur in eine Richtung (Durchlassrichtung)",
      "Ein Kondensator speichert Ladung und blockiert Gleichstrom im eingeschwungenen Zustand",
      "Der Transistor kann verstärken oder schalten",
      "Ein Brückengleichrichter macht aus Wechsel- Gleichspannung",
      "Der Widerstands-Farbcode codiert Wert und Toleranz über Farbringe",
    ],
    uebung: { frage: "In welche Richtung leitet eine Diode?", antworten: ["In beide Richtungen", "Nur in Durchlassrichtung", "Nur bei Wechselstrom", "Gar nicht"], richtig: 1, erkl: "Die Diode leitet nur in Durchlassrichtung (Anode +, Kathode −); in Sperrrichtung sperrt sie." },
  },
  {
    id: "pruefung_ersthilfe", ico: "🚑", titel: "Prüfungs-Mix: Erste Hilfe & Sicherheit", farbe: "#dd7f6e",
    erkl: "Verhalten bei einem Stromunfall, persönliche Schutzausrüstung (PSA), Gefahren durch Lichtbogen und die richtige Rettungskette — lebenswichtiges Prüfungswissen.",
    formeln: ["Rettungskette: Absichern → Notruf → Erste Hilfe", "Notruf Schweiz: 144 (Sanität)"],
    bsp: "Bei einem Stromunfall zuerst den Strom abschalten (nie die Person direkt berühren), dann Notruf und Erste Hilfe.",
    fakten: [
      "Zuerst freischalten/Strom unterbrechen, dann helfen — Selbstschutz geht vor",
      "Verunfallte Person nicht berühren, solange sie noch unter Spannung steht",
      "Notruf Sanität in der Schweiz: 144",
      "Ein Lichtbogen kann schwere Verbrennungen verursachen — PSA tragen",
      "Nach Stromdurchfluss ärztlich abklären lassen (Herzrhythmus kann gestört sein)",
    ],
    uebung: { frage: "Was ist bei einem Stromunfall das ALLERERSTE?", antworten: ["Die Person sofort anfassen und wegziehen", "Den Strom abschalten / die Person spannungsfrei machen", "Ein Foto machen", "Warten, bis Hilfe kommt"], richtig: 1, erkl: "Erst den Strom unterbrechen bzw. die Person spannungsfrei machen — sonst wird der Helfer selbst zum zweiten Opfer." },
  },
];

export const ELEKTRO_QUIZ_PRUEFUNG4: Record<string, ElUebung[]> = {
  pruefung_elektronik: [
    { frage: "Wozu dient ein Vorwiderstand bei einer LED?", antworten: ["Zur Farbänderung", "Zur Begrenzung des Stroms", "Zur Spannungserhöhung", "Als Sicherung gegen Wasser"], richtig: 1, erkl: "Ohne Vorwiderstand fliesst zu viel Strom durch die LED — sie würde durchbrennen. Der Widerstand begrenzt den Strom." },
    { frage: "Was speichert ein Kondensator?", antworten: ["Strom als Bewegung", "Elektrische Ladung/Energie im elektrischen Feld", "Wärme", "Licht"], richtig: 1, erkl: "Der Kondensator speichert Ladung in seinem elektrischen Feld; die Ladung ist Q = C · U." },
    { frage: "Was macht ein Brückengleichrichter?", antworten: ["Gleichspannung in Wechselspannung", "Wechselspannung in Gleichspannung", "Spannung erhöhen", "Strom messen"], richtig: 1, erkl: "Vier Dioden in Brückenschaltung machen aus Wechsel- eine pulsierende Gleichspannung." },
    { frage: "Welche zwei Grundfunktionen hat ein Transistor?", antworten: ["Speichern und Leuchten", "Verstärken und Schalten", "Messen und Heizen", "Kühlen und Filtern"], richtig: 1, erkl: "Der Transistor kann Signale verstärken oder als elektronischer Schalter wirken." },
    { frage: "Was bedeutet die Abkürzung LED?", antworten: ["Licht-Entlade-Diode", "Leuchtdiode (Light Emitting Diode)", "Lade-Element-Diode", "Linear-Elektronik-Detektor"], richtig: 1, erkl: "LED = Light Emitting Diode, eine Diode, die in Durchlassrichtung Licht abgibt." },
    { frage: "Was zeigt der Farbcode auf einem Widerstand an?", antworten: ["Die Temperatur", "Widerstandswert und Toleranz", "Die Spannung", "Den Hersteller"], richtig: 1, erkl: "Über die Farbringe werden Ziffern, Multiplikator und Toleranz des Widerstands codiert." },
    { frage: "Wie verhält sich ein Kondensator gegenüber reinem Gleichstrom im eingeschwungenen Zustand?", antworten: ["Er leitet ihn voll", "Er sperrt ihn (kein Dauerstrom)", "Er verstärkt ihn", "Er wandelt ihn in AC"], richtig: 1, erkl: "Nach dem Aufladen fliesst kein Gleichstrom mehr durch den Kondensator — er sperrt DC im eingeschwungenen Zustand." },
    { frage: "Woran erkennt man die Kathode einer LED oft?", antworten: ["Am längeren Bein", "Am kürzeren Bein / abgeflachte Seite", "An der roten Farbe", "Gar nicht"], richtig: 1, erkl: "Das kürzere Bein (und die abgeflachte Gehäuseseite) markiert die Kathode (Minus)." },
    { frage: "Was ist die Aufgabe einer Freilaufdiode an einer Spule/Relais?", antworten: ["Mehr Licht", "Schutz vor Spannungsspitzen beim Abschalten", "Stromerhöhung", "Kühlung"], richtig: 1, erkl: "Beim Abschalten induziert die Spule eine hohe Gegenspannung — die Freilaufdiode leitet diese ab und schützt die Elektronik." },
    { frage: "Was ist ein Halbleiter?", antworten: ["Ein perfekter Leiter", "Ein Material zwischen Leiter und Isolator (z. B. Silizium)", "Ein Isolator", "Ein Metall"], richtig: 1, erkl: "Halbleiter wie Silizium leiten je nach Dotierung/Bedingungen mal besser, mal schlechter — Basis von Dioden und Transistoren." },
    { frage: "Wozu dient ein Glättungskondensator nach dem Gleichrichter?", antworten: ["Zur Farbgebung", "Zum Glätten der pulsierenden Gleichspannung", "Zur Stromerhöhung", "Als Sicherung"], richtig: 1, erkl: "Der Kondensator puffert und glättet die Welligkeit der gleichgerichteten Spannung zu einer ruhigeren Gleichspannung." },
    { frage: "Welches Bauteil ändert seinen Widerstand mit der Temperatur (Sensor)?", antworten: ["Ein normaler Festwiderstand", "Ein NTC/PTC-Widerstand", "Eine Diode", "Ein Kondensator"], richtig: 1, erkl: "NTC (heiss = kleiner) und PTC (heiss = grösser) sind temperaturabhängige Widerstände, oft als Sensoren genutzt." },
    { frage: "Warum darf man einen geladenen Kondensator nicht sorglos berühren?", antworten: ["Er ist heiss", "Er kann noch gefährliche Spannung führen", "Er ist magnetisch", "Er ist zerbrechlich"], richtig: 1, erkl: "Ein Kondensator hält seine Ladung auch nach dem Abschalten — er kann einen Schlag geben, deshalb vorher entladen." },
  ],
  pruefung_ersthilfe: [
    { frage: "Was ist bei einem Stromunfall das Allererste?", antworten: ["Die Person anfassen und wegziehen", "Den Strom abschalten / spannungsfrei machen", "Ein Foto machen", "Nichts tun"], richtig: 1, erkl: "Zuerst den Strom unterbrechen — sonst gerät der Helfer selbst unter Spannung." },
    { frage: "Welche Notrufnummer ruft man in der Schweiz für die Sanität?", antworten: ["117", "118", "144", "112 nur im Ausland"], richtig: 2, erkl: "144 ist die Sanitätsnotrufnummer in der Schweiz (112 funktioniert ebenfalls als europäischer Notruf)." },
    { frage: "Wie lautet die Grundreihenfolge der Rettungskette?", antworten: ["Erste Hilfe, Notruf, Absichern", "Absichern, Notruf, Erste Hilfe", "Foto, Notruf, Warten", "Nur Notruf"], richtig: 1, erkl: "Zuerst die Unfallstelle absichern (Selbstschutz), dann Notruf, dann Erste Hilfe leisten." },
    { frage: "Warum darf man eine unter Spannung stehende Person nicht direkt berühren?", antworten: ["Aus Höflichkeit", "Man würde selbst einen Stromschlag bekommen", "Wegen der Farbe", "Das ist erlaubt"], richtig: 1, erkl: "Solange die Person unter Spannung steht, überträgt sich der Strom auf den Helfer — erst spannungsfrei machen." },
    { frage: "Welche Gefahr geht von einem Lichtbogen aus?", antworten: ["Nur Lärm", "Schwere Verbrennungen und Blendung", "Nur ein Geruch", "Keine"], richtig: 1, erkl: "Ein Lichtbogen erreicht sehr hohe Temperaturen und kann schwere Verbrennungen und Augenschäden verursachen — PSA tragen." },
    { frage: "Was gehört zur persönlichen Schutzausrüstung (PSA) beim Elektriker?", antworten: ["Nur Sonnenbrille", "Isolierende/geeignete Handschuhe, Schutzbrille, passende Kleidung/Schuhe", "Nur Handschuhe aus Stoff", "Gar nichts"], richtig: 1, erkl: "Je nach Arbeit gehören isolierende Handschuhe, Schutzbrille, flammhemmende Kleidung und Sicherheitsschuhe zur PSA." },
    { frage: "Warum sollte man nach einem Stromdurchfluss ärztlich abklären lassen?", antworten: ["Wegen der Kosten", "Der Herzrhythmus kann auch später noch gestört sein", "Aus Neugier", "Nur bei sichtbaren Wunden"], richtig: 1, erkl: "Strom über den Körper kann den Herzrhythmus stören — Beschwerden können verzögert auftreten, deshalb ärztliche Kontrolle." },
    { frage: "Was tut man, wenn eine Person nach Stromschlag bewusstlos ist und nicht normal atmet?", antworten: ["Warten", "Notruf 144 und mit Herz-Lungen-Wiederbelebung beginnen", "Wasser geben", "Aufsetzen und beruhigen"], richtig: 1, erkl: "Bei fehlender normaler Atmung sofort Notruf und mit der Reanimation (Herzdruckmassage) beginnen." },
    { frage: "Welche Sicherheitsregel schützt vor unbeabsichtigtem Wiedereinschalten?", antworten: ["Erden", "Gegen Wiedereinschalten sichern (z. B. Schloss/Schild)", "Abdecken", "Messen"], richtig: 1, erkl: "Nach dem Freischalten wird gegen Wiedereinschalten gesichert — z. B. mit Sperrschloss und Warnschild." },
    { frage: "Was ist bei Bränden an elektrischen Anlagen zuerst zu tun?", antworten: ["Mit Wasser löschen", "Wenn möglich Anlage freischalten und geeigneten Löscher verwenden", "Wegrennen und nichts melden", "Mit der Hand ausschlagen"], richtig: 1, erkl: "Elektrobrände nie mit Wasser löschen (Stromschlag) — wenn möglich freischalten und einen für Elektro geeigneten Löscher nutzen." },
    { frage: "Warum ist Selbstschutz bei der Ersten Hilfe so wichtig?", antworten: ["Damit es schneller geht", "Ein verletzter Helfer kann niemandem mehr helfen", "Wegen der Optik", "Das ist nicht wichtig"], richtig: 1, erkl: "Nur ein unverletzter Helfer kann wirksam helfen — deshalb immer zuerst die eigene Sicherheit gewährleisten." },
    { frage: "Was bedeutet es, die Unfallstelle abzusichern?", antworten: ["Fotografieren", "Gefahr für alle Beteiligten beseitigen/eingrenzen (z. B. Strom weg, Bereich sperren)", "Weggehen", "Nur den Notruf wählen"], richtig: 1, erkl: "Absichern heisst, weitere Gefahren zu verhindern — Strom abschalten, Bereich sichern, damit niemand weiter gefährdet wird." },
    { frage: "Wie hilft man einer ansprechbaren Person mit leichter Strommarke an der Hand?", antworten: ["Salbe drauf und weiterarbeiten lassen", "Beruhigen, Wunde steril bedecken und ärztlich abklären lassen", "Ignorieren", "Sofort bewegen verbieten"], richtig: 1, erkl: "Auch kleine Strommarken ärztlich abklären lassen, da innere Schäden/Herzprobleme möglich sind; Wunde steril bedecken." },
  ],
};
