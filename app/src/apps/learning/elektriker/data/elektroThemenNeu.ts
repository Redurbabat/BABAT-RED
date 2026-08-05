import type { ElThema, ElUebung } from "./elektrikerData";

/* ============================================================
 * ⚡ NEUE Elektriker-Themen (Inhalts-Welle L4, 2026-07-19) —
 * Motoren, Erdung & Blitzschutz, Messen & Prüfen. Eigene Datei nach
 * REGEL 33; wird in elektrikerData.ts (EL_THEMEN) und elektroQuiz.ts
 * (ELEKTRO_QUIZ) zusammengeführt. Alle Konsumenten (ThemenQuiz,
 * Prüfungen, Arena, Statistik) lesen dynamisch — keine Verdrahtung nötig.
 * CH-Kontext, keine erfundenen Normwerte (Richtwert/NIN prüfen).
 * ============================================================ */

export const EL_THEMEN_NEU: ElThema[] = [
  {
    id: "motoren", ico: "🔄", titel: "Motoren & Antriebe", farbe: "#e0404d",
    erkl: "Der Drehstrom-Asynchronmotor ist das Arbeitspferd der Industrie: Drei um 120° versetzte Statorwicklungen erzeugen ein Drehfeld, das den Kurzschlussläufer mitzieht. Der Rotor läuft dabei immer etwas langsamer als das Feld — dieser Unterschied heisst Schlupf.",
    formeln: ["n = (f × 60) / p  [U/min]", "s = (ns − n) / ns", "Stern-Dreieck: I-Anlauf ≈ 1/3"],
    bsp: "Ein Motor mit 2 Polpaaren am 50-Hz-Netz: ns = (50 × 60) / 2 = 1500 U/min. Auf dem Typenschild stehen z. B. 1440 U/min — die Differenz ist der Schlupf.",
    fakten: [
      "Drehrichtungsumkehr: zwei Aussenleiter tauschen",
      "Stern-Dreieck-Anlauf nur, wenn der Motor für 400 V in Dreieck ausgelegt ist (400 Δ / 690 Y)",
      "Direktanlauf zieht 5–8× Nennstrom (Richtwert)",
      "Frequenzumrichter regeln Drehzahl stufenlos — können RCD Typ B erfordern",
      "Motorschutz: Bimetallrelais auf Nennstrom einstellen, PTC in der Wicklung",
    ],
    uebung: { frage: "Ein 4-poliger Motor (2 Polpaare) läuft am 50-Hz-Netz. Wie gross ist die synchrone Drehzahl?", antworten: ["3000 U/min", "1500 U/min", "1000 U/min", "750 U/min"], richtig: 1, erkl: "n = (f × 60) / p = (50 × 60) / 2 = 1500 U/min." },
  },
  {
    id: "erdung", ico: "🌩", titel: "Erdung & Blitzschutz", farbe: "#8fa5ae",
    erkl: "Die Erdungsanlage verbindet die Installation mit dem Erdreich und ist die Basis des Fehlerschutzes. Der Potenzialausgleich verbindet alle leitfähigen Teile eines Gebäudes, damit im Fehler- oder Blitzfall keine gefährlichen Spannungsunterschiede entstehen.",
    formeln: ["Berührungsspannung: Richtwert-Grenze 50 V AC", "SPD-Stufen: Typ 1 → 2 → 3"],
    bsp: "Beim Neubau wird ein Fundamenterder ins Beton-Fundament gelegt und an die Haupterdungsschiene geführt. Wasser- und Heizungsrohre werden dort in den Schutzpotenzialausgleich einbezogen.",
    fakten: [
      "PE ist grün-gelb und wird NIE geschaltet oder gesichert",
      "PEN = kombinierter Schutz- und Neutralleiter (netzseitig/Altbestand)",
      "Äusserer Blitzschutz: Fangeinrichtung, Ableitung, Erdung",
      "Innerer Blitzschutz: Blitzschutz-Potenzialausgleich + Überspannungsableiter (SPD)",
      "SPD Typ 1 am Hauseintritt, Typ 2 in der Verteilung, Typ 3 am Gerät",
    ],
    uebung: { frage: "Welcher Leiter darf NIEMALS unterbrochen (geschaltet/gesichert) werden?", antworten: ["Der Aussenleiter L1", "Der Neutralleiter N", "Der PEN-Leiter", "Die Steuerleitung"], richtig: 2, erkl: "Eine PEN-Unterbrechung verschiebt das Potenzial der Gehäuse — Lebensgefahr. PEN ist immer durchgehend." },
  },
  {
    id: "messen", ico: "📏", titel: "Messen & Prüfen (NIN)", farbe: "#f2a7ab",
    erkl: "Vor der Inbetriebnahme verlangt die NIN: Besichtigen, Erproben, Messen. Die Messungen beweisen, dass der Schutz funktioniert: Der Schutzleiter ist durchgängig, die Isolation intakt, die Abschaltung schnell genug und der RCD löst korrekt aus.",
    formeln: ["Isolationsmessung: 500 V DC, ≥ 1 MΩ (NIN-Tabelle prüfen)", "PE-Durchgang: Messstrom ≥ 200 mA (Richtwert)"],
    bsp: "Bei der Schlusskontrolle einer Wohnung misst du an jeder Steckdose PE-Durchgang und Schleifenimpedanz und prüfst den RCD mit Auslösestrom und -zeit. Alle Werte kommen ins Messprotokoll des SiNa.",
    fakten: [
      "Spannungsfreiheit nur mit zweipoligem Spannungsprüfer feststellen",
      "TRMS-Geräte messen auch verzerrte Ströme korrekt (Dimmer, FU)",
      "Messkategorie beachten: CAT III Verteilung, CAT IV Hausanschluss",
      "Vor der Isolationsmessung: Verbraucher und Elektronik trennen",
      "Messwerte ohne Einheit/Messpunkt sind wertlos — Protokoll führen",
    ],
    uebung: { frage: "Mit welchem Gerät wird die Spannungsfreiheit normgerecht festgestellt?", antworten: ["Glimmlampen-Schraubenzieher", "Zweipoliger Spannungsprüfer", "Ohmmeter", "Stromzange"], richtig: 1, erkl: "Nur der zweipolige Spannungsprüfer gilt als sicher — vorher und nachher an bekannter Quelle testen." },
  },
];

