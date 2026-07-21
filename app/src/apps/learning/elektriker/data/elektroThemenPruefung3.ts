import type { ElThema, ElUebung } from "./elektrikerData";

/* ============================================================
 * ⚡ Elektriker-Themen — Prüfungs-Training 3 (2026-07-21):
 * Motoren & Antriebe · Vorschriften & Normen. Dritte Prüfungs-Welle,
 * eigene Datei nach REGEL 33; Merge in elektrikerData.ts + elektroQuiz.ts.
 * CH-Kontext (NIN/NIV). Keine erfundenen Normwerte — Richtwert/Norm prüfen.
 * Hinweis: In Fragetexten bewusst KEINE typografischen Anführungszeichen,
 * um JS-String-Brüche zu vermeiden (siehe CLAUDE.md-Warnung).
 * ============================================================ */

export const EL_THEMEN_PRUEFUNG3: ElThema[] = [
  {
    id: "pruefung_motoren", ico: "🌀", titel: "Prüfungs-Mix: Motoren & Antriebe", farbe: "#8eaa8d",
    erkl: "Fragen zum Drehstrom-Asynchronmotor: Aufbau, Stern-Dreieck-Anlauf, Drehrichtung, Motorschutz und Kennwerte vom Leistungsschild — der Antriebs-Kern der Prüfung.",
    formeln: ["P = √3 · U · I · cos φ · η", "Stern-Dreieck senkt den Anlaufstrom auf ca. 1/3"],
    bsp: "Ein Asynchronmotor läuft im Stern an (kleiner Anlaufstrom) und schaltet nach dem Hochlaufen auf Dreieck um (volle Leistung).",
    fakten: [
      "Drehrichtung ändern: zwei der drei Aussenleiter vertauschen",
      "Stern-Dreieck reduziert Anlaufstrom (und Anlaufmoment) auf ca. 1/3",
      "Motorschutzschalter wird auf den Bemessungsstrom vom Leistungsschild eingestellt",
      "Der Asynchronmotor läuft mit Schlupf etwas unter der Synchrondrehzahl",
      "Das Leistungsschild nennt P, U, I, cos φ, Drehzahl und Schaltung (Y/Δ)",
    ],
    uebung: { frage: "Wie ändert man die Drehrichtung eines Drehstrommotors?", antworten: ["Spannung erhöhen", "Zwei der drei Aussenleiter vertauschen", "Den Neutralleiter trennen", "Die Frequenz halbieren"], richtig: 1, erkl: "Durch Vertauschen von zwei Aussenleitern dreht sich das Drehfeld um — der Motor läuft rückwärts." },
  },
  {
    id: "pruefung_normen", ico: "📕", titel: "Prüfungs-Mix: Vorschriften & Normen", farbe: "#c6c1b7",
    erkl: "Fragen rund um NIN/NIV, Schutzklassen, Zonen im Bad, Anschlussbedingungen und Zuständigkeiten — das regulatorische Wissen, das in der Prüfung erwartet wird.",
    formeln: ["NIN = Niederspannungs-Installationsnorm", "NIV = Niederspannungs-Installationsverordnung"],
    bsp: "Im Badezimmer gelten Schutzzonen: je näher an Dusche/Wanne, desto strengere Anforderungen an Betriebsmittel und Schutzarten.",
    fakten: [
      "Die NIN regelt die technische Ausführung von Niederspannungsinstallationen in der Schweiz",
      "Schutzklasse I: Schutzleiter · Schutzklasse II: schutzisoliert · Schutzklasse III: Kleinspannung",
      "Im Bad gelten Schutzzonen (0/1/2) mit steigenden Anforderungen",
      "Jede Installation braucht eine Schlusskontrolle mit Prüfprotokoll",
      "Arbeiten dürfen nur fachkundige, berechtigte Personen ausführen und abnehmen",
    ],
    uebung: { frage: "Wofür steht die Abkürzung NIN?", antworten: ["Neue Installations-Norm", "Niederspannungs-Installationsnorm", "Netz-Info-Nummer", "Normale Isolations-Nachprüfung"], richtig: 1, erkl: "NIN = Niederspannungs-Installationsnorm — sie regelt die technische Ausführung." },
  },
];

