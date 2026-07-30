import type { ElThema, ElUebung } from "./elektrikerData";

/* ============================================================
 * ⚡ Elektriker-Themen — Inhalts-Welle L8 (2026-07-19):
 * Beleuchtungstechnik, Netzwerk/Kommunikation (UKV), Elektronik.
 * Eigene Datei nach REGEL 33; Merge in elektrikerData.ts (EL_THEMEN)
 * und elektroQuiz.ts (ELEKTRO_QUIZ) — Konsumenten lesen dynamisch.
 * CH-Kontext, keine erfundenen Normwerte (Richtwert/Norm prüfen).
 * ============================================================ */

export const EL_THEMEN_W8: ElThema[] = [
  {
    id: "beleuchtung", ico: "💡", titel: "Beleuchtungstechnik", farbe: "#f2a7ab",
    erkl: "Die Lichttechnik rechnet mit vier Grundgrössen: Der Lichtstrom Φ (Lumen) ist das gesamte abgegebene Licht, die Lichtstärke I (Candela) das Licht in eine Richtung, die Beleuchtungsstärke E (Lux) das ankommende Licht pro Fläche und die Leuchtdichte das, was das Auge als Helligkeit sieht.",
    formeln: ["E = Φ / A  [lx = lm/m²]", "Lichtausbeute = Φ / P  [lm/W]", "Farbtemperatur in Kelvin [K]"],
    bsp: "Ein LED-Panel mit 4000 lm leuchtet einen Arbeitsplatz von 8 m² gleichmässig aus: E = 4000 / 8 = 500 lx — typischer Richtwert für Büroarbeit (Norm prüfen).",
    fakten: [
      "LED erreicht über 100 lm/W — die Glühlampe schaffte nur ca. 12 lm/W",
      "2700 K warmweiss (Wohnen) · 4000 K neutralweiss (Büro) · 6500 K tageslichtweiss",
      "Farbwiedergabe-Index Ra/CRI: für Innenräume Ra ≥ 80 (Richtwert)",
      "Blendung vermeiden: Leuchten abschirmen, indirekte Anteile nutzen",
      "LED-Dimmen braucht kompatible Dimmer (Phasenabschnitt/DALI) — sonst Flackern",
    ],
    uebung: { frage: "Ein Raum von 6 m² wird mit 3600 lm gleichmässig beleuchtet. Welche Beleuchtungsstärke ergibt das?", antworten: ["60 lx", "360 lx", "600 lx", "3600 lx"], richtig: 2, erkl: "E = Φ / A = 3600 lm / 6 m² = 600 lx." },
  },
  {
    id: "netzwerk", ico: "🌐", titel: "Netzwerk & Kommunikation", farbe: "#8fa5ae",
    erkl: "Die universelle Kommunikationsverkabelung (UKV) verbindet sternförmig vom Verteiler (Patchpanel/Switch) aus jede Datendose. Twisted-Pair-Kabel (Cat 5e/6/6A) übertragen Daten über verdrillte Adernpaare; Glasfaser überträgt Licht — störungsfrei und über grosse Distanzen.",
    formeln: ["Kupfer-Link: max. ca. 90 m + Patchkabel (Richtwert)", "Cat 6A: bis 10 Gbit/s (Richtwert)"],
    bsp: "Wohnungs-Neubau: Vom Multimedia-Verteiler geht ein Cat-Kabel in jedes Zimmer auf eine RJ45-Dose; die Glasfaser des Providers (FTTH) endet im Verteiler beim Router.",
    fakten: [
      "Verdrillung kompensiert Störungen — beide Adern fangen dasselbe Störfeld ein",
      "Schirmbezeichnung z. B. S/FTP: Gesamtschirm + geschirmte Paare",
      "Abstand zu 230-V-Leitungen halten — parallele Langstrecken vermeiden (EMV)",
      "PoE speist Geräte (Kameras, Access Points) direkt übers Datenkabel",
      "WLAN ergänzt die Verkabelung, ersetzt sie aber nicht (Stabilität, Latenz)",
    ],
    uebung: { frage: "Warum sind die Adernpaare im Netzwerkkabel verdrillt?", antworten: ["Damit das Kabel flexibler ist", "Störungen treffen beide Adern gleich und heben sich auf", "Zur besseren Kühlung", "Nur aus Platzgründen"], richtig: 1, erkl: "Die Verdrillung sorgt dafür, dass Störfelder beide Adern gleich treffen — die Differenz bleibt sauber (Gegentaktübertragung)." },
  },
  {
    id: "elektronik", ico: "🔬", titel: "Elektronik-Grundlagen", farbe: "#8f2d38",
    erkl: "Halbleiter-Bauteile stecken heute in jeder Installation: Die Diode lässt Strom nur in eine Richtung durch (Ventil), der Gleichrichter macht aus AC DC, der Kondensator glättet, der Transistor schaltet oder verstärkt. Ein Netzteil kombiniert alles: Trafo → Gleichrichter → Glättung → Regler.",
    formeln: ["LED-Vorwiderstand: R = (U − U_F) / I", "Si-Diode: Durchlass ca. 0,7 V", "B2-Brücke: je 2 Dioden pro Halbwelle"],
    bsp: "24-V-Steuerungs-Netzteil: Der Trafo senkt auf Kleinspannung, die B2-Brücke richtet gleich, der Elko glättet die Halbwellen, ein Regler stabilisiert auf 24 V DC.",
    fakten: [
      "Elkos sind GEPOLT — falsche Polung zerstört sie (Knallgefahr)",
      "Beim Transistor steuert ein kleiner Basisstrom einen grossen Kollektorstrom",
      "Schaltnetzteile takten hochfrequent — darum klein, leicht und effizient",
      "Freilaufdiode an Relais-Spulen fängt die Abschalt-Spannungsspitze ab",
      "Elektronik ist ESD-empfindlich — Baugruppen geerdet/verpackt handhaben",
    ],
    uebung: { frage: "Welche Aufgabe hat ein Gleichrichter im Netzteil?", antworten: ["Er erhöht die Spannung", "Er wandelt Wechselstrom in Gleichstrom", "Er glättet die Spannung", "Er begrenzt den Strom"], richtig: 1, erkl: "Der Gleichrichter (z. B. B2-Brücke) macht aus AC pulsierenden DC — glätten übernimmt danach der Kondensator." },
  },
];

