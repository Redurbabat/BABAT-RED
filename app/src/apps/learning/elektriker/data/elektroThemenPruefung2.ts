import type { ElThema, ElUebung } from "./elektrikerData";

/* ============================================================
 * ⚡ Elektriker-Themen — Prüfungs-Training 2 (2026-07-21):
 * Installationspraxis & Messen/Prüfen. Zweite Prüfungs-Welle,
 * eigene Datei nach REGEL 33; Merge in elektrikerData.ts + elektroQuiz.ts.
 * CH-Kontext (NIN). Keine erfundenen Normwerte — Richtwert/Tabellenbuch prüfen.
 * ============================================================ */

export const EL_THEMEN_PRUEFUNG2: ElThema[] = [
  {
    id: "pruefung_praxis", ico: "🔧", titel: "Prüfungs-Mix: Installationspraxis", farbe: "#c57c53",
    erkl: "Fragen zur täglichen Montage: Leitungen verlegen, Dosen setzen, Klemmen, Schalter und Steckdosen anschliessen, Aderendhülsen, Biegeradien und Befestigung — der praktische Teil der Ausbildung.",
    formeln: ["Aderfarben: PE grün-gelb · N blau · L braun/schwarz/grau"],
    bsp: "Eine Steckdose T13 wird angeschlossen: L an die stromführende Klemme, N an den Neutralleiter, PE (grün-gelb) an die Schutzkontakt-Klemme.",
    fakten: [
      "Aderendhülsen bei feindrähtigen Leitern verhindern lose Kontakte",
      "Schutzleiter grosszügig bemessen — er soll im Fehlerfall zuletzt reissen",
      "Biegeradius von Leitungen einhalten, sonst Aderbruch/Isolationsschaden",
      "Klemmstellen nicht überlasten — Herstellerangaben zu Querschnitt beachten",
      "Dosen bündig und fest setzen, Leitungsreserve in der Dose belassen",
    ],
    uebung: { frage: "An welche Klemme einer Steckdose gehört der grün-gelbe Leiter?", antworten: ["An die stromführende Klemme (L)", "An den Neutralleiter (N)", "An die Schutzleiter-Klemme (PE)", "Egal, Hauptsache fest"], richtig: 2, erkl: "Grün-gelb ist immer der Schutzleiter PE und gehört an die Schutzkontakt-Klemme." },
  },
  {
    id: "pruefung_messen", ico: "📟", titel: "Prüfungs-Mix: Messen & Prüfen", farbe: "#8b79c9",
    erkl: "Fragen zur Mess- und Prüftechnik nach NIN: richtige Messgeräte, Isolationswiderstand, Schutzleiter- und Durchgangsprüfung, Schleifenimpedanz, FI-Test und das Mess-/Prüfprotokoll bei der Schlusskontrolle.",
    formeln: ["Isolationswiderstand in MΩ", "Schleifenimpedanz Zs in Ω → Abschaltbedingung"],
    bsp: "Nach der Installation misst der Profi Durchgang des Schutzleiters, Isolationswiderstand, Schleifenimpedanz und testet den FI — und hält alles im Prüfprotokoll fest.",
    fakten: [
      "Isolationswiderstand wird mit erhöhter Gleichspannung gemessen (z. B. 500 V DC)",
      "Der FI wird mit der Prüftaste UND messtechnisch (Auslösestrom/-zeit) geprüft",
      "Schleifenimpedanz Zs entscheidet, ob die Sicherung schnell genug abschaltet",
      "Durchgang/Niederohm-Messung prüft die Schutzleiter-Verbindung",
      "Jede neue Installation braucht ein Mess- und Prüfprotokoll (NIV/NIN)",
    ],
    uebung: { frage: "Womit wird der Isolationswiderstand einer Installation gemessen?", antworten: ["Mit dem Amperemeter", "Mit erhöhter Gleichspannung (Isolationsmessgerät)", "Mit dem Duspol", "Mit der Stromzange"], richtig: 1, erkl: "Der Isolationswiderstand wird mit einem Isolationsmessgerät bei erhöhter Gleichspannung (z. B. 500 V DC) gemessen." },
  },
];

