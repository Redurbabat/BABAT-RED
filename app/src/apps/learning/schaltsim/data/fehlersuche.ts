/* ============================================================
 * 🔧 Schalt-Sim — FEHLERSUCHE (Block 4, Team VOLT).
 * Jede Aufgabe: eine Lern-Schaltung + EIN defektes Bauteil
 * (zustand.defekt — leitet nicht, sieht aber normal aus).
 * Der Azubi bedient die Schaltung, liest das Symptom, äussert
 * einen Verdacht (Bauteil antippen) und «ersetzt» das Teil.
 * ============================================================ */

export interface FehlersucheAufgabe {
  id: string;
  schaltungId: string;      // Referenz auf ALLE_SCHALTUNGEN
  defektId: string;         // Bauteil-ID, die defekt gesetzt wird
  titel: string;
  symptom: string;          // Störungsmeldung des "Kunden"
  hinweis: string;          // 2. Hinweis (nach Fehlversuch)
  erklaerung: string;       // Lern-Erklärung nach der Lösung
}

export const FEHLERSUCHE_AUFGABEN: FehlersucheAufgabe[] = [
  {
    id: "f1",
    schaltungId: "ausschaltung",
    defektId: "e1",
    titel: "Kellerlicht tot",
    symptom: "«Das Kellerlicht geht nicht mehr. Der Schalter klickt ganz normal.»",
    hinweis: "Der Schalter klickt — mechanisch lebt er. Was ist das häufigste Verschleissteil im Stromkreis?",
    erklaerung: "Die Lampe war durchgebrannt — der häufigste Fehler überhaupt. Profi-Reihenfolge: erst Leuchtmittel prüfen (Sichtprüfung/Tausch), dann messen. Wer zuerst den Schalter zerlegt, verliert Zeit.",
  },
  {
    id: "f2",
    schaltungId: "ausschaltung",
    defektId: "s1",
    titel: "Neue Lampe — immer noch dunkel",
    symptom: "«Ich habe schon eine neue Lampe eingesetzt, sie bleibt trotzdem dunkel.»",
    hinweis: "Lampe ist neu, Speisung liegt an. Miss den Spannungsabgang AM Schalter: kommt geschaltetes L heraus?",
    erklaerung: "Der Schalter war innerlich defekt (Kontakt verbrannt/gebrochen) — er klickt, schliesst aber nicht mehr. Messung: Spannung am Schalterabgang bei EIN → 0 V = Schalter ersetzen.",
  },
  {
    id: "f3",
    schaltungId: "wechsel",
    defektId: "s3b",
    titel: "Schlafzimmer: nur ein Schalter geht",
    symptom: "«Vom oberen Schalter aus lässt sich nichts schalten — egal wie der untere steht, es bleibt dunkel.»",
    hinweis: "Bei der Wechselschaltung: Welcher Schalter führt die geschaltete Ader zur Lampe weiter?",
    erklaerung: "Der ZWEITE Wechselschalter (bei der Lampe) war defekt — sein COM-Kontakt verband keine der korrespondierenden Adern mehr. Symptom-Logik: Wenn GAR nichts mehr geht, liegt der Fehler meist im Pfad, der immer durchlaufen wird.",
  },
  {
    id: "f4",
    schaltungId: "kreuz",
    defektId: "s6",
    titel: "Korridor: mittlere Schaltstelle wirkungslos",
    symptom: "«Die beiden äusseren Schalter funktionieren manchmal, aber der mittlere macht gar nichts.»",
    hinweis: "Der mittlere Schalter ist der Kreuzschalter — er vertauscht die korrespondierenden Adern. Was passiert, wenn er innerlich hängt?",
    erklaerung: "Der Kreuzschalter war defekt. Merke fürs Störungsbild: Hängt der Kreuzschalter, wirkt seine Taste wirkungslos und die Anlage verhält sich wie eine reine Wechselschaltung — mal geht's, mal nicht.",
  },
  {
    id: "f5",
    schaltungId: "stromstoss",
    defektId: "k1",
    titel: "Alle Taster tot",
    symptom: "«Egal welchen Taster ich drücke — nichts passiert. Alle drei gleichzeitig kaputt?»",
    hinweis: "Drei Taster fallen selten gleichzeitig aus. Was haben ALLE Taster gemeinsam? Wohin führt ihr Strompfad?",
    erklaerung: "Die SPULE des Stromstossrelais war unterbrochen. Fehlersuch-Grundsatz: Fallen mehrere Bedienstellen gleichzeitig aus, liegt der Fehler im GEMEINSAMEN Teil — hier Relais (oder dessen Zuleitung/N).",
  },
  {
    id: "f6",
    schaltungId: "treppenhaus",
    defektId: "t2",
    titel: "Treppenhaus: 1. OG ohne Funktion",
    symptom: "«Im EG und 2. OG startet das Licht normal, nur der Taster im 1. OG tut nichts.»",
    hinweis: "Zwei von drei Stellen funktionieren — der Automat lebt also. Wo bleibt der Fehler dann übrig?",
    erklaerung: "Nur der Taster im 1. OG war defekt. Umkehrschluss zu f5: Funktionieren die anderen Stellen, ist das gemeinsame Relais gesund — der Fehler sitzt in der EINEN Bedienstelle (Taster oder deren Ader).",
  },
  {
    id: "f7",
    schaltungId: "sonnerie",
    defektId: "tr1",
    titel: "Türklingel stumm",
    symptom: "«Die Klingel ist komplett stumm. Taster und Glocke sehen neuwertig aus.»",
    hinweis: "Miss die KLEINSPANNUNG: Liegen am Klingelkreis überhaupt 12 V an? Woher kommen sie?",
    erklaerung: "Der Klingeltrafo war defekt (Primärwicklung unterbrochen) — ohne ihn keine 12 V, egal wie gesund Taster und Glocke sind. Bei SELV-Anlagen immer zuerst die Quelle (Trafo-Sekundärspannung) messen.",
  },
  {
    id: "f8",
    schaltungId: "boiler",
    defektId: "th",
    titel: "Boiler: kaltes Wasser",
    symptom: "«Seit Tagen nur kaltes Wasser. Die Sicherung ist drin, der Boiler bekommt Strom.»",
    hinweis: "Speisung ok, Heizelement wäre zu prüfen — aber was sitzt VOR dem Heizelement und schaltet es?",
    erklaerung: "Der Thermostat war defekt und öffnete dauerhaft. Praxis: Am Boiler zuerst Thermostat/STB prüfen (Durchgang, Entriegelungsknopf!), dann erst das Heizelement messen (Widerstand ~26 Ω bei 2 kW).",
  },
  {
    id: "f9",
    schaltungId: "ventilator",
    defektId: "k1",
    titel: "Bad: Lüfter läuft nie nach",
    symptom: "«Das Licht geht, der Lüfter läuft aber weder mit noch nach.»",
    hinweis: "Licht ok = Schalter und Speisung ok. Der Lüfter hängt aber nicht direkt am Schalter — was sitzt dazwischen?",
    erklaerung: "Das Nachlauf-Relais war defekt. Merkbild: Licht und Lüfter teilen sich die geschaltete Ader — brennt das Licht, aber der Lüfter schweigt, liegt es am Relais oder am Lüfter selbst; das Relais ist statistisch häufiger dran (Elektronik).",
  },
  {
    id: "f10",
    schaltungId: "steckdosenkreis",
    defektId: "fi1",
    titel: "Küche: ganze Gruppe tot",
    symptom: "«ALLE Steckdosen der Küche sind tot. LS ist eingeschaltet, FI-Hebel steht oben.»",
    hinweis: "Hebel oben heisst nicht Kontakt gut. Was sitzt VOR dem LS und schaltet allpolig?",
    erklaerung: "Der FI war innerlich defekt (Kontaktsatz), obwohl der Hebel oben stand. Messung: Spannung VOR dem FI da, NACH dem FI 0 V → FI ersetzen. Wichtig: defekte FI sind ein Sicherheitsrisiko — nie überbrücken!",
  },
  // 📐 Fachzeichnen-Aufgaben (Nutzer-Auftrag 2026-07-10): Fehlersuche an den
  // Schaltungen aus dem Berufsfach — mit Schema-Wissen ans Ziel.
  {
    id: "f11",
    schaltungId: "wechsel",
    defektId: "s3b",
    titel: "Schlafzimmer: nur ein Schalter geht",
    symptom: "«Vom Türschalter aus lässt sich das Licht schalten, vom Schalter am Bett aus passiert gar nichts.»",
    hinweis: "Denk ans Schema 3: Zwischen den beiden Wechselschaltern laufen die Korrespondierenden. Welches der beiden Geräte kann kaputt sein, wenn EINE Schaltstelle noch funktioniert?",
    erklaerung: "Der zweite Wechselschalter war defekt (Kontakt blieb auf einer Korrespondierenden hängen). Merkbild aus dem Fachzeichnen: Im Schema 3 sitzt der Fehler fast immer an einem der zwei Wechselschalter oder an einer unterbrochenen Korrespondierenden — beide Adern am Schalter durchmessen.",
  },
  {
    id: "f12",
    schaltungId: "stromstoss",
    defektId: "k1",
    titel: "Korridor: Taster klicken, nichts brennt",
    symptom: "«An allen drei Taststellen hört man beim Drücken ein leises Klicken in der Verteilung, aber das Licht bleibt dunkel.»",
    hinweis: "Das Klicken verrät: Die Taster und der Steuerkreis funktionieren. Welches Gerät empfängt die Impulse und schaltet den Lampenstromkreis?",
    erklaerung: "Das Stromstossrelais (Schrittschalter) war defekt — die Spule zieht an (Klicken), aber der Lastkontakt schliesst nicht mehr. Schema-Wissen: Taster liegen im Steuerkreis (Kennbuchstabe S), das Relais K schaltet den Lampendraht — klickt K ohne Licht, ist der Kontaktsatz von K dran.",
  },
  {
    id: "f13",
    schaltungId: "treppenhaus",
    defektId: "k1",
    titel: "Treppenhaus: Licht bleibt für immer aus",
    symptom: "«In keinem Stockwerk lässt sich das Treppenlicht einschalten — alle Taster sind schon ersetzt worden, gebracht hat es nichts.»",
    hinweis: "Drei Taster gleichzeitig defekt wäre ein grosser Zufall. Welches EINE Gerät bedienen alle Taster gemeinsam?",
    erklaerung: "Der Treppenlicht-Automat (Minuterie) war defekt. Fachzeichnen-Logik: Alle Taster wirken parallel auf DASSELBE Gerät — fällt die ganze Anlage aus, sucht man zuerst beim gemeinsamen Betriebsmittel (Minuterie, Speisung), nicht bei den Tastern.",
  },
  /* ===== Inhalts-Welle L14 (2026-07-19): Aufgaben zu den neuen Schaltungen ===== */
  {
    id: "f14",
    schaltungId: "etagensonnerie",
    defektId: "t1",
    titel: "Haustür-Klingel stumm, Wohnungstüre geht",
    symptom: "«Wenn unten an der Haustüre jemand klingelt, hören wir nichts — der Taster an der Wohnungstüre funktioniert einwandfrei.»",
    hinweis: "Die Sonnerie und der Trafo sind in Ordnung — sonst wäre BEIDE Wege tot. Was liegt nur im Haustür-Pfad?",
    erklaerung: "Der Haustür-Taster war defekt (Kontakt korrodiert — Wetter!). Diagnose-Logik bei Parallel-Pfaden: Funktioniert EIN Weg, sind gemeinsame Teile (Trafo, Sonnerie, Rückleiter) unschuldig — der Fehler steckt im toten Zweig.",
  },
  {
    id: "f15",
    schaltungId: "aussenlicht",
    defektId: "u1",
    titel: "Sitzplatzlicht kommt nie",
    symptom: "«Es ist stockdunkel und erst 20 Uhr — trotzdem bleibt das Sitzplatzlicht aus. Die Lampe ist neu.»",
    hinweis: "Zwei Automatik-Kontakte liegen in Serie. Prüfe der Reihe nach: Kommt am Ausgang der Schaltuhr überhaupt Spannung an?",
    erklaerung: "Die Schaltuhr war defekt (Kontakt schliesst nicht mehr). Bei Serie-Schaltungen (UND) misst man den Pfad Glied für Glied ab der Speisung — das erste Glied ohne Ausgangsspannung ist der Täter. Auch typisch: Gangreserve leer nach Stromausfall → Uhr steht auf falscher Zeit.",
  },
  {
    id: "f16",
    schaltungId: "selbsthaltung",
    defektId: "ein",
    titel: "Maschine lässt sich nicht starten",
    symptom: "«Die Maschine reagiert nicht auf den EIN-Taster. Gestern lief sie noch — der Not-Aus ist entriegelt.»",
    hinweis: "Das Schütz zieht gar nicht erst an (kein Klack). Verfolge den Steuerkreis: AUS-Öffner ist geschlossen — welches Glied kommt als nächstes?",
    erklaerung: "Der EIN-Taster war defekt — sein Schliesser stellt keinen Kontakt mehr her, die Spule bekommt nie Strom. Steuerkreis-Diagnose: Kein Anzugs-Klack = Spulenkreis unterbrochen; Reihenfolge AUS → EIN → Spule abmessen. Hätte das Schütz angezogen und wäre sofort abgefallen, wäre der HILFSKONTAKT (Selbsthaltung) verdächtig gewesen.",
  },
];