export const ELEKTRO_QUIZ_NEU: Record<string, ElUebung[]> = {
  motoren: [
    { frage: "Warum heisst der Asynchronmotor 'asynchron'?", antworten: ["Er läuft nur mit Gleichstrom", "Der Rotor dreht langsamer als das Drehfeld", "Er braucht keinen Anlauf", "Er läuft gegen die Drehfeldrichtung"], richtig: 1, erkl: "Der Rotor folgt dem Drehfeld mit Schlupf — ohne Differenz gäbe es keine Induktion und kein Moment." },
    { frage: "Wie kehrt man die Drehrichtung eines Drehstrommotors um?", antworten: ["N und PE tauschen", "Zwei Aussenleiter tauschen", "Alle drei Aussenleiter tauschen", "Frequenz erhöhen"], richtig: 1, erkl: "Der Tausch zweier Phasen kehrt die Drehfeldrichtung um — alle drei tauschen ändert nichts." },
    { frage: "Ein Motor-Typenschild zeigt '400/690 V Δ/Y'. Wie läuft er im CH-Netz (400 V) normal?", antworten: ["In Stern", "In Dreieck", "Nur mit Frequenzumrichter", "Mit 690 V"], richtig: 1, erkl: "400 V gehört zur Dreieckschaltung — Stern wäre für ein 690-V-Netz (und wird beim Y-Δ-Anlauf kurz genutzt)." },
    { frage: "Was bewirkt der Stern-Dreieck-Anlauf?", antworten: ["Höheres Anlaufmoment", "Anlaufstrom und -moment sinken auf ca. 1/3", "Der Motor läuft schneller", "Er schützt vor Kurzschluss"], richtig: 1, erkl: "In Stern liegt nur die Strangspannung 230 V an — Strom und Moment sinken auf etwa ein Drittel." },
    { frage: "Welche Aufgabe hat das Bimetallrelais im Motorabzweig?", antworten: ["Kurzschlussschutz", "Überlastschutz (thermisch)", "Drehzahlregelung", "Phasentausch"], richtig: 1, erkl: "Das Bimetall bildet die Motorerwärmung nach und löst bei Überlast aus — Kurzschluss übernehmen Sicherung/LS." },
    { frage: "Was macht ein Frequenzumrichter?", antworten: ["Er transformiert nur die Spannung", "Er erzeugt variable Frequenz und Spannung zur Drehzahlregelung", "Er ersetzt den Motorschutz", "Er wandelt AC in DC für den Motor"], richtig: 1, erkl: "Der FU stellt Frequenz UND Spannung (U/f) — damit lässt sich die Drehzahl stufenlos regeln." },
    { frage: "Warum kann ein FU-Antrieb einen RCD Typ B erfordern?", antworten: ["Wegen höherer Spannung", "Er kann glatte DC-Fehlerströme erzeugen", "Typ A ist zu teuer", "Wegen der Motorgrösse"], richtig: 1, erkl: "Glatte Gleichfehlerströme 'blenden' Typ A — Typ B erkennt sie (Herstellerangaben/NIN prüfen)." },
    { frage: "Ein Einphasen-Motor brummt, läuft aber nicht an. Häufige Ursache?", antworten: ["Zu hohe Netzfrequenz", "Defekter Betriebskondensator", "Falsche Drehrichtung", "Zu dickes Kabel"], richtig: 1, erkl: "Ohne Kondensator fehlt die Hilfsphase — kein Drehfeld, kein Anlaufmoment: Motor brummt nur." },
    { frage: "Wozu dient die Verriegelung in der Wendeschützschaltung?", antworten: ["Schnellerer Richtungswechsel", "Verhindert, dass beide Schütze gleichzeitig anziehen (Kurzschluss)", "Spart einen Taster", "Erhöht das Moment"], richtig: 1, erkl: "Ziehen beide Schütze an, entsteht ein satter Phasenkurzschluss — Öffnerkontakte verriegeln gegenseitig." },
    { frage: "Was bedeutet 'Selbsthaltung' in der Schützsteuerung?", antworten: ["Der Motor hält seine Drehzahl", "Ein Schütz-Hilfskontakt überbrückt den Ein-Taster", "Das Schütz klemmt mechanisch", "Der Taster rastet ein"], richtig: 1, erkl: "Nach dem Loslassen des Tasters hält der eigene Hilfskontakt den Spulenstromkreis — bis Stopp öffnet." },
    /* Welle L11: +5 */
    { frage: "Was versteht man unter dem Schlupf eines Asynchronmotors?", antworten: ["Die Riemenspannung", "Die relative Drehzahldifferenz zwischen Drehfeld und Rotor", "Den Anlaufstrom", "Das Spiel im Lager"], richtig: 1, erkl: "s = (ns − n) / ns — ohne diese Differenz würde keine Spannung in den Rotor induziert." },
    { frage: "Was sagt cos φ auf dem Motor-Typenschild aus?", antworten: ["Den Wirkungsgrad", "Das Verhältnis von Wirk- zu Scheinleistung", "Die Drehzahl", "Die Schutzart"], richtig: 1, erkl: "Der Leistungsfaktor zeigt den Blindleistungsanteil — wichtig für Stromaufnahme und Kompensation." },
    { frage: "Worin unterscheidet sich der Sanftanlasser vom Frequenzumrichter?", antworten: ["Gar nicht", "Er begrenzt nur den Anlauf — im Betrieb keine Drehzahlregelung", "Er kann mehr als der FU", "Er funktioniert nur mit DC"], richtig: 1, erkl: "Der Sanftanlasser stellt die Spannung im Hochlauf — danach läuft der Motor direkt am Netz; Drehzahl regeln kann nur der FU." },
    { frage: "Wozu dient der PTC-Fühler in der Motorwicklung?", antworten: ["Zur Drehzahlmessung", "Er meldet Übertemperatur direkt aus der Wicklung ans Auslösegerät", "Zur Drehrichtungserkennung", "Er verbessert den cos φ"], richtig: 1, erkl: "Der Kaltleiter sitzt AN der Wärmequelle — bei Grenztemperatur steigt sein Widerstand sprunghaft und das Auslösegerät schaltet ab." },
    { frage: "Was passiert bei Ausfall einer Phase am laufenden Drehstrommotor?", antworten: ["Er läuft normal weiter", "Er läuft unrund weiter, zieht mehr Strom und überhitzt", "Er wird schneller", "Er wechselt die Drehrichtung"], richtig: 1, erkl: "Im Zweiphasenlauf brummt der Motor, das Moment sinkt, der Strom steigt — der Motorschutz muss auslösen." },
  ],
  erdung: [
    { frage: "Welche Farbe ist ausschliesslich für den Schutzleiter reserviert?", antworten: ["Blau", "Braun", "Grün-gelb", "Schwarz"], richtig: 2, erkl: "Grün-gelb kennzeichnet PE/PEN — für nichts anderes zulässig." },
    { frage: "Was ist ein Fundamenterder?", antworten: ["Ein Erder im Dachstock", "Ein ins Beton-Fundament eingelegter Erder", "Eine Erdung über die Wasserleitung", "Ein mobiler Erdspiess"], richtig: 1, erkl: "Band-/Rundstahl im Fundament — beim Neubau Standard, korrosionsgeschützt angeschlossen." },
    { frage: "Wozu dient der Schutzpotenzialausgleich?", antworten: ["Er spart den PE", "Er verbindet leitfähige Teile und verhindert gefährliche Spannungsunterschiede", "Er erhöht die Netzspannung", "Er ersetzt den RCD"], richtig: 1, erkl: "Erder, PE, Metallrohre usw. werden an der Haupterdungsschiene verbunden — gleiches Potenzial überall." },
    { frage: "Warum darf der PEN-Leiter nicht geschaltet werden?", antworten: ["Er führt zu viel Strom", "Seine Unterbrechung macht Gehäuse gefährlich", "Er ist zu dünn", "Das ist erlaubt"], richtig: 1, erkl: "Ohne PEN 'wandert' das Potenzial der verbundenen Gehäuse Richtung Aussenleiter — Lebensgefahr." },
    { frage: "Woraus besteht der ÄUSSERE Blitzschutz?", antworten: ["Nur aus dem Blitzableiter-Stab", "Fangeinrichtung, Ableitungen und Erdungsanlage", "SPD Typ 1–3", "Potenzialausgleichsschiene"], richtig: 1, erkl: "Fangen (Dach) → Ableiten (Fassade) → Erden — der innere Blitzschutz ergänzt mit Potenzialausgleich und SPD." },
    { frage: "Wo sitzt ein SPD Typ 1?", antworten: ["An der Steckdose", "Im Endgerät", "Am Gebäudeeintritt/Hauptverteilung", "In der Leuchte"], richtig: 2, erkl: "Typ 1 (Blitzstromableiter) gehört an den Eintritt; Typ 2 in die Verteilung, Typ 3 als Feinschutz zum Gerät." },
    { frage: "Was ist die Schrittspannung?", antworten: ["Die Spannung zwischen zwei Steckdosen", "Spannung zwischen den Füssen bei Erdströmen", "Die Prüfspannung des SiNa", "Berührungsspannung am Gehäuse"], richtig: 1, erkl: "Bei Blitz-/Erdschlussströmen fällt Spannung im Boden ab — grosse Schritte nahe der Einleitung sind gefährlich." },
    { frage: "Woher kommen Überspannungen AUSSER vom Blitz?", antworten: ["Nur vom Blitz", "Von Schalthandlungen induktiver Lasten im Netz", "Vom RCD", "Von LED-Lampen"], richtig: 1, erkl: "Schaltvorgänge (Motoren, Trafos) erzeugen Transienten — deshalb SPD auch ohne Gewitterrisiko sinnvoll." },
    { frage: "Was gehört typisch an die Haupterdungsschiene?", antworten: ["Nur der PE der Zuleitung", "Erder, PE, metallene Rohrleitungen, Blitzschutz", "Nur der Blitzableiter", "Die Aussenleiter"], richtig: 1, erkl: "Alle 'fremden leitfähigen Teile' werden einbezogen — Wasser, Heizung, Erder, Blitzschutz, IT-/Antennenerdung." },
    { frage: "Wovon hängt der Erdungswiderstand hauptsächlich ab?", antworten: ["Von der Netzspannung", "Vom Boden (spezifischer Widerstand, Feuchte) und der Erdergeometrie", "Von der Sicherungsgrösse", "Von der Leitungslänge im Haus"], richtig: 1, erkl: "Bodenart/Feuchte und die Erderform (Tiefe, Länge, Fläche) bestimmen den Widerstand." },
    /* Welle L11: +5 */
    { frage: "Was unterscheidet Schutzerdung von Funktionserdung?", antworten: ["Nichts", "Schutzerdung dient der Personensicherheit, Funktionserdung dem Betrieb (z. B. EMV, Elektronik)", "Funktionserdung ist grün-gelb, Schutzerdung blau", "Schutzerdung gibt es nur im TT-Netz"], richtig: 1, erkl: "Beide nutzen Erder — aber die Schutzerdung schaltet Fehler ab, die Funktionserdung sorgt für saubere Signale/Referenzpotenziale." },
    { frage: "Warum werden Antennen- und PV-Anlagen auf dem Dach geerdet?", antworten: ["Für besseren Empfang", "Blitz- und Überspannungsschutz — Einbindung in den Potenzialausgleich", "Wegen der Statik", "Das ist freiwillig"], richtig: 1, erkl: "Dachaufbauten sind exponiert — ihre Erdung/Anbindung verhindert gefährliche Potenzialunterschiede im Gebäude." },
    { frage: "Was ist ein Tiefenerder?", antworten: ["Ein Erder im Keller-Boden", "Ein senkrecht eingetriebener Staberder, der tiefe, feuchte Bodenschichten erreicht", "Eine Erdung über die Bodenplatte", "Ein Messgerät"], richtig: 1, erkl: "Gekuppelte Staberder werden meterweise eingeschlagen — tiefe Schichten sind feuchter und leiten besser." },
    { frage: "Wann fliesst über den Schutzpotenzialausgleich nennenswert Strom?", antworten: ["Immer im Normalbetrieb", "Im Fehler- oder Blitzfall — dann verbindet er alle Teile auf gleiches Potenzial", "Nur beim Messen", "Nie"], richtig: 1, erkl: "Im Normalbetrieb ist er stromlos in Reserve — im Fehlerfall verhindert er gefährliche Berührungsspannungen zwischen Anlagenteilen." },
    { frage: "Warum müssen SPD-Ableiter mit möglichst KURZEN Leitungen angeschlossen werden?", antworten: ["Aus Kostengründen", "Jeder Leitungsmeter addiert im Stossfall Spannung — der Schutzpegel verschlechtert sich", "Kurze Leitungen sehen besser aus", "Wegen der Farbcodierung"], richtig: 1, erkl: "Die Induktivität der Anschlussleitung erzeugt beim Blitzstoss zusätzlichen Spannungsfall (Richtwert: Anschlusslängen klein halten, Herstellerangaben)." },
  ],
  messen: [
    { frage: "Welche drei Schritte verlangt die NIN vor der Inbetriebnahme?", antworten: ["Planen, bauen, verkaufen", "Besichtigen, Erproben, Messen", "Zeichnen, montieren, putzen", "Messen genügt"], richtig: 1, erkl: "Erst Sichtkontrolle, dann Funktionserprobung, dann die Messungen — zusammen ergibt das die Erstprüfung." },
    { frage: "Mit welcher Prüfspannung wird die Isolation in 230/400-V-Kreisen typisch gemessen?", antworten: ["50 V", "230 V", "500 V DC", "1000 V AC"], richtig: 2, erkl: "500 V DC ist der Regelfall (SELV-Kreise: 250 V) — Grenzwerte nach NIN-Tabelle, Richtwert ≥ 1 MΩ." },
    { frage: "Was muss VOR der Isolationsmessung geschehen?", antworten: ["RCD überbrücken", "Verbraucher und empfindliche Elektronik trennen", "Spannung einschalten", "Nichts"], richtig: 1, erkl: "Angeschlossene Geräte verfälschen die Messung oder werden durch die Prüfspannung beschädigt." },
    { frage: "Was weist die Schleifenimpedanz-Messung nach?", antworten: ["Die Kabelfarbe", "Dass im Fehlerfall genug Strom für die rechtzeitige Abschaltung fliesst", "Die Netzfrequenz", "Den Energieverbrauch"], richtig: 1, erkl: "Kleine Schleifenimpedanz → grosser Fehlerstrom → Sicherung/LS schaltet in der geforderten Zeit ab." },
    { frage: "Was wird beim RCD-Test gemessen?", antworten: ["Nur die Farbe des Testknopfs", "Auslösestrom und Auslösezeit", "Die Leistung des RCD", "Der Isolationswiderstand"], richtig: 1, erkl: "Rampen-/Auslösetest zeigen, ob der RCD innerhalb der Grenzwerte anspricht — plus Prüftaste als Mechanik-Check." },
    { frage: "Warum kein Glimmlampen-'Phasenprüfer' für Sicherheitsaussagen?", antworten: ["Zu teuer", "Unzuverlässig (Kapazitäten, Licht) — keine sichere Aussage", "Zu genau", "Nur für DC geeignet"], richtig: 1, erkl: "Nur der zweipolige Spannungsprüfer gilt — vorher/nachher an bekannter Quelle testen." },
    { frage: "Was bedeutet Messkategorie CAT III?", antworten: ["Messen an Batterien", "Messumgebung feste Gebäudeinstallation (Verteiler)", "Messen an Freileitungen", "Nur für Labore"], richtig: 1, erkl: "CAT III = Verteilungsebene, CAT IV = Einspeisung/Hausanschluss — das Messgerät muss die Transienten aushalten." },
    { frage: "Warum misst ein TRMS-Multimeter bei Dimmern/FU genauer?", antworten: ["Es ist neuer", "Es erfasst auch nicht-sinusförmige Ströme korrekt", "Es misst nur Spitzenwerte", "Es hat mehr Stellen"], richtig: 1, erkl: "Mittelwertgeräte rechnen einen Sinus an — verzerrte Kurvenformen ergeben dort falsche Werte." },
    { frage: "Womit misst man grosse Betriebsströme ohne Auftrennen des Kreises?", antworten: ["Ohmmeter", "Stromzange", "Duspol", "Isolationsmesser"], richtig: 1, erkl: "Die Zange misst über das Magnetfeld des Leiters — Kreis bleibt geschlossen." },
    { frage: "Welche Angaben machen einen Protokoll-Messwert brauchbar?", antworten: ["Nur die Zahl", "Messpunkt, Wert MIT Einheit, Gerät, Datum/Prüfer", "Die Uhrzeit reicht", "Die Farbe des Messgeräts"], richtig: 1, erkl: "Ohne Kontext ist ein Wert nicht nachvollziehbar — das Protokoll gehört zum Sicherheitsnachweis." },
    /* Welle L11: +5 */
    { frage: "Warum steht das BESICHTIGEN am Anfang der Erstprüfung?", antworten: ["Weil es am schnellsten geht", "Sichtbare Mängel (falsche Querschnitte, fehlende Abdeckungen) erkennt man vor jeder Messung", "Reine Formsache", "Damit das Messgerät aufwärmen kann"], richtig: 1, erkl: "Viele Fehler sieht man: Klemmstellen, Kennzeichnung, Schutzabdeckungen — Messen bestätigt danach, was das Auge nicht sieht." },
    { frage: "Was weist die Niederohm-Messung des Schutzleiters nach?", antworten: ["Die Isolationsfestigkeit", "Dass der PE durchgängig und niederohmig bis zur letzten Steckdose verbunden ist", "Die Netzfrequenz", "Den RCD-Auslösestrom"], richtig: 1, erkl: "Mit mind. 200 mA Messstrom (Richtwert) wird jede PE-Verbindung geprüft — ein unterbrochener PE ist unsichtbar, aber tödlich." },
    { frage: "Worin unterscheiden sich Erstprüfung und periodische Kontrolle?", antworten: ["Gar nicht", "Erstprüfung vor Inbetriebnahme neuer Anlagen; periodische Kontrolle wiederholt im Betrieb nach Frist", "Die periodische ist freiwillig", "Die Erstprüfung macht der Eigentümer"], richtig: 1, erkl: "Beide prüfen dieselben Schutzziele — die Fristen der periodischen Kontrolle richten sich nach der Nutzung (NIV)." },
    { frage: "Warum kontrolliert man Messleitungen und Prüfspitzen VOR der Messung?", antworten: ["Wegen der Garantie", "Beschädigte Leitungen gefährden den Messenden und verfälschen Werte", "Nur bei neuen Geräten nötig", "Um die Batterie zu schonen"], richtig: 1, erkl: "Gebrochene Isolation an der Prüfspitze bedeutet Berührungsgefahr an spannungsführenden Teilen — Sichtprüfung ist Pflicht." },
    { frage: "Wozu dient die Drehfeldmessung?", antworten: ["Zur Frequenzkontrolle", "Sie prüft die Phasenfolge (Rechtsdrehfeld) an Drehstrom-Anschlüssen", "Sie misst die Spannungshöhe", "Sie testet den RCD"], richtig: 1, erkl: "Falsche Phasenfolge lässt Motoren rückwärts laufen — an CEE-Steckdosen gehört ein Rechtsdrehfeld." },
  ],
};