export const ELEKTRO_QUIZ_W8: Record<string, ElUebung[]> = {
  beleuchtung: [
    { frage: "Was gibt der Lichtstrom in Lumen (lm) an?", antworten: ["Das Licht pro Fläche", "Das gesamte von der Lampe abgegebene Licht", "Die Stromaufnahme", "Die Farbtemperatur"], richtig: 1, erkl: "Lumen misst das gesamte abgestrahlte Licht einer Quelle — unabhängig davon, wohin es fällt." },
    { frage: "Was misst die Beleuchtungsstärke in Lux (lx)?", antworten: ["Das ankommende Licht pro Fläche", "Die Leistung der Lampe", "Die Lebensdauer", "Den Abstrahlwinkel"], richtig: 0, erkl: "Lux = Lumen pro Quadratmeter — entscheidend ist, wie viel Licht auf der Arbeitsfläche ANKOMMT." },
    { frage: "2000 lm fallen gleichmässig auf 4 m². Wie gross ist die Beleuchtungsstärke?", antworten: ["50 lx", "500 lx", "800 lx", "8000 lx"], richtig: 1, erkl: "E = Φ / A = 2000 / 4 = 500 lx." },
    { frage: "Was bedeutet eine Farbtemperatur von 2700 K?", antworten: ["Tageslichtweiss (kühl)", "Warmweiss (gemütlich)", "Die Lampe wird 2700 °C heiss", "Maximale Helligkeit"], richtig: 1, erkl: "Niedrige Kelvin-Werte = warmes, rötliches Licht (Wohnbereich); 6500 K wirkt kühl-bläulich wie Tageslicht." },
    { frage: "Was sagt die Lichtausbeute (lm/W) aus?", antworten: ["Wie viel Licht pro Watt Leistung entsteht", "Wie lange die Lampe hält", "Wie gross der Abstrahlwinkel ist", "Wie warm das Licht ist"], richtig: 0, erkl: "Lichtausbeute = Effizienz: LED über 100 lm/W, Halogen ca. 20, Glühlampe ca. 12." },
    { frage: "Was beschreibt der Farbwiedergabe-Index Ra (CRI)?", antworten: ["Die Helligkeit", "Wie natürlich Farben unter dem Licht aussehen", "Den Energieverbrauch", "Die Schaltfestigkeit"], richtig: 1, erkl: "Ra 100 = Farben wie bei Tageslicht; für Innenräume gilt Ra ≥ 80 als Richtwert." },
    { frage: "Warum flackern manche LED-Lampen am alten Dimmer?", antworten: ["Die LED ist defekt", "Dimmer und LED-Treiber sind nicht kompatibel", "Die Netzfrequenz ist falsch", "Zu viel Lumen"], richtig: 1, erkl: "Alte Phasenanschnitt-Dimmer passen oft nicht zum LED-Treiber — LED-taugliche Dimmer (Phasenabschnitt/DALI) verwenden." },
    { frage: "Was ist Blendung und wie vermeidet man sie?", antworten: ["Zu warmes Licht — kühlere Lampen", "Zu hohe Leuchtdichte im Blickfeld — abschirmen, indirekt beleuchten", "Zu wenig Lux — mehr Lampen", "Ein Defekt der Leuchte"], richtig: 1, erkl: "Direkter Blick auf helle Quellen stört und ermüdet — Abschirmung, Entblendungsraster und indirekte Anteile helfen." },
    { frage: "Wozu dient Notbeleuchtung?", antworten: ["Zum Energiesparen", "Sie sichert Fluchtwege bei Netzausfall", "Für schönere Stimmung", "Als Ersatz für Tageslicht"], richtig: 1, erkl: "Sicherheits-/Rettungszeichenleuchten mit Akku führen bei Stromausfall sicher zum Ausgang — Pflicht in öffentlichen Bauten." },
    { frage: "Warum ersetzt man Leuchtstoffröhren zunehmend durch LED?", antworten: ["LED ist immer billiger in der Anschaffung", "Höhere Effizienz, lange Lebensdauer, kein Quecksilber", "Röhren sind verboten zu entsorgen", "LED braucht keine Leuchte"], richtig: 1, erkl: "LED spart Energie, hält länger und enthält kein Quecksilber — Röhren gelten als Sonderabfall." },
    /* Welle L11: +5 */
    { frage: "Was misst die Lichtstärke in Candela (cd)?", antworten: ["Das gesamte Licht der Lampe", "Das Licht in eine bestimmte Richtung", "Das Licht pro Fläche", "Die Farbtemperatur"], richtig: 1, erkl: "Candela beschreibt die Bündelung: Ein Spot hat viel cd bei wenig Gesamt-Lumen." },
    { frage: "Der Abstand zur Lichtquelle verdoppelt sich. Was passiert mit der Beleuchtungsstärke?", antworten: ["Sie halbiert sich", "Sie sinkt auf ein Viertel", "Sie bleibt gleich", "Sie verdoppelt sich"], richtig: 1, erkl: "Fotometrisches Entfernungsgesetz: E nimmt mit 1/r² ab — doppelter Abstand = ein Viertel Lux." },
    { frage: "Warum braucht eine LED einen Treiber (Konstantstromquelle)?", antworten: ["Zur Kühlung", "LEDs brauchen begrenzten, konstanten Strom — direkt am Netz würden sie zerstört", "Für die Farbwiedergabe", "Nur bei Aussenleuchten"], richtig: 1, erkl: "Der Treiber wandelt Netzspannung in den passenden Konstantstrom — er bestimmt Lebensdauer und Flimmerverhalten mit." },
    { frage: "Was bedeutet 'Tunable White'?", antworten: ["Dimmbare Helligkeit", "Umschaltbare Farbtemperatur von warm- bis tageslichtweiss", "Weisse Leuchten-Gehäuse", "Ein WLAN-Standard"], richtig: 1, erkl: "Die Farbtemperatur folgt z. B. dem Tagesverlauf (HCL) — morgens aktivierend kühl, abends warm." },
    { frage: "Worauf achtest du bei einem Bewegungsmelder für die Beleuchtung?", antworten: ["Nur auf die Farbe", "Erfassungsbereich/Montagehöhe, Nachlaufzeit und Dämmerungsschwelle", "Auf möglichst viel Lumen", "Auf den cos φ"], richtig: 1, erkl: "PIR erfasst Wärmebewegung quer zum Sensor am besten — Reichweite, Lux-Schwelle und Nachlaufzeit passend einstellen." },
  ],
  netzwerk: [
    { frage: "Welcher Stecker ist Standard für Kupfer-Datennetze?", antworten: ["USB-C", "RJ45", "Schuko", "Typ 13"], richtig: 1, erkl: "RJ45 verbindet Twisted-Pair-Kabel mit Dose, Patchpanel und Switch." },
    { frage: "Wofür steht die Kategorie (Cat 5e/6/6A) beim Datenkabel?", antworten: ["Für die Farbe des Mantels", "Für die garantierten Übertragungseigenschaften", "Für die Brandklasse", "Für den Hersteller"], richtig: 1, erkl: "Höhere Kategorie = mehr Bandbreite/Frequenz — Cat 6A schafft 10 Gbit/s (Richtwert)." },
    { frage: "Wie lang darf ein fester Kupfer-Link maximal sein (Richtwert)?", antworten: ["ca. 30 m", "ca. 90 m", "ca. 300 m", "Unbegrenzt"], richtig: 1, erkl: "Ca. 90 m Installationsstrecke plus Patchkabel — darüber leidet die Signalqualität (Norm prüfen)." },
    { frage: "Was bedeutet PoE?", antworten: ["Power over Ethernet — Stromversorgung übers Datenkabel", "Ein Glasfaser-Standard", "Eine Schirmungsart", "Ein WLAN-Protokoll"], richtig: 0, erkl: "PoE versorgt z. B. Kameras, Telefone und Access Points direkt über das Netzwerkkabel — spart die 230-V-Zuleitung." },
    { frage: "Was bedeutet FTTH?", antworten: ["Fiber to the Home — Glasfaser bis in die Wohnung", "Fast Transfer to Host", "Ein Kupferkabel-Typ", "Fernseh-Anschluss"], richtig: 0, erkl: "Beim FTTH-Ausbau endet die Glasfaser des Providers direkt in der Wohnung — Standard im CH-Neubau." },
    { frage: "Was heisst die Schirmbezeichnung S/FTP?", antworten: ["Ungeschirmtes Kabel", "Gesamtschirm aus Geflecht + folien-geschirmte Paare", "Nur ein Papierband", "Wasserdichtes Kabel"], richtig: 1, erkl: "S = Gesamtschirm (Geflecht), F = Folie, TP = Twisted Pair — doppelte Schirmung gegen Störungen." },
    { frage: "Warum sollen Daten- und Starkstromkabel nicht lang parallel liegen?", antworten: ["Aus optischen Gründen", "Das 50-Hz-Feld koppelt Störungen ein (EMV)", "Wegen der Wärme", "Das ist erlaubt und egal"], richtig: 1, erkl: "Kapazitive/induktive Kopplung stört die Datensignale — Abstand halten oder geschirmt kreuzen statt parallel führen." },
    { frage: "Welche Aufgabe hat das Patchpanel im Verteiler?", antworten: ["Es verstärkt das Signal", "Es führt alle Installationskabel geordnet auf Buchsen zum Rangieren", "Es ersetzt den Switch", "Es filtert Viren"], richtig: 1, erkl: "Die fest verlegten Kabel enden am Patchpanel; mit Patchkabeln rangiert man flexibel zum Switch/Router." },
    { frage: "Welche Vorteile hat Glasfaser gegenüber Kupfer?", antworten: ["Billiger und einfacher zu spleissen", "Störungsfrei (keine EMV), riesige Bandbreite, grosse Distanzen", "Sie leitet auch Strom", "Keine — nur Marketing"], richtig: 1, erkl: "Licht statt Strom: unempfindlich gegen elektromagnetische Störungen, keine Potenzialverschleppung, km-Distanzen." },
    { frage: "Welche Topologie hat die UKV im Gebäude?", antworten: ["Ring", "Stern — jede Dose einzeln zum Verteiler", "Bus — alle Dosen an einer Leitung", "Vermascht"], richtig: 1, erkl: "Jede Datendose bekommt ihr eigenes Kabel zum Verteiler — flexibel und fehlertolerant." },
    /* Welle L11: +5 */
    { frage: "Was macht ein Switch im Heimnetz?", antworten: ["Er verstärkt das WLAN", "Er verbindet mehrere Geräte und leitet Datenpakete gezielt an den Empfänger", "Er wandelt Glasfaser in Strom", "Er filtert Werbung"], richtig: 1, erkl: "Der Switch lernt, welches Gerät an welchem Port hängt, und schickt Pakete nur dorthin — kein 'Rundruf' wie beim alten Hub." },
    { frage: "Was unterscheidet Singlemode- von Multimode-Glasfaser (grob)?", antworten: ["Die Farbe des Steckers", "Singlemode: sehr dünner Kern, ein Lichtweg, grosse Distanzen; Multimode: dickerer Kern, kürzere Strecken", "Multimode ist immer schneller", "Nichts"], richtig: 1, erkl: "Provider-Strecken (FTTH) sind Singlemode; Multimode findet man auf kurzen Wegen im Rechenzentrum/Gebäude." },
    { frage: "Was ist ein Access Point?", antworten: ["Ein Passwort-Manager", "Er spannt das WLAN auf und verbindet Funkgeräte mit dem Kabelnetz", "Eine Steckdose mit USB", "Der Internet-Vertrag"], richtig: 1, erkl: "Der AP hängt (idealerweise per PoE) am Kabelnetz und funkt für Handy & Co. — mehrere APs decken grosse Flächen ab." },
    { frage: "Warum werden fertige Daten-Links gemessen/zertifiziert?", antworten: ["Nur fürs Papier", "Die Messung weist nach, dass Verkabelung und Auflegung die Kategorie wirklich erfüllen", "Um das Kabel zu dehnen", "Das macht der Provider"], richtig: 1, erkl: "Vertauschte Paare, zu starkes Aufdrillen oder Knicke sieht man nicht — der Zertifizierer misst Dämpfung, NEXT & Co. je Link." },
    { frage: "Warum ist der Biegeradius bei Glasfaser kritisch?", antworten: ["Die Faser wird sonst zu warm", "Zu enge Biegung lässt Licht austreten (Dämpfung) bis zum Faserbruch", "Wegen der Farbcodierung", "Er ist egal"], richtig: 1, erkl: "Unter dem Mindestbiegeradius steigt die Dämpfung sprunghaft — Reserven in Schlaufen mit grossem Radius legen." },
  ],
  elektronik: [
    { frage: "Welche Grundfunktion hat eine Diode?", antworten: ["Sie verstärkt Signale", "Sie lässt Strom nur in eine Richtung durch", "Sie speichert Ladung", "Sie erzeugt Licht aus Wärme"], richtig: 1, erkl: "Die Diode ist ein elektrisches Ventil: Durchlass- und Sperrrichtung." },
    { frage: "Wie gross ist die Durchlassspannung einer Silizium-Diode etwa?", antworten: ["0,1 V", "0,7 V", "3,3 V", "12 V"], richtig: 1, erkl: "Ca. 0,7 V fallen in Durchlassrichtung ab — bei LEDs je nach Farbe ca. 2–3,5 V." },
    { frage: "Was macht ein Brückengleichrichter (B2)?", antworten: ["Er glättet die Spannung", "Er nutzt beide Halbwellen und macht aus AC pulsierenden DC", "Er transformiert die Spannung", "Er begrenzt den Strom"], richtig: 1, erkl: "Vier Dioden leiten abwechselnd paarweise — beide Halbwellen werden gleichgerichtet." },
    { frage: "Warum muss ein Elko richtig gepolt eingebaut werden?", antworten: ["Sonst leuchtet er", "Falsche Polung zerstört ihn (Ausgasen/Platzen)", "Er funktioniert dann nur langsamer", "Die Polung ist egal"], richtig: 1, erkl: "Elektrolytkondensatoren sind gepolt — Verpolung zersetzt das Dielektrikum, der Elko kann platzen." },
    { frage: "Welche Aufgabe hat der Kondensator direkt nach dem Gleichrichter?", antworten: ["Er erhöht die Frequenz", "Er glättet die pulsierende Gleichspannung", "Er richtet gleich", "Er schützt vor Kurzschluss"], richtig: 1, erkl: "Der Ladekondensator füllt die Täler zwischen den Halbwellen — die Restwelligkeit sinkt." },
    { frage: "Wie arbeitet ein Transistor als Schalter?", antworten: ["Mechanisch mit Kontakt", "Ein kleiner Basisstrom schaltet einen grossen Kollektorstrom", "Er braucht 230 V", "Über Magnetfelder"], richtig: 1, erkl: "Kleiner Steuerstrom (Basis) → grosser Laststrom (Kollektor-Emitter): verschleissfrei und schnell." },
    { frage: "Warum sind Schaltnetzteile klein und leicht?", antworten: ["Sie haben keinen Trafo-Kern", "Hohe Taktfrequenz erlaubt winzige Übertrager", "Sie arbeiten ohne Elektronik", "Sie liefern weniger Leistung"], richtig: 1, erkl: "Bei kHz statt 50 Hz genügt ein kleiner Ferrit-Übertrager — darum sind Handy-Netzteile so kompakt." },
    { frage: "Eine LED (U_F = 2 V, I = 20 mA) hängt an 12 V. Welcher Vorwiderstand?", antworten: ["100 Ω", "500 Ω", "600 Ω", "1200 Ω"], richtig: 1, erkl: "R = (12 − 2) V / 0,02 A = 10 / 0,02 = 500 Ω." },
    { frage: "Wozu dient die Freilaufdiode an einer Relais-Spule?", antworten: ["Sie macht das Relais schneller", "Sie fängt die Induktions-Spannungsspitze beim Abschalten ab", "Sie erhöht die Haltekraft", "Sie zeigt den Zustand an"], richtig: 1, erkl: "Beim Abschalten induziert die Spule eine hohe Spannungsspitze — die Diode schliesst sie kurz und schützt den Transistor." },
    { frage: "Was bedeutet ESD und warum ist es für Elektronik gefährlich?", antworten: ["Extra starke Dioden", "Elektrostatische Entladung — zerstört Halbleiter unbemerkt", "Ein Netzteil-Standard", "Eine Schutzart gegen Wasser"], richtig: 1, erkl: "Schon unspürbare Entladungen (unter 100 V spürt man nichts) können Chips vorschädigen — Erdungsband und ESD-Verpackung nutzen." },
    /* Welle L11: +5 */
    { frage: "Wozu dient eine Z-Diode (Zener-Diode)?", antworten: ["Als Lichtquelle", "Zur Spannungsstabilisierung — sie hält in Sperrrichtung eine definierte Spannung", "Als Sicherung", "Zum Verstärken"], richtig: 1, erkl: "Ab der Zener-Spannung leitet sie kontrolliert rückwärts — ideal für Referenz- und Schutzschaltungen." },
    { frage: "Was macht ein Optokoppler?", antworten: ["Er verbindet zwei Glasfasern", "Er überträgt Signale per Licht und trennt zwei Stromkreise galvanisch", "Er misst Helligkeit", "Er verstärkt Ton"], richtig: 1, erkl: "LED und Fotoempfänger in einem Gehäuse: Signal geht durch, Potenziale bleiben getrennt — Standard zwischen Steuerung und Last." },
    { frage: "Wann nimmt man ein Relais statt eines Transistors?", antworten: ["Nie", "Wenn galvanische Trennung und echtes Kontakt-Schalten (AC, hohe Lasten) gebraucht werden", "Wenn es schnell gehen muss", "Transistoren sind verboten"], richtig: 1, erkl: "Das Relais trennt galvanisch und schaltet beliebige Lastarten — der Transistor schaltet schneller und verschleissfrei, aber ohne Trennung." },
    { frage: "Was ist PWM (Pulsweitenmodulation)?", antworten: ["Eine Funkfrequenz", "Schnelles Ein/Aus mit variablem Tastverhältnis — steuert Helligkeit oder Drehzahl", "Ein Steckertyp", "Eine Messkategorie"], richtig: 1, erkl: "Die mittlere Leistung folgt dem Tastverhältnis — verlustarm dimmen (LED) und regeln (Lüfter, Motoren)." },
    { frage: "Warum können Kondensatoren nach dem Abschalten gefährlich bleiben?", antworten: ["Sie werden heiss", "Sie halten ihre Ladung — Berührung kann auch ohne Netz einen Schlag geben", "Sie ziehen Staub an", "Sie sind nie gefährlich"], richtig: 1, erkl: "Grosse Elkos (Netzteile, FU-Zwischenkreis) speichern lange — erst kontrolliert entladen, dann messen, dann anfassen." },
  ],
};