export const ELEKTRO_QUIZ_PRUEFUNG3: Record<string, ElUebung[]> = {
  pruefung_motoren: [
    { frage: "Aus welchen zwei Hauptteilen besteht ein Asynchronmotor?", antworten: ["Anker und Kommutator", "Ständer (Stator) und Läufer (Rotor)", "Trafo und Gleichrichter", "Spule und Kondensator"], richtig: 1, erkl: "Der Asynchronmotor hat einen feststehenden Ständer (Stator) mit den Wicklungen und einen drehenden Läufer (Rotor, meist Käfigläufer)." },
    { frage: "Was bewirkt der Stern-Dreieck-Anlauf?", antworten: ["Höhere Drehzahl", "Kleineren Anlaufstrom (ca. ein Drittel)", "Umkehr der Drehrichtung", "Mehr Anlaufmoment"], richtig: 1, erkl: "Im Stern ist die Strangspannung kleiner, der Anlaufstrom sinkt auf ca. 1/3 — nach dem Hochlaufen wird auf Dreieck geschaltet." },
    { frage: "Worauf wird der Motorschutzschalter eingestellt?", antworten: ["Auf den Anlaufstrom", "Auf den Bemessungsstrom laut Leistungsschild", "Auf die Netzspannung", "Immer auf das Maximum"], richtig: 1, erkl: "Eingestellt wird der Nennstrom (Bemessungsstrom) vom Leistungsschild, damit bei Überlast rechtzeitig ausgelöst wird." },
    { frage: "Was ist der Schlupf beim Asynchronmotor?", antworten: ["Ein Isolationsfehler", "Der Drehzahl-Unterschied zwischen Drehfeld und Läufer", "Ein Anlaufkondensator", "Die Phasenverschiebung"], richtig: 1, erkl: "Der Läufer dreht etwas langsamer als das Drehfeld — dieser Unterschied ist der Schlupf, ohne ihn wird kein Drehmoment erzeugt." },
    { frage: "Welche Angaben findet man auf dem Leistungsschild eines Motors?", antworten: ["Nur den Preis", "P, U, I, cos φ, Drehzahl und Schaltung", "Nur die Farbe", "Nur die Seriennummer"], richtig: 1, erkl: "Das Leistungsschild nennt Bemessungsleistung, Spannung, Strom, cos φ, Drehzahl und die Schaltungsart (Stern/Dreieck)." },
    { frage: "Warum werden bei einer Wendeschaltung die zwei Schütze verriegelt?", antworten: ["Aus optischen Gründen", "Gleichzeitiges Einschalten würde einen Kurzschluss verursachen", "Um Strom zu sparen", "Wegen der Farbe"], richtig: 1, erkl: "Beide Schütze zusammen verbinden zwei Aussenleiter direkt (Kurzschluss) — deshalb gegenseitige Verriegelung." },
    { frage: "Was passiert bei zu hoher Dauerlast am Motor ohne Schutz?", antworten: ["Er läuft schneller", "Überhitzung und Isolationsschaden der Wicklung", "Nichts", "Er wird leiser"], richtig: 1, erkl: "Überlast erwärmt die Wicklung über die zulässige Temperatur — die Isolation altert/verschmort. Der Motorschutz verhindert das." },
    { frage: "Welche Motorart braucht keinen Kommutator und ist sehr robust?", antworten: ["Gleichstrommotor", "Drehstrom-Asynchronmotor mit Käfigläufer", "Universalmotor", "Schrittmotor"], richtig: 1, erkl: "Der Käfigläufer-Asynchronmotor hat keine Bürsten/Kommutator — dadurch ist er wartungsarm und robust." },
    { frage: "Womit lässt sich die Drehzahl eines Asynchronmotors stufenlos regeln?", antworten: ["Mit einem Vorwiderstand", "Mit einem Frequenzumrichter", "Durch Umpolen", "Mit einem Dimmer"], richtig: 1, erkl: "Der Frequenzumrichter ändert die Frequenz (und Spannung) — damit lässt sich die Drehzahl stufenlos einstellen." },
    { frage: "Warum hat der Anlaufstrom eines Motors einen hohen Wert?", antworten: ["Weil der Motor kaputt ist", "Weil im Stillstand noch keine Gegenspannung induziert wird", "Weil die Sicherung zu klein ist", "Das stimmt nicht"], richtig: 1, erkl: "Im Stillstand fehlt die durch Drehung induzierte Gegenspannung — der Strom ist daher deutlich höher als im Betrieb." },
    { frage: "Welche zwei Grundschaltungen der Motorwicklung gibt es?", antworten: ["Reihe und Parallel", "Stern (Y) und Dreieck (Δ)", "Plus und Minus", "AC und DC"], richtig: 1, erkl: "Die drei Wicklungsstränge werden entweder im Stern (Y) oder im Dreieck (Δ) verschaltet." },
    { frage: "Was zeigt ein Drehfeld-Richtungsanzeiger?", antworten: ["Die Spannungshöhe", "Ob ein Rechts- oder Linksdrehfeld vorliegt", "Den Isolationswiderstand", "Die Leistung"], richtig: 1, erkl: "Er zeigt die Phasenfolge (Rechts-/Linksdrehfeld) — wichtig für die richtige Drehrichtung des Motors." },
    { frage: "Wie schützt man einen Motor gegen Phasenausfall (eine Phase fällt weg)?", antworten: ["Mit einem Dimmer", "Mit einem Motorschutzschalter/-relais mit Phasenausfallschutz", "Mit einem grösseren Kondensator", "Gar nicht nötig"], richtig: 1, erkl: "Fällt eine Phase aus, steigt der Strom in den anderen stark — ein Motorschutz mit Phasenausfallschutz trennt rechtzeitig ab." },
    { frage: "Was bedeutet die Angabe 400/230 V Y/Δ auf dem Leistungsschild?", antworten: ["Zwei Motoren", "Sternschaltung an 400 V, Dreieckschaltung an 230 V", "Zwei Drehzahlen", "Nur Zierde"], richtig: 1, erkl: "Der Motor wird bei 400 V im Stern und bei 230 V im Dreieck betrieben — passend zur jeweiligen Netzspannung." },
  ],
  pruefung_normen: [
    { frage: "Wofür steht die Abkürzung NIV?", antworten: ["Netz-Ingenieur-Verband", "Niederspannungs-Installationsverordnung", "Neue Isolations-Vorschrift", "Norm für Innen-Verkabelung"], richtig: 1, erkl: "Die NIV (Niederspannungs-Installationsverordnung) regelt rechtlich, wer installieren/kontrollieren darf; die NIN die Technik." },
    { frage: "Woran erkennt man ein Gerät der Schutzklasse II?", antworten: ["Am Erdungssymbol", "Am Doppelquadrat-Symbol (schutzisoliert)", "An der roten Farbe", "Am Blitzpfeil"], richtig: 1, erkl: "Schutzklasse II ist schutzisoliert und trägt das Doppelquadrat-Symbol — kein Schutzleiteranschluss nötig." },
    { frage: "Was kennzeichnet Schutzklasse I?", antworten: ["Kleinspannung", "Schutzleiteranschluss (PE) am Gehäuse", "Doppelte Isolierung", "Keine Schutzmassnahme"], richtig: 1, erkl: "Bei Schutzklasse I werden berührbare Metallteile über den Schutzleiter PE geschützt." },
    { frage: "Was regelt die NIN grundsätzlich?", antworten: ["Die Strompreise", "Die technische Ausführung von Niederspannungsinstallationen", "Die Farbe der Wände", "Die Arbeitszeiten"], richtig: 1, erkl: "Die NIN ist die schweizerische Installationsnorm für die technisch korrekte Ausführung von Niederspannungsanlagen." },
    { frage: "Warum gelten im Badezimmer besondere Schutzzonen?", antworten: ["Wegen der Optik", "Wegen der erhöhten Gefahr durch Wasser und Feuchtigkeit", "Wegen der Raumgrösse", "Wegen der Heizung"], richtig: 1, erkl: "Wasser erhöht die Gefahr eines Stromschlags stark — je näher an Wanne/Dusche, desto strenger die Anforderungen (Zonen 0/1/2)." },
    { frage: "Wer darf eine neue Elektroinstallation abnehmen?", antworten: ["Jede beliebige Person", "Eine fachkundige, kontrollberechtigte Person", "Nur der Hauseigentümer", "Der Nachbar"], richtig: 1, erkl: "Die Schlusskontrolle darf nur eine fachlich qualifizierte, berechtigte Person durchführen und mit Protokoll dokumentieren." },
    { frage: "Welches Dokument gehört zwingend zu jeder abgeschlossenen Installation?", antworten: ["Eine Rechnung", "Ein Mess- und Prüfprotokoll", "Ein Foto", "Ein Garantieschein"], richtig: 1, erkl: "Nach NIV/NIN ist die Installation mit einer Schlusskontrolle und einem Mess- und Prüfprotokoll nachzuweisen." },
    { frage: "Welche Schutzklasse arbeitet mit ungefährlicher Kleinspannung?", antworten: ["Schutzklasse I", "Schutzklasse II", "Schutzklasse III", "Es gibt keine solche"], richtig: 2, erkl: "Schutzklasse III arbeitet mit Schutzkleinspannung (SELV/PELV) — die Spannung selbst ist ungefährlich." },
    { frage: "Was bedeutet ein Rechtsdrehfeld an einer CEE-Steckdose?", antworten: ["Eine Fehlermeldung", "Die normgerechte Phasenfolge L1-L2-L3", "Zu hohe Spannung", "Ein Isolationsfehler"], richtig: 1, erkl: "Das Rechtsdrehfeld (Phasenfolge L1-L2-L3) ist die Norm, damit angeschlossene Motoren in die richtige Richtung laufen." },
    { frage: "Was ist der Zweck einer Potenzialausgleichsschiene?", antworten: ["Strom zu sparen", "Leitfähige Teile auf gleiches Potenzial zu bringen (Schutz)", "Die Spannung zu erhöhen", "Die Farbe zu kennzeichnen"], richtig: 1, erkl: "Der Potenzialausgleich verbindet leitfähige Teile, damit im Fehlerfall keine gefährlichen Spannungsunterschiede entstehen." },
    { frage: "Welche Aussage zum Schutzleiter ist richtig?", antworten: ["Er darf abgesichert werden", "Er darf nicht geschaltet oder abgesichert werden", "Er ist blau", "Er führt den Betriebsstrom"], richtig: 1, erkl: "Der Schutzleiter (grün-gelb) darf nie unterbrochen, geschaltet oder abgesichert werden — sonst versagt die Schutzmassnahme." },
    { frage: "Wozu dient die Schlusskontrolle einer Installation?", antworten: ["Zur Preisberechnung", "Zum Nachweis, dass die Anlage sicher und normgerecht ist", "Zur Terminplanung", "Zur Materialbestellung"], richtig: 1, erkl: "Die Schlusskontrolle (besichtigen, erproben, messen) belegt, dass die Installation sicher und nach NIN ausgeführt ist." },
    { frage: "Was gilt für Betriebsmittel in feuchten/nassen Räumen?", antworten: ["Beliebige Schutzart", "Ausreichende IP-Schutzart entsprechend der Umgebung", "Immer IP20", "Keine Anforderung"], richtig: 1, erkl: "Betriebsmittel müssen eine zum Einsatzort passende IP-Schutzart haben (z. B. spritzwassergeschützt im Aussen-/Nassbereich)." },
    { frage: "Was ist bei Arbeiten unter Spannung grundsätzlich vorgeschrieben?", antworten: ["Es ist immer erlaubt", "Grundsatz: freischalten; Arbeiten unter Spannung nur in begründeten Ausnahmen mit Schutzmassnahmen", "Nur Handschuhe reichen immer", "Es ist nie erlaubt"], richtig: 1, erkl: "Grundsatz ist das Arbeiten im spannungsfreien Zustand; Arbeiten unter Spannung ist nur in klar geregelten Ausnahmen mit besonderen Schutzmassnahmen zulässig." },
  ],
};