export const ELEKTRO_QUIZ_PRUEFUNG2: Record<string, ElUebung[]> = {
  pruefung_praxis: [
    { frage: "Welche Farbe hat der Schutzleiter?", antworten: ["Blau", "Braun", "Grün-gelb", "Schwarz"], richtig: 2, erkl: "Der Schutzleiter PE ist immer grün-gelb und darf für nichts anderes verwendet werden." },
    { frage: "Welche Farbe hat üblicherweise der Neutralleiter?", antworten: ["Grün-gelb", "Blau", "Braun", "Grau"], richtig: 1, erkl: "Der Neutralleiter N ist blau; Aussenleiter sind braun/schwarz/grau." },
    { frage: "Wozu dienen Aderendhülsen?", antworten: ["Zur Farbkennzeichnung", "Für sicheren Kontakt bei feindrähtigen Leitern", "Zur Isolationsmessung", "Zum Verlängern der Leitung"], richtig: 1, erkl: "Aderendhülsen fassen feindrähtige Litzen zusammen und sorgen für einen sicheren, dauerhaften Klemmkontakt." },
    { frage: "Warum lässt man in einer Abzweigdose Leitungsreserve?", antworten: ["Für spätere Änderungen und sicheres Klemmen", "Um Kupfer zu verschwenden", "Wegen der Farbe", "Das ist verboten"], richtig: 0, erkl: "Etwas Reserve erlaubt spätere Nacharbeiten und ein sauberes, spannungsfreies Klemmen ohne Zug auf den Adern." },
    { frage: "Was passiert, wenn der Biegeradius einer Leitung zu klein ist?", antworten: ["Die Leitung leitet besser", "Ader- oder Isolationsschaden möglich", "Der Widerstand sinkt", "Nichts"], richtig: 1, erkl: "Zu enges Biegen kann Adern brechen oder die Isolation beschädigen — Mindestbiegeradius einhalten." },
    { frage: "An welche Klemme einer Schuko/T13-Steckdose kommt der Aussenleiter?", antworten: ["An die PE-Klemme", "An die stromführende Klemme (L)", "An den Schutzkontakt", "An die N-Klemme"], richtig: 1, erkl: "Der Aussenleiter L kommt an die stromführende Klemme, N an den Neutralleiter, PE an den Schutzkontakt." },
    { frage: "Was bedeutet eine Wechselschaltung?", antworten: ["Eine Lampe von zwei Stellen schalten", "Zwei Lampen gleichzeitig", "Eine Steckdose absichern", "Motor umpolen"], richtig: 0, erkl: "Mit zwei Wechselschaltern lässt sich eine Leuchte von zwei Orten ein- und ausschalten (z. B. Treppenhaus)." },
    { frage: "Warum werden Klemmstellen nicht überlastet (zu grosser Querschnitt in kleiner Klemme)?", antworten: ["Wegen der Farbe", "Schlechter Kontakt/Überhitzung droht", "Es leitet dann zu gut", "Aus optischen Gründen"], richtig: 1, erkl: "Passt der Querschnitt nicht zur Klemme, wird der Kontakt schlecht — Übergangswiderstand und Erwärmung steigen (Brandgefahr)." },
    { frage: "Was gehört an den mittleren (Schutzkontakt) einer Schweizer T13-Steckdose?", antworten: ["Neutralleiter", "Aussenleiter", "Schutzleiter PE", "Nichts"], richtig: 2, erkl: "Der Schutzkontakt führt den Schutzleiter PE (grün-gelb)." },
    { frage: "Wie sollte eine Aufputz-Leitung verlegt werden?", antworten: ["Schräg und nach Gefühl", "Waagrecht/senkrecht in geraden, definierten Linien", "Immer diagonal", "Ohne Befestigung"], richtig: 1, erkl: "Aufputzleitungen werden in geraden, waag- oder senkrechten Bahnen sauber befestigt — vorhersehbarer Verlauf, weniger Beschädigungsrisiko." },
    { frage: "Was ist beim Anschluss einer Leuchte an der Decke wichtig?", antworten: ["Nur L anschliessen", "L, N und PE korrekt und der geschaltete Draht am Lampen-L", "Alle Adern zusammenklemmen", "PE weglassen"], richtig: 1, erkl: "L (geschaltet), N und PE korrekt anschliessen; bei Klasse-I-Leuchten muss der Schutzleiter zwingend angeschlossen werden." },
    { frage: "Warum werden Adern in der Dose nicht auf Zug belastet?", antworten: ["Wegen der Farbe", "Zug kann Klemmen lösen und Kontakte verschlechtern", "Damit es schneller geht", "Zug verbessert den Kontakt"], richtig: 1, erkl: "Zug auf den Klemmstellen kann Adern lösen — deshalb Zugentlastung und Leitungsreserve." },
    { frage: "Was ist ein häufiger Montagefehler mit gefährlicher Folge?", antworten: ["Zu saubere Verlegung", "PE nicht oder falsch angeschlossen", "Zu grosse Leitungsreserve", "Zu langsames Arbeiten"], richtig: 1, erkl: "Ein fehlender/falscher Schutzleiter hebt die Schutzmassnahme auf — im Fehlerfall steht Spannung am Gehäuse." },
    { frage: "Welche Reihenfolge gilt beim Abisolieren einer Mantelleitung?", antworten: ["Adern zuerst, dann Mantel", "Mantel entfernen, ohne Aderisolation zu verletzen, dann Adern abisolieren", "Alles mit dem Messer wild abschneiden", "Nur den PE abisolieren"], richtig: 1, erkl: "Erst den Aussenmantel sauber entfernen (Adern nicht anschneiden), dann jede Ader passend abisolieren." },
  ],
  pruefung_messen: [
    { frage: "Womit wird der Isolationswiderstand gemessen?", antworten: ["Mit dem Amperemeter", "Mit einem Isolationsmessgerät (erhöhte Gleichspannung)", "Mit dem Duspol", "Mit der Stromzange"], richtig: 1, erkl: "Der Isolationswiderstand wird mit erhöhter Gleichspannung (z. B. 500 V DC) gemessen — Ergebnis in MΩ." },
    { frage: "In welcher Einheit wird der Isolationswiderstand angegeben?", antworten: ["Ampere", "Megaohm (MΩ)", "Volt", "Watt"], richtig: 1, erkl: "Isolationswiderstände sind sehr hochohmig und werden in Megaohm (MΩ) angegeben." },
    { frage: "Was prüft die Schleifenimpedanz-Messung (Zs)?", antworten: ["Die Lichtstärke", "Ob im Fehlerfall die Schutzeinrichtung schnell genug abschaltet", "Den Isolationswiderstand", "Die Netzfrequenz"], richtig: 1, erkl: "Aus Zs ergibt sich der zu erwartende Fehlerstrom — er muss gross genug sein, damit LS/Sicherung rechtzeitig auslöst." },
    { frage: "Wie wird ein FI (RCD) vollständig geprüft?", antworten: ["Nur ansehen", "Nur mit der Prüftaste", "Mit der Prüftaste UND messtechnisch (Auslösestrom/-zeit)", "Mit dem Ohmmeter"], richtig: 2, erkl: "Die Prüftaste zeigt nur die Funktion; für die Abnahme werden Auslösestrom und -zeit gemessen." },
    { frage: "Was misst die Durchgangs-/Niederohmmessung?", antworten: ["Die Spannung", "Die durchgehende, niederohmige Verbindung (z. B. Schutzleiter)", "Die Leistung", "Den Isolationswiderstand"], richtig: 1, erkl: "Sie prüft, ob der Schutzleiter durchgehend und niederohmig verbunden ist — Voraussetzung für die Schutzwirkung." },
    { frage: "Warum wird VOR der Isolationsmessung freigeschaltet?", antworten: ["Aus Bequemlichkeit", "Die Messspannung/der Strom darf keine Verbraucher/Personen gefährden", "Damit die Farbe stimmt", "Das ist nicht nötig"], richtig: 1, erkl: "Die Prüfspannung könnte angeschlossene Elektronik beschädigen und unter Spannung wäre die Messung gefährlich/ungültig." },
    { frage: "Was gehört zwingend zu jeder neuen Installation?", antworten: ["Ein Foto", "Ein Mess- und Prüfprotokoll", "Eine Garantiekarte", "Nur eine mündliche Zusage"], richtig: 1, erkl: "Nach NIV/NIN ist die Schlusskontrolle mit Mess- und Prüfprotokoll zu dokumentieren." },
    { frage: "Welches Gerät stellt zuverlässig Spannungsfreiheit fest?", antworten: ["Einpoliger Phasenprüfer", "Zweipoliger Spannungsprüfer", "Isolationsmessgerät", "Stromzange"], richtig: 1, erkl: "Nur der zweipolige Spannungsprüfer ist dafür zulässig und zuverlässig." },
    { frage: "Was bedeutet ein sehr niedriger Isolationswiderstand (z. B. nahe 0)?", antworten: ["Perfekte Isolation", "Ein Isolationsfehler/Kurzschluss-Gefahr", "Zu hohe Spannung", "Alles in Ordnung"], richtig: 1, erkl: "Nahe 0 MΩ bedeutet: die Isolation ist schadhaft — Fehler suchen und beheben, bevor eingeschaltet wird." },
    { frage: "Warum misst man den Betriebsstrom mit der Stromzange?", antworten: ["Weil sie genauer als alles andere ist", "Weil der Stromkreis geschlossen bleiben kann (kein Auftrennen)", "Weil sie Spannung misst", "Weil sie billiger ist"], richtig: 1, erkl: "Die Stromzange misst über das Magnetfeld — der Kreis muss nicht aufgetrennt werden, ideal im Betrieb." },
    { frage: "Was prüft man mit der Drehfeld-/Phasenfolge-Anzeige?", antworten: ["Die Spannungshöhe", "Die richtige Reihenfolge der drei Aussenleiter (Rechtsdrehfeld)", "Den Isolationswiderstand", "Die Frequenz"], richtig: 1, erkl: "Bei Drehstrom ist die Phasenfolge (Rechtsdrehfeld) wichtig, damit Motoren in die richtige Richtung laufen." },
    { frage: "Welche Messspannung ist bei der Isolationsmessung an 230/400-V-Anlagen üblich (Richtwert)?", antworten: ["12 V DC", "230 V AC", "500 V DC", "1000 V AC"], richtig: 2, erkl: "Für Anlagen bis 500 V wird üblicherweise mit 500 V DC gemessen (genaue Werte in NIN/Norm)." },
    { frage: "Was ist die richtige Reihenfolge bei der Schlusskontrolle (Grundidee)?", antworten: ["Einschalten, dann messen", "Besichtigen, Erproben, Messen — dann Protokoll", "Nur den FI drücken", "Nur optisch prüfen"], richtig: 1, erkl: "Erst besichtigen (visuell), dann erproben und messen, schliesslich alles im Prüfprotokoll dokumentieren." },
    { frage: "Warum wird der Schutzleiter zuerst/mit besonderer Sorgfalt geprüft?", antworten: ["Er ist am dicksten", "Er ist die Basis fast aller Schutzmassnahmen", "Wegen der Farbe", "Er führt den Betriebsstrom"], richtig: 1, erkl: "Ohne funktionierenden Schutzleiter wirken viele Schutzmassnahmen nicht — deshalb zuerst dessen Durchgang sicherstellen." },
  ],
};
