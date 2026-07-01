/* ===== BABAT ELEKTRIKER ===== */

let _elView="dashboard",_elThemaId=null,_elCalcMode="ohm",_elSimCells={},_elSimSelected=null,_elPruefungAktiv=null,_elPruefungAntworten=[],_elVorschriftSuche="";

function elDB(){
  if(!DB.elektriker) DB.elektriker={
    lernzeit:0, xp:0, streak:0, letzterTag:null,
    fortschritt:{}, fehler:[], berechnungen:0,
    schaltungen:0, pruefungen:[], favoriten:[],
    notizen:{}
  };
  return DB.elektriker;
}

/* ===== THEORIE DATEN ===== */
const EL_THEMEN=[
  {
    id:"strom", ico:"⚡", titel:"Elektrischer Strom", farbe:"#f59e0b",
    erkl:"Elektrischer Strom ist die gerichtete Bewegung von Ladungsträgern (Elektronen) durch einen Leiter. Die Stromstärke I gibt an, wie viele Ladungen pro Sekunde durch einen Querschnitt fliessen.",
    formeln:["I = Q / t", "I = U / R", "Einheit: Ampere [A]"],
    bsp:"Durch eine Glühbirne fliessen 0.5 A. Das bedeutet, pro Sekunde fliessen 0.5 Coulomb Ladung durch den Draht.",
    fakten:["Gleichstrom (DC): Strom fliesst immer in eine Richtung","Wechselstrom (AC): Strom wechselt die Richtung (in CH: 50 Hz)","Haushaltsstrom in CH: 230 V AC, 50 Hz","Gefahrengrenze: bereits 10 mA können gefährlich sein"],
    uebung:{frage:"Eine Leuchte zieht 2 A. Wie viele Coulomb fliessen in 10 Sekunden?", antworten:["10 C","20 C","5 C","2 C"], richtig:1, erkl:"Q = I × t = 2 A × 10 s = 20 C"}
  },
  {
    id:"spannung", ico:"🔋", titel:"Elektrische Spannung", farbe:"#3b82f6",
    erkl:"Die elektrische Spannung U (Volt) ist der Antrieb für den Stromfluss. Sie beschreibt die Potenzialdifferenz zwischen zwei Punkten. Ohne Spannung kein Strom.",
    formeln:["U = R × I", "U = P / I", "Einheit: Volt [V]"],
    bsp:"Eine Batterie hat 12 V. Das bedeutet: Zwischen Plus- und Minuspol besteht eine Potenzialdifferenz von 12 Volt.",
    fakten:["Niederspannung: bis 1000 V AC / 1500 V DC","Haushalt CH: 230 V (Phase–Null) / 400 V (Phase–Phase)","Schutzkleinspannung (SELV): max. 50 V AC / 120 V DC","Batterie: 1.5 V (AA), 9 V (Block), 12 V (Auto)"],
    uebung:{frage:"An einem Widerstand von 10 Ω fliessen 2 A. Wie gross ist die Spannung?", antworten:["5 V","12 V","20 V","8 V"], richtig:2, erkl:"U = R × I = 10 Ω × 2 A = 20 V"}
  },
  {
    id:"widerstand", ico:"🔴", titel:"Elektrischer Widerstand", farbe:"#ef4444",
    erkl:"Der elektrische Widerstand R (Ohm) hemmt den Stromfluss. Er hängt ab vom Material, der Länge, dem Querschnitt und der Temperatur des Leiters.",
    formeln:["R = U / I", "R = ρ × L / A", "Einheit: Ohm [Ω]"],
    bsp:"Ein Kupferdraht (1 mm², 10 m) hat bei 20°C einen Widerstand von ca. 0.17 Ω.",
    fakten:["Kupfer: ρ = 0.0172 Ω·mm²/m (sehr guter Leiter)","Aluminium: ρ = 0.028 Ω·mm²/m","Kohlenstoff: ρ = 40 Ω·mm²/m (schlechter Leiter)","Mit steigender Temperatur steigt der Widerstand bei Metallen"],
    uebung:{frage:"An einem Bauteil liegen 24 V an, es fliesst 4 A. Wie gross ist der Widerstand?", antworten:["6 Ω","8 Ω","96 Ω","4 Ω"], richtig:0, erkl:"R = U / I = 24 V / 4 A = 6 Ω"}
  },
  {
    id:"leistung", ico:"💡", titel:"Elektrische Leistung", farbe:"#8b5cf6",
    erkl:"Die elektrische Leistung P (Watt) gibt an, wie viel Energie pro Sekunde umgewandelt wird. Sie ist das Produkt aus Spannung und Stromstärke.",
    formeln:["P = U × I", "P = U² / R", "P = I² × R", "Einheit: Watt [W]"],
    bsp:"Eine Kaffeemaschine mit 230 V und 4.3 A verbraucht: P = 230 × 4.3 = 989 W ≈ 1 kW.",
    fakten:["1 kW = 1000 W","1 kWh = 3 600 000 J (Joule)","Wirkungsgrad: η = P_nutz / P_ges × 100 %","LED 10 W ersetzt Glühbirne 60 W"],
    uebung:{frage:"Eine Heizung hat 230 V und 8.7 A. Welche Leistung hat sie?", antworten:["1000 W","2001 W","500 W","230 W"], richtig:1, erkl:"P = U × I = 230 × 8.7 ≈ 2001 W ≈ 2 kW"}
  },
  {
    id:"ohm", ico:"📐", titel:"Ohmsches Gesetz", farbe:"#10b981",
    erkl:"Das Ohmsche Gesetz beschreibt den Zusammenhang zwischen Spannung, Strom und Widerstand. Es gilt: U = R × I. Mit diesem Gesetz lässt sich jede der drei Grössen berechnen.",
    formeln:["U = R × I", "I = U / R", "R = U / I"],
    bsp:"Merkhilfe: URI-Dreieck — oben U, unten links I, unten rechts R. Abdecken was man sucht: I und R nebeneinander = I × R.",
    fakten:["Gilt nur für ohmsche Widerstände (temperaturunabhängig)","Glühlampen, Motoren und LEDs folgen nicht exakt dem Ohmschen Gesetz","Grundgesetz der Elektrotechnik","Benannt nach Georg Simon Ohm (1789–1854)"],
    uebung:{frage:"Welche Formel ergibt sich aus dem Ohmschen Gesetz wenn man I sucht?", antworten:["I = U × R","I = U / R","I = R / U","I = U + R"], richtig:1, erkl:"I = U / R — Strom ist Spannung geteilt durch Widerstand"}
  },
  {
    id:"reihenschaltung", ico:"➡️", titel:"Reihenschaltung", farbe:"#f97316",
    erkl:"Bei der Reihenschaltung werden Bauteile hintereinander geschaltet. Der gleiche Strom fliesst durch alle Bauteile. Die Spannungen addieren sich zur Gesamtspannung.",
    formeln:["R_ges = R1 + R2 + R3 + ...", "I_ges = I1 = I2 = I3", "U_ges = U1 + U2 + U3"],
    bsp:"3 Widerstände à 10 Ω in Reihe: R_ges = 30 Ω. Bei 30 V fliesst I = 30/30 = 1 A durch alle drei.",
    fakten:["Fällt ein Bauteil aus → Gesamtschaltung unterbrochen","Weihnachtsbeleuchtung alt: Reihenschaltung","Spannungsabfall proportional zum Widerstand","Anwendung: Vorwiderstände für LEDs"],
    uebung:{frage:"Zwei Widerstände 20 Ω und 30 Ω in Reihe an 50 V. Welcher Strom fliesst?", antworten:["2.5 A","1 A","5 A","0.5 A"], richtig:1, erkl:"R_ges = 20+30 = 50 Ω, I = U/R = 50/50 = 1 A"}
  },
  {
    id:"parallelschaltung", ico:"⇉", titel:"Parallelschaltung", farbe:"#06b6d4",
    erkl:"Bei der Parallelschaltung liegen alle Bauteile an der gleichen Spannung. Die Ströme teilen sich auf. Der Gesamtwiderstand ist kleiner als der kleinste Einzelwiderstand.",
    formeln:["1/R_ges = 1/R1 + 1/R2 + ...", "U_ges = U1 = U2 = U3", "I_ges = I1 + I2 + I3"],
    bsp:"2 Widerstände à 10 Ω parallel: 1/R_ges = 1/10 + 1/10 = 2/10 → R_ges = 5 Ω.",
    fakten:["Fällt ein Zweig aus → andere funktionieren weiter","Haushaltssteckdosen: alle parallel","Gesamtstrom steigt mit jedem Zweig","Anwendung: Steckdosenkreise, Beleuchtungsanlagen"],
    uebung:{frage:"Zwei gleiche Widerstände à 20 Ω parallel. Wie gross ist R_ges?", antworten:["40 Ω","20 Ω","10 Ω","5 Ω"], richtig:2, erkl:"Bei zwei gleichen Widerständen parallel: R_ges = R/2 = 20/2 = 10 Ω"}
  },
  {
    id:"drehstrom", ico:"🔄", titel:"Drehstrom (3-Phasen)", farbe:"#d946ef",
    erkl:"Drehstrom besteht aus drei Wechselspannungen, die um je 120° phasenverschoben sind. In der Schweiz: 3 × 230 V (Strangspannung), 400 V zwischen den Phasen (verkettete Spannung).",
    formeln:["U_verkettet = U_strang × √3", "U_verkettet = 230 × 1.732 ≈ 400 V", "P_3ph = √3 × U_L × I_L × cosφ"],
    bsp:"Drehstrommotor 400 V, 10 A, cosφ=0.8: P = 1.732 × 400 × 10 × 0.8 = 5545 W ≈ 5.5 kW.",
    fakten:["L1, L2, L3: die drei Phasen (früher R, S, T)","N: Neutralleiter, PE: Schutzleiter","Schaltungen: Stern (Y) und Dreieck (Δ)","Grosse Motoren, Herde, Durchlauferhitzer"],
    uebung:{frage:"Welche verkettete Spannung ergibt sich aus 3 × 230 V Drehstrom?", antworten:["230 V","460 V","400 V","690 V"], richtig:2, erkl:"U_L = U_str × √3 = 230 × 1.732 ≈ 400 V"}
  },
  {
    id:"fi_schutzschalter", ico:"🛡️", titel:"FI-Schutzschalter (RCD)", farbe:"#6366f1",
    erkl:"Der Fehlerstrom-Schutzschalter (FI/RCD) schützt Personen vor gefährlichem Stromschlag. Er misst die Differenz zwischen hin- und rückfliessendem Strom und schaltet bei Abweichung sofort ab.",
    formeln:["I_Diff = I_hin - I_rück", "Auslösung bei: I_Diff ≥ I_Nenn (z.B. 30 mA)", "Abschaltzeit: < 0.2 s bei 30 mA"],
    bsp:"Im Fehlerstrom-Schutzschalter 30 mA: Fliesst 30 mA oder mehr durch einen Fehler zur Erde, löst er in < 0.2 Sekunden aus.",
    fakten:["Typ A: für Wechsel- und pulsierende Gleichfehlerströme","Typ B: auch für glatte Gleichfehlerströme (Frequenzumrichter)","30 mA: Personenschutz (Badezimmer, Aussenbereich)","100/300/500 mA: Brandschutz","Monatlich Prüftaste betätigen!"],
    uebung:{frage:"Bei welchem Fehlerstrom löst ein 30-mA-FI-Schutzschalter aus?", antworten:["300 mA","3 A","30 mA","100 mA"], richtig:2, erkl:"Der 30 mA FI löst aus, wenn die Stromdifferenz ≥ 30 mA ist."}
  },
  {
    id:"ls_schalter", ico:"⚡", titel:"Leitungsschutzschalter (LS)", farbe:"#dc2626",
    erkl:"Der Leitungsschutzschalter (LS/MCB) schützt Leitungen vor Überlast und Kurzschluss. Bei Überlast löst der Bimetalstreifen (thermisch) aus, bei Kurzschluss der Elektromagnet (magnetisch).",
    formeln:["Nennstrom: In (z.B. 16 A)","Auslösecharakteristik: B, C, D","B16: löst bei 3-5 × In sofort aus"],
    bsp:"LS C16 schützt eine 2.5 mm² Leitung. Bei 80 A Kurzschluss (5 × 16 A) löst er sofort aus.",
    fakten:["Typ B: Haushaltsgeräte, Beleuchtung","Typ C: Motoren, Transformatoren (höhere Anlaufströme)","Typ D: starke Motorlasten, Schweissgeräte","Nennspannung: 230/400 V, bis 63 A üblich","Kurzschlussschaltvermögen: mind. 6 kA nach NIN"],
    uebung:{frage:"Welcher LS-Typ eignet sich für normale Haushaltsgeräte?", antworten:["Typ D","Typ C","Typ B","Typ K"], richtig:2, erkl:"Typ B eignet sich für ohmsche Lasten wie Haushaltsgeräte und Beleuchtung."}
  },
  {
    id:"leitungen", ico:"🔌", titel:"Leitungen & Kabelquerschnitte", farbe:"#0891b2",
    erkl:"Der Kabelquerschnitt bestimmt, wie viel Strom eine Leitung führen darf. Ein zu kleiner Querschnitt führt zu Überhitzung und Brandgefahr.",
    formeln:["A = (2 × ρ × L × I) / ΔU_max", "Belastbarkeit: tabelliert nach NIN","Spannungsfall: ΔU = (2 × L × I × ρ) / A"],
    bsp:"Für 2500 W Herd (230 V, ~11 A) braucht man min. 2.5 mm². Küchengeräte oft 2.5 mm², Herd 6 mm².",
    fakten:["1.5 mm²: Beleuchtung (bis 16 A)","2.5 mm²: Steckdosen (bis 20 A)","4 mm²: Waschmaschine, Trockner","6 mm²: Herd, Durchlauferhitzer","10-16 mm²: Wärmepumpe, E-Auto-Ladung","Farben CH: braun/schwarz/grau = Phase, blau = Null, grün-gelb = PE"],
    uebung:{frage:"Welcher Kabelquerschnitt ist für normale Steckdosen (16 A) in CH vorgeschrieben?", antworten:["1.5 mm²","4 mm²","2.5 mm²","6 mm²"], richtig:2, erkl:"Für Steckdosenkreise mit LS 16 A werden 2.5 mm² Querschnitt verwendet."}
  },
  {
    id:"spannungsfall", ico:"📉", titel:"Spannungsfall", farbe:"#7c3aed",
    erkl:"Beim Transport von Strom über Leitungen entsteht ein Spannungsfall. Gemäss NIN darf dieser maximal 3% (Hausinstallation) bzw. 5% (Zuleitungen) betragen.",
    formeln:["ΔU = (2 × L × I × ρ) / A", "ΔU% = ΔU / U_Nenn × 100", "ρ_Cu = 0.0172 Ω·mm²/m"],
    bsp:"50 m Kupferleitung, 2.5 mm², 16 A: ΔU = (2 × 50 × 16 × 0.0172) / 2.5 = 11 V (4.8% → zu viel!)",
    fakten:["3% max. für Haushaltsinstallation (NIN)","Bei LED-Beleuchtung besonders wichtig","Längere Leitungen = grösserer Spannungsfall","Lösung: grösserer Querschnitt oder kürzere Leitung","Einphasig: Faktor 2 (Hin- und Rückleiter)"],
    uebung:{frage:"Wie lautet die Formel für den Spannungsfall (einphasig, Kupfer)?", antworten:["ΔU = L × I / A","ΔU = (2 × L × I × ρ) / A","ΔU = I² × R","ΔU = U / R"], richtig:1, erkl:"ΔU = (2 × L × I × ρ) / A — der Faktor 2 gilt für Hin- und Rückleiter."}
  },
  {
    id:"schutzklassen", ico:"🛡️", titel:"Schutzklassen & Schutzmassnahmen", farbe:"#059669",
    erkl:"Schutzklassen definieren den Schutz von Geräten gegen elektrischen Schlag. In der Schweiz nach NIN und IEC 60364 geregelt.",
    formeln:["SK I: Schutzleiter (PE) vorhanden","SK II: Schutzisolierung (doppelt isoliert)","SK III: Schutzkleinspannung (SELV, max. 50 V AC)"],
    bsp:"Staubsauger SK I: Hat PE-Leiter zum Gehäuse. Haarfön SK II: Doppelt isoliert, kein PE nötig.",
    fakten:["IP-Schutzgrad: Erste Ziffer = Staubschutz (0-6), zweite = Wasserschutz (0-9)","IP44: Badezimmerleuchten","IP55: Aussenbereich","IP68: Unterwasser-Betrieb","Feuchtraum-Zone 1: min. IP44, Zone 0: IP67/68"],
    uebung:{frage:"Was kennzeichnet Schutzklasse II?", antworten:["Schutzleiter vorhanden","Doppelte Isolierung, kein PE nötig","Schutzkleinspannung","Erdung der Gehäuse"], richtig:1, erkl:"SK II bedeutet: Das Gerät ist schutzisoliert — doppelte oder verstärkte Isolierung statt Schutzleiter."}
  },
  {
    id:"nin_normen", ico:"📋", titel:"NIN / Normen & Vorschriften", farbe:"#374151",
    erkl:"Die Niederspannungsinstallationsnorm (NIN) ist die Schweizer Norm für elektrische Installationen (entspricht IEC 60364). Sie regelt alle Anforderungen für sichere Elektroinstallationen.",
    formeln:["NIN = Niederspannungsinstallationsnorm","Basis: IEC 60364 + CH-Ergänzungen","Herausgeber: Electrosuisse"],
    bsp:"Vor Inbetriebnahme muss eine Installation geprüft werden: Sichtprüfung, Messungen (Isolationswiderstand, Schleifenimpedanz, RCD-Test) und Dokumentation.",
    fakten:["Gültig für alle Installationen bis 1000 V AC","Ausgabe alle 4 Jahre aktualisiert","Aktuell: NIN 2020","NIV: Niederspannungs-Installationsverordnung (Gesetz)","Alle Installationsarbeiten: durch konzessionierte Betriebe","Abnahmeprüfung: Pflicht nach NIN!"],
    uebung:{frage:"Was ist die NIN?", antworten:["Nationale Installationsvorschrift","Niederspannungsinstallationsnorm","Netzinstallationsnorm","Niederspannungs-Inspektion Netz"], richtig:1, erkl:"NIN = Niederspannungsinstallationsnorm, die Schweizer Norm für Elektroinstallationen nach IEC 60364."}
  },
];

const EL_WERKZEUGE=[
  {id:"schrauber",ico:"🔧",name:"Schraubendreher Set",typ:"Handwerkzeug",
   beschr:"Isolierte Schraubendreher für Installations- und Wartungsarbeiten. VDE-geprüft bis 1000 V.",
   anwendung:"Klemmen anziehen, Gehäuseschrauben, Schalter montieren",
   sicherheit:["Nur VDE-geprüfte Werkzeuge verwenden","Beschädigte Isolation sofort ersetzen","Nicht als Hebel verwenden","Vor Arbeiten Spannung freischalten"]},
  {id:"spannungspruefer",ico:"💡",name:"Spannungsprüfer (berührungslos)",typ:"Messgerät",
   beschr:"Erkennt Wechselspannung berührungslos durch Annähern an spannungsführende Leiter. Signalisiert mit Ton und Licht.",
   anwendung:"Schnelle Spannungskontrolle vor Arbeiten, Phasensuche, Leitungssuche",
   sicherheit:["Kein Ersatz für Messgerät","Batterie regelmässig prüfen","Vor jeder Arbeit testen (an bekannter Spannungsquelle)","Auch bei angeblich spannungslosem Netz immer prüfen"]},
  {id:"multimeter",ico:"📟",name:"Digitales Multimeter",typ:"Messgerät",
   beschr:"Universalmessgerät für Spannung (AC/DC), Strom, Widerstand, Kontinuität und Durchgang. Unverzichtbar für Elektriker.",
   anwendung:"Spannungsmessung, Widerstandsmessung, Durchgangsprüfung, Kurzschlusssuche",
   sicherheit:["Richtigen Messbereich wählen","Messleitung zuerst an COM, dann an Messeingang","Nie Stromkreis bei Widerstandsmessung","Kategorie CAT III/IV für Installationsarbeiten"]},
  {id:"abisolierzange",ico:"✂️",name:"Abisolierzange",typ:"Handwerkzeug",
   beschr:"Spezielles Werkzeug zum sauberen Entfernen der Kabelisolation ohne den Leiter zu beschädigen. Mit einstellbarer Schnitttiefe.",
   anwendung:"Kabelenden vorbereiten, Drähte abisolieren für Klemmanschlüsse",
   sicherheit:["Immer spannungslose Leiter abisolieren","Richtige Klingenbreite einstellen","Leiter nicht verletzen (Kerben = Bruchgefahr)","Abisolierlänge an Klemme anpassen"]},
  {id:"crimpzange",ico:"🔩",name:"Crimpzange",typ:"Handwerkzeug",
   beschr:"Zum dauerhaften Verbinden von Litzen mit Aderendhülsen, Kabelschuhen oder Steckverbindern.",
   anwendung:"Aderendhülsen aufpressen, Kabelschuhe crimpen",
   sicherheit:["Aderendhülsen passend zur Litzenquerschnitt","Vollständige Crimp-Kontroilfenster prüfen","Nie mehrere Litzen ohne Aderendhülse in Klemme","Zugprüfung nach Crimpen"]},
  {id:"erdungsgeraet",ico:"🌍",name:"Erdungs- und Kurzschlussgarnitur",typ:"Sicherheitsmittel",
   beschr:"Temporäre Erdung und Kurzschluss freigeschalteter Anlagenteile als Personenschutzmassnahme bei Arbeiten.",
   anwendung:"Schutz gegen unerwartetes Einschalten, induktive/kapazitive Spannungen",
   sicherheit:["Reihenfolge: erst Erde, dann Kurzschluss","Nennkurzschlussstrom beachten","Nach Arbeit zuerst Kurzschluss, dann Erde entfernen","Sichtprüfung vor jeder Verwendung"]},
  {id:"schlaghammer",ico:"🔨",name:"Installationsset (Bohrhammer + Stemmhammer)",typ:"Maschine",
   beschr:"Für Schlitze, Durchbrüche und Dübel in Beton/Mauerwerk. Kernbohrgeräte für saubere Kabeldurchführungen.",
   anwendung:"Leerrohre verlegen, Unterputzdosen setzen, Kabelkanäle stemmen",
   sicherheit:["PSA: Schutzbrille, Gehörschutz, Schutzhandschuhe","Leitungssuchgerät vorher einsetzen","Staubschutz (Quarzstaub!)","Elektrische Leitungen vorher lokalisieren"]},
  {id:"leitungssucher",ico:"📡",name:"Leitungssucher",typ:"Messgerät",
   beschr:"Erkennt elektrische Leitungen, Wasserleitungen und Armierungseisen in Wänden und Decken vor dem Bohren.",
   anwendung:"Vor Bohr- und Stemmarbeiten zur Leitungsortung",
   sicherheit:["Immer vor Wanddurchbrüchen verwenden","Mehrere Richtungen scannen","Kein 100% sicheres Gerät — zusätzlich Vorsicht","Metallarmierungen können Signal verfälschen"]},
];

const EL_VORSCHRIFTEN=[
  {id:"nin_pruefung",kat:"NIN",titel:"Abnahmeprüfung nach NIN",
   inhalt:"Nach Fertigstellung einer Installation muss eine vollständige Abnahmeprüfung durchgeführt werden. Diese umfasst: Sichtprüfung (Vollständigkeit, Kennzeichnung), Messung des Isolationswiderstands (≥1 MΩ), Erdungsmessung, Schleifenimpedanzmessung, FI-Test (Auslösestrom, Auslösezeit), Prüfung der Schutzleiterverbindungen und Dokumentation."},
  {id:"nin_fi",kat:"NIN",titel:"FI-Schutzschalter Pflicht",
   inhalt:"Gemäss NIN 4.4.1 (NIV Art. 6) sind FI-Schutzschalter 30 mA Pflicht in: Badezimmer, Aussenbereich, Garagen, Baustellen, temporären Installationen, Steckdosenstromkreisen in Wohn- und Schlafräumen (seit NIN 2020). Empfehlung: 30 mA für alle Steckdosenstromkreise."},
  {id:"nin_querschnitt",kat:"NIN",titel:"Mindestquerschnitte",
   inhalt:"NIN 5.2.4 legt Mindestquerschnitte fest: Beleuchtung min. 1.5 mm², Steckdosen min. 2.5 mm² (bei LS 16 A), Herd/Backofen min. 4-6 mm², Boiler min. 2.5-4 mm² je nach Leistung. Zuleitungen zum Unterverteiler: nach berechnetem Strom."},
  {id:"nin_beschriftung",kat:"NIN",titel:"Beschriftung & Dokumentation",
   inhalt:"NIN 5.1.3: Stromkreise in Verteilungen müssen eindeutig beschriftet sein. Bestehende Schemas müssen aktuell gehalten werden. Prüfberichte aufbewahren (mind. Lebensdauer der Anlage). Revisionsschema muss bei der Anlage vorhanden sein."},
  {id:"niv_konzession",kat:"NIV",titel:"Konzessionspflicht (NIV Art. 14)",
   inhalt:"Elektrische Installationen dürfen nur von konzessionierten Betrieben oder Personen (Installationskontroleur) ausgeführt werden. Privatpersonen dürfen: Leuchtmittel wechseln, Sicherungen ersetzen, Geräte anschliessen (mit Schutzkontaktstecker). Alles andere benötigt eine Konzession."},
  {id:"niv_meldepflicht",kat:"NIV",titel:"Meldepflicht neuer Installationen",
   inhalt:"Neue oder wesentlich veränderte Installationen müssen dem zuständigen Netzbetreiber gemeldet und von einem Sicherheitsinspektorat geprüft werden. Nach bestandener Prüfung: Sicherheitsnachweis ausstellen."},
  {id:"ipschutz",kat:"IP-Schutz",titel:"IP-Schutzgrade nach IEC 60529",
   inhalt:"IP XX: Erste Ziffer Staubschutz (0=kein, 1=Handrücken, 2=Finger, 3=Werkzeug, 4=Draht, 5=Staubgeschützt, 6=Staubdicht). Zweite Ziffer Wasserschutz (0=kein, 1=Tropfen, 2=Regen, 3=Sprühen, 4=Spritzen, 5=Strahl, 6=Starker Strahl, 7=kurz Untertauchen, 8=dauerhaft Untertauchen, 9K=Hochdruckreiniger). Badezimmer Zone 1: min. IP44, Zone 0: IP67."},
  {id:"farben",kat:"Normen",titel:"Aderfarben nach NIN",
   inhalt:"Einphasig: Phase=braun, Null=blau, PE=grün-gelb. Dreiphasig: L1=braun, L2=schwarz, L3=grau, N=blau, PE=grün-gelb. Alte Installation (vor ~2003): Phase=rot oder schwarz, Null=blau oder grau, Schutzleiter=grün-gelb. Achtung: Bei Umbauarbeiten immer Phasenprüfer verwenden!"},
  {id:"sicherheitsabstand",kat:"Sicherheit",titel:"5 Sicherheitsregeln",
   inhalt:"1. Freischalten: Spannungsversorgung abschalten. 2. Gegen Wiedereinschalten sichern: Schloss/Schild 'Nicht einschalten'. 3. Spannungsfreiheit feststellen: mit Spannungsprüfer an allen Polen. 4. Erden und kurzschliessen (bei Mittelspannung). 5. Benachbarte, unter Spannung stehende Teile abdecken oder absperren. Diese Regeln retten Leben!"},
];

/* ===== HAUPTFUNKTION ===== */
function renderElektriker(){
  const el=document.getElementById("view-elektriker");
  if(!el) return;
  elDB();
  switch(_elView){
    case "theorie": renderElTheorie(el); break;
    case "thema": renderElThema(el); break;
    case "berechnungen": renderElBerechnungen(el); break;
    case "simulator": renderElSimulator(el); break;
    case "werkzeuge": renderElWerkzeuge(el); break;
    case "vorschriften": renderElVorschriften(el); break;
    case "pruefungen": renderElPruefungen(el); break;
    case "statistiken": renderElStatistiken(el); break;
    default: renderElDashboard(el);
  }
}

function elGo(view){ _elView=view; renderElektriker(); window.scrollTo({top:0,behavior:"smooth"}); }
function elBack(){
  const backs={thema:"theorie",theorie:"dashboard",berechnungen:"dashboard",simulator:"dashboard",werkzeuge:"dashboard",vorschriften:"dashboard",pruefungen:"dashboard",statistiken:"dashboard"};
  _elView=backs[_elView]||"dashboard";
  renderElektriker();
  window.scrollTo({top:0,behavior:"smooth"});
}

/* ===== DASHBOARD ===== */
function renderElDashboard(el){
  const d=elDB();
  const today=iso(new Date());
  const themenCount=EL_THEMEN.length;
  const gelernt=Object.keys(d.fortschritt||{}).length;
  const pct=Math.round(gelernt/themenCount*100);
  const streak=d.streak||0;

  el.innerHTML=`
<div style="background:linear-gradient(135deg,#f59e0b,#dc2626);border-radius:0 0 32px 32px;padding:20px 20px 36px;margin:-14px -16px 20px;color:#fff;position:relative;overflow:hidden">
  <div style="position:absolute;top:-60px;right:-60px;width:220px;height:220px;background:rgba(255,255,255,.06);border-radius:50%"></div>
  <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
    <div style="font-size:40px">⚡</div>
    <div>
      <div style="font-size:12px;opacity:.8">BABAT ELEKTRIKER</div>
      <div style="font-size:22px;font-weight:800">Lernzentrum</div>
    </div>
    <div style="margin-left:auto;text-align:right">
      <div style="font-size:22px;font-weight:800">${streak}🔥</div>
      <div style="font-size:11px;opacity:.7">Tage-Streak</div>
    </div>
  </div>
  <div style="margin-bottom:10px">
    <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:6px">
      <span>Lernfortschritt</span><span>${pct}% (${gelernt}/${themenCount} Themen)</span>
    </div>
    <div style="background:rgba(255,255,255,.25);border-radius:99px;height:10px">
      <div style="background:#fff;border-radius:99px;height:10px;width:${pct}%;transition:width .5s"></div>
    </div>
  </div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
    <div style="background:rgba(255,255,255,.2);border-radius:14px;padding:10px;text-align:center;backdrop-filter:blur(10px)">
      <div style="font-size:20px;font-weight:800">${d.lernzeit||0}</div>
      <div style="font-size:10px;opacity:.8">Min gelernt</div>
    </div>
    <div style="background:rgba(255,255,255,.2);border-radius:14px;padding:10px;text-align:center;backdrop-filter:blur(10px)">
      <div style="font-size:20px;font-weight:800">${(d.pruefungen||[]).length}</div>
      <div style="font-size:10px;opacity:.8">Prüfungen</div>
    </div>
    <div style="background:rgba(255,255,255,.2);border-radius:14px;padding:10px;text-align:center;backdrop-filter:blur(10px)">
      <div style="font-size:20px;font-weight:800">${d.berechnungen||0}</div>
      <div style="font-size:10px;opacity:.8">Berechn.</div>
    </div>
  </div>
</div>

<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px">
  ${[
    {ico:"📚",lbl:"Theorie",sub:"14 Themen",view:"theorie",col:"#3b82f6"},
    {ico:"🧮",lbl:"Berechnungen",sub:"6 Rechner",view:"berechnungen",col:"#10b981"},
    {ico:"🔌",lbl:"Schaltungssim.",sub:"Interaktiv",view:"simulator",col:"#f97316"},
    {ico:"🔧",lbl:"Werkzeuge",sub:"8 Werkzeuge",view:"werkzeuge",col:"#8b5cf6"},
    {ico:"📋",lbl:"Vorschriften",sub:"NIN & NIV",view:"vorschriften",col:"#374151"},
    {ico:"📝",lbl:"Prüfungen",sub:"Quiz & Tests",view:"pruefungen",col:"#dc2626"},
  ].map(c=>`<div onclick="elGo('${c.view}')" style="background:var(--card);border-radius:18px;padding:16px;border:1px solid var(--border);cursor:pointer;active:opacity:.8">
    <div style="font-size:28px;margin-bottom:6px">${c.ico}</div>
    <div style="font-weight:700;font-size:15px">${c.lbl}</div>
    <div style="font-size:12px;color:var(--muted)">${c.sub}</div>
    <div style="height:3px;background:${c.col};border-radius:99px;margin-top:10px;width:60%"></div>
  </div>`).join("")}
</div>

<div onclick="elGo('statistiken')" style="background:var(--card);border-radius:18px;padding:16px;border:1px solid var(--border);cursor:pointer;margin-bottom:16px">
  <div style="display:flex;align-items:center;gap:10px">
    <div style="font-size:28px">📊</div>
    <div>
      <div style="font-weight:700">Meine Statistiken</div>
      <div style="font-size:12px;color:var(--muted)">Lernfortschritt, Fehleranalyse, Stärken & Schwächen</div>
    </div>
    <div style="margin-left:auto;font-size:18px;color:var(--muted)">→</div>
  </div>
</div>

${gelernt>0?`<div style="background:var(--card);border-radius:18px;padding:16px;border:1px solid var(--border);margin-bottom:16px">
  <div style="font-size:11px;color:var(--muted);font-weight:700;margin-bottom:12px">✅ BEREITS GELERNT</div>
  <div style="display:flex;flex-wrap:wrap;gap:8px">
    ${EL_THEMEN.filter(t=>d.fortschritt[t.id]).map(t=>`
      <span onclick="elGo('theorie')" style="background:${t.farbe}22;color:${t.farbe};border:1px solid ${t.farbe}44;border-radius:99px;padding:4px 10px;font-size:12px;font-weight:600;cursor:pointer">${t.ico} ${t.titel}</span>
    `).join("")}
  </div>
</div>`:""}

<div style="background:linear-gradient(135deg,#f59e0b22,#dc262622);border-radius:18px;padding:16px;border:1px solid #f59e0b44;margin-bottom:16px">
  <div style="font-size:11px;color:#f59e0b;font-weight:700;margin-bottom:8px">💡 TIPP DES TAGES</div>
  <div style="font-size:14px;line-height:1.6">${elTippDesTages()}</div>
</div>`;
}

function elTippDesTages(){
  const tipps=[
    "Bevor du an einer Leitung arbeitest: Spannungsfreiheit mit einem Spannungsprüfer feststellen — nie nur auf den Sicherungskasten vertrauen!",
    "Die 5 Sicherheitsregeln retten Leben: Freischalten → Sichern → Feststellen → Erden → Abdecken. In dieser Reihenfolge.",
    "FI-Schutzschalter monatlich mit der Prüftaste testen. Ein defekter FI schützt nicht.",
    "Spannungsfall bei langen Leitungen berechnen: mehr als 3% sind nach NIN nicht zulässig.",
    "Kabelfarben merken: Braun/Schwarz/Grau = Phase, Blau = Null, Grün-Gelb = PE.",
    "LS-Typ B für Haushaltsgeräte, Typ C für Motoren — verwechseln kann teuer werden.",
    "Aderendhülsen nicht vergessen! Litzen in Klemmen ohne Hülse lockern sich und können Brandgefahr verursachen.",
    "Messgeräte-Kategorie beachten: CAT III oder CAT IV für Installationsarbeiten — CAT I/II reicht nicht.",
    "Bei 400 V Drehstrom: Niemals die Phasenreihenfolge ignorieren — falsche Reihenfolge dreht Motoren rückwärts!",
    "Der FI-Schutzschalter schützt Personen, der LS schützt die Leitung — beide sind unverzichtbar.",
    "Nach dem Abisolieren immer den Leiter auf Kerben prüfen — eingekerbte Litzen brechen später.",
    "Steckdosen im Aussenbereich brauchen mindestens IP44 und einen 30-mA-FI.",
    "Vor dem Bohren immer mit dem Leitungssucher prüfen — Leitungen verlaufen oft senkrecht/waagrecht zu Dosen.",
    "Klemmstellen nach dem Anziehen mit leichtem Zug prüfen — lose Klemmen erzeugen Wärme.",
    "Bei Wechselschaltungen: die Korrespondierenden nicht mit dem Neutralleiter verwechseln.",
    "Schutzleiter (grün-gelb) niemals als aktiver Leiter verwenden — auch nicht kurzzeitig.",
    "Beim Messen zuerst die Messspitzen an einer bekannten Quelle prüfen (Eigentest).",
    "Reserve einplanen: Verteiler nie zu 100% belegen — mindestens 20% Platz für Erweiterungen lassen.",
    "Aderendhülsen immer passend zum Litzenquerschnitt wählen und vollständig crimpen.",
    "Leitungsquerschnitt und Sicherung müssen zusammenpassen — nie eine größere Sicherung als Notlösung einbauen.",
    "Bei Reihenklemmen die Anzugsdrehmomente des Herstellers einhalten (Drehmomentschraubendreher).",
    "FI-Typ B nur dort, wo Gleichfehlerströme möglich sind (z. B. Frequenzumrichter, PV, Ladestationen).",
    "Isolationswiderstand vor Inbetriebnahme messen — mindestens 1 MΩ nach NIN.",
    "Bei Feuchträumen die Zonen beachten: Zone 0/1/2 haben unterschiedliche IP- und Spannungsanforderungen.",
    "Kabel niemals über scharfe Kanten führen — Kantenschutz oder Leerrohr verwenden.",
    "Nach Arbeiten immer die Schutzleiterverbindung prüfen (Durchgangsmessung).",
    "Beschrifte jeden Stromkreis im Verteiler eindeutig — spätere Fehlersuche wird viel schneller.",
  ];
  const d=new Date();const start=new Date(d.getFullYear(),0,0);const tagImJahr=Math.floor((d-start)/86400000);
  return tipps[tagImJahr%tipps.length];
}

/* ===== THEORIE ÜBERSICHT ===== */
function renderElTheorie(el){
  const d=elDB();
  el.innerHTML=`
<div style="display:flex;align-items:center;gap:12px;margin-bottom:20px">
  <button onclick="elBack()" style="background:var(--panel2);border:none;border-radius:12px;padding:8px 12px;cursor:pointer;font-size:14px">← Zurück</button>
  <h2 style="margin:0;font-size:20px">📚 Theorie</h2>
</div>
<div style="display:flex;flex-direction:column;gap:10px">
  ${EL_THEMEN.map(t=>{
    const done=!!(d.fortschritt||{})[t.id];
    return`<div onclick="_elThemaId='${t.id}';elGo('thema')" style="background:var(--card);border-radius:16px;padding:14px 16px;border:1px solid ${done?"#22c55e55":"var(--border)"};cursor:pointer;display:flex;align-items:center;gap:12px">
      <div style="width:44px;height:44px;border-radius:12px;background:${t.farbe}22;display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0">${t.ico}</div>
      <div style="flex:1;min-width:0">
        <div style="font-weight:700;font-size:14px">${t.titel}</div>
        <div style="font-size:12px;color:var(--muted);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t.erkl.slice(0,60)}...</div>
      </div>
      <div style="font-size:18px;flex-shrink:0">${done?"✅":"→"}</div>
    </div>`;
  }).join("")}
</div>`;
}

/* ===== THEMA DETAIL ===== */
function renderElThema(el){
  const d=elDB();
  const t=EL_THEMEN.find(x=>x.id===_elThemaId);
  if(!t){elGo("theorie");return;}
  const done=!!(d.fortschritt||{})[t.id];

  el.innerHTML=`
<div style="display:flex;align-items:center;gap:12px;margin-bottom:20px">
  <button onclick="elBack()" style="background:var(--panel2);border:none;border-radius:12px;padding:8px 12px;cursor:pointer;font-size:14px">← Zurück</button>
  <h2 style="margin:0;font-size:18px">${t.ico} ${t.titel}</h2>
</div>

<div style="background:${t.farbe}22;border-left:4px solid ${t.farbe};border-radius:12px;padding:16px;margin-bottom:16px">
  <div style="font-size:14px;line-height:1.7">${t.erkl}</div>
</div>

<div class="card" style="margin-bottom:14px">
  <div style="font-size:11px;color:var(--muted);font-weight:700;margin-bottom:10px">📐 FORMELN</div>
  ${t.formeln.map(f=>`<div style="background:var(--panel2);border-radius:10px;padding:10px 14px;margin-bottom:8px;font-family:monospace;font-size:14px;font-weight:700;color:${t.farbe}">${f}</div>`).join("")}
</div>

<div class="card" style="margin-bottom:14px">
  <div style="font-size:11px;color:var(--muted);font-weight:700;margin-bottom:10px">💡 BEISPIEL</div>
  <div style="font-size:14px;line-height:1.6">${t.bsp}</div>
</div>

<div class="card" style="margin-bottom:14px">
  <div style="font-size:11px;color:var(--muted);font-weight:700;margin-bottom:10px">📌 WICHTIGE FAKTEN</div>
  ${t.fakten.map(f=>`<div style="display:flex;gap:8px;margin-bottom:8px;font-size:13px"><span style="color:${t.farbe};flex-shrink:0">▸</span><span>${f}</span></div>`).join("")}
</div>

<div class="card" style="margin-bottom:16px" id="el_quiz_card">
  <div style="font-size:11px;color:var(--muted);font-weight:700;margin-bottom:10px">🧠 QUIZ</div>
  <div style="font-size:14px;font-weight:600;margin-bottom:14px">${t.uebung.frage}</div>
  <div style="display:flex;flex-direction:column;gap:8px">
    ${t.uebung.antworten.map((a,i)=>`
      <button onclick="elQuizAntwort(${i})" id="el_qa_${i}" style="background:var(--panel2);border:2px solid var(--border);border-radius:12px;padding:12px 14px;text-align:left;cursor:pointer;font-size:14px;width:100%">
        ${String.fromCharCode(65+i)}) ${a}
      </button>
    `).join("")}
  </div>
  <div id="el_quiz_result" style="margin-top:12px"></div>
</div>

<button onclick="elThemaDone('${t.id}')" style="width:100%;background:${done?"#22c55e":"var(--ws-color)"};color:#fff;border:none;border-radius:14px;padding:14px;font-size:15px;font-weight:700;cursor:pointer;margin-bottom:16px">
  ${done?"✅ Bereits als gelernt markiert":"✅ Als gelernt markieren"}
</button>`;
}

function elQuizAntwort(idx){
  const t=EL_THEMEN.find(x=>x.id===_elThemaId);
  if(!t) return;
  const richtig=t.uebung.richtig;
  for(let i=0;i<t.uebung.antworten.length;i++){
    const btn=document.getElementById("el_qa_"+i);
    if(!btn) continue;
    btn.disabled=true;
    if(i===richtig) btn.style.background="#22c55e33", btn.style.borderColor="#22c55e";
    else if(i===idx && i!==richtig) btn.style.background="#ef444433", btn.style.borderColor="#ef4444";
  }
  const res=document.getElementById("el_quiz_result");
  if(res){
    if(idx===richtig){
      res.innerHTML=`<div style="background:#22c55e22;border-radius:10px;padding:10px 12px;font-size:13px;color:#22c55e;font-weight:600">✅ Richtig! ${t.uebung.erkl}</div>`;
      addXP("richtige_antwort");
    } else {
      res.innerHTML=`<div style="background:#ef444422;border-radius:10px;padding:10px 12px;font-size:13px;color:#ef4444;font-weight:600">❌ Leider falsch. ${t.uebung.erkl}</div>`;
      const d=elDB();
      if(!d.fehler) d.fehler=[];
      d.fehler.push({datum:iso(new Date()),thema:t.titel,frage:t.uebung.frage});
      save();
    }
  }
}

function elThemaDone(id){
  const d=elDB();
  if(!d.fortschritt) d.fortschritt={};
  if(d.fortschritt[id]){showToast("Bereits als gelernt markiert");return;}
  d.fortschritt[id]={datum:iso(new Date())};
  d.lernzeit=(d.lernzeit||0)+15;
  elUpdateStreak();
  save();
  addXP("lernzeit_30min");
  showToast("✅ Thema gelernt! +XP");
  launchKonfetti();
  elBack();
}

function elUpdateStreak(){
  const d=elDB();
  const today=iso(new Date());
  if(d.letzterTag===today) return;
  const yesterday=iso(new Date(Date.now()-86400000));
  d.streak=(d.letzterTag===yesterday)?(d.streak||0)+1:1;
  d.letzterTag=today;
}

/* ===== BERECHNUNGEN ===== */
function renderElBerechnungen(el){
  const modes=[
    {id:"ohm",ico:"📐",lbl:"Ohmsches Gesetz"},
    {id:"leistung",ico:"💡",lbl:"Leistung"},
    {id:"spfall",ico:"📉",lbl:"Spannungsfall"},
    {id:"kabel",ico:"🔌",lbl:"Kabelquerschnitt"},
    {id:"sicherung",ico:"⚡",lbl:"Sicherungsberechnung"},
    {id:"reihe_par",ico:"⇉",lbl:"Reihe / Parallel"},
  ];
  el.innerHTML=`
<div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
  <button onclick="elBack()" style="background:var(--panel2);border:none;border-radius:12px;padding:8px 12px;cursor:pointer;font-size:14px">← Zurück</button>
  <h2 style="margin:0">🧮 Berechnungen</h2>
</div>
<div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:8px;margin-bottom:16px">
  ${modes.map(m=>`<button onclick="_elCalcMode='${m.id}';renderElBerechnungen(document.getElementById('view-elektriker'))" style="flex-shrink:0;background:${_elCalcMode===m.id?"var(--ws-color)":"var(--panel2)"};color:${_elCalcMode===m.id?"#fff":"var(--txt)"};border:none;border-radius:12px;padding:8px 14px;cursor:pointer;font-size:13px;white-space:nowrap">${m.ico} ${m.lbl}</button>`).join("")}
</div>
<div id="el_calc_body">${elCalcHtml(_elCalcMode)}</div>`;
}

function elCalcHtml(mode){
  if(mode==="ohm") return `
<div class="card">
  <div style="font-weight:700;font-size:16px;margin-bottom:14px">📐 Ohmsches Gesetz — U = R × I</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px">
    <div><label style="font-size:12px;color:var(--muted)">Spannung U (V)</label><input id="el_U" type="number" placeholder="?" style="width:100%;padding:10px;border:1.5px solid var(--border);border-radius:10px;background:var(--panel2);color:var(--txt);font-size:15px;margin-top:4px"></div>
    <div><label style="font-size:12px;color:var(--muted)">Strom I (A)</label><input id="el_I" type="number" placeholder="?" style="width:100%;padding:10px;border:1.5px solid var(--border);border-radius:10px;background:var(--panel2);color:var(--txt);font-size:15px;margin-top:4px"></div>
    <div><label style="font-size:12px;color:var(--muted)">Widerstand R (Ω)</label><input id="el_R" type="number" placeholder="?" style="width:100%;padding:10px;border:1.5px solid var(--border);border-radius:10px;background:var(--panel2);color:var(--txt);font-size:15px;margin-top:4px"></div>
    <div style="display:flex;align-items:flex-end"><button onclick="elCalcOhm()" style="width:100%;background:var(--ws-color);color:#fff;border:none;border-radius:10px;padding:10px;cursor:pointer;font-weight:700">Berechnen</button></div>
  </div>
  <div id="el_res" style="font-size:14px;font-weight:600"></div>
  <div style="margin-top:12px;padding:10px;background:var(--panel2);border-radius:10px;font-size:12px;color:var(--muted)">Leer lassen was du berechnen möchtest. Gib zwei Werte ein.</div>
</div>`;

  if(mode==="leistung") return `
<div class="card">
  <div style="font-weight:700;font-size:16px;margin-bottom:14px">💡 Leistungsrechner — P = U × I</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px">
    <div><label style="font-size:12px;color:var(--muted)">Spannung U (V)</label><input id="el_pU" type="number" placeholder="?" style="width:100%;padding:10px;border:1.5px solid var(--border);border-radius:10px;background:var(--panel2);color:var(--txt);font-size:15px;margin-top:4px"></div>
    <div><label style="font-size:12px;color:var(--muted)">Strom I (A)</label><input id="el_pI" type="number" placeholder="?" style="width:100%;padding:10px;border:1.5px solid var(--border);border-radius:10px;background:var(--panel2);color:var(--txt);font-size:15px;margin-top:4px"></div>
    <div><label style="font-size:12px;color:var(--muted)">Leistung P (W)</label><input id="el_pP" type="number" placeholder="?" style="width:100%;padding:10px;border:1.5px solid var(--border);border-radius:10px;background:var(--panel2);color:var(--txt);font-size:15px;margin-top:4px"></div>
    <div><label style="font-size:12px;color:var(--muted)">Widerstand R (Ω)</label><input id="el_pR" type="number" placeholder="?" style="width:100%;padding:10px;border:1.5px solid var(--border);border-radius:10px;background:var(--panel2);color:var(--txt);font-size:15px;margin-top:4px"></div>
  </div>
  <button onclick="elCalcLeistung()" style="width:100%;background:var(--ws-color);color:#fff;border:none;border-radius:10px;padding:10px;cursor:pointer;font-weight:700;margin-bottom:12px">Berechnen</button>
  <div id="el_res" style="font-size:14px;font-weight:600"></div>
</div>`;

  if(mode==="spfall") return `
<div class="card">
  <div style="font-weight:700;font-size:16px;margin-bottom:4px">📉 Spannungsfall</div>
  <div style="font-size:12px;color:var(--muted);margin-bottom:14px">ΔU = (2 × L × I × ρ) / A</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px">
    <div><label style="font-size:12px;color:var(--muted)">Länge L (m)</label><input id="el_sfL" type="number" placeholder="50" style="width:100%;padding:10px;border:1.5px solid var(--border);border-radius:10px;background:var(--panel2);color:var(--txt);font-size:15px;margin-top:4px"></div>
    <div><label style="font-size:12px;color:var(--muted)">Strom I (A)</label><input id="el_sfI" type="number" placeholder="16" style="width:100%;padding:10px;border:1.5px solid var(--border);border-radius:10px;background:var(--panel2);color:var(--txt);font-size:15px;margin-top:4px"></div>
    <div><label style="font-size:12px;color:var(--muted)">Querschnitt A (mm²)</label><input id="el_sfA" type="number" placeholder="2.5" style="width:100%;padding:10px;border:1.5px solid var(--border);border-radius:10px;background:var(--panel2);color:var(--txt);font-size:15px;margin-top:4px"></div>
    <div><label style="font-size:12px;color:var(--muted)">Nennspannung (V)</label><input id="el_sfUn" type="number" value="230" style="width:100%;padding:10px;border:1.5px solid var(--border);border-radius:10px;background:var(--panel2);color:var(--txt);font-size:15px;margin-top:4px"></div>
  </div>
  <div style="margin-bottom:10px"><label style="font-size:12px;color:var(--muted)">Material</label><div style="display:flex;gap:8px;margin-top:6px">
    <button id="el_sfCu" onclick="document.getElementById('el_sfCu').style.background='var(--ws-color)';document.getElementById('el_sfAl').style.background='var(--panel2)';window._elSfMat=0.0172" style="flex:1;background:var(--ws-color);color:#fff;border:none;border-radius:10px;padding:8px;cursor:pointer">Kupfer</button>
    <button id="el_sfAl" onclick="document.getElementById('el_sfAl').style.background='var(--ws-color)';document.getElementById('el_sfCu').style.background='var(--panel2)';window._elSfMat=0.028" style="flex:1;background:var(--panel2);border:none;border-radius:10px;padding:8px;cursor:pointer">Aluminium</button>
  </div></div>
  <button onclick="elCalcSpfall()" style="width:100%;background:var(--ws-color);color:#fff;border:none;border-radius:10px;padding:10px;cursor:pointer;font-weight:700;margin-bottom:12px">Berechnen</button>
  <div id="el_res"></div>
</div>`;

  if(mode==="kabel") return `
<div class="card">
  <div style="font-weight:700;font-size:16px;margin-bottom:4px">🔌 Kabelquerschnitt</div>
  <div style="font-size:12px;color:var(--muted);margin-bottom:14px">A = (2 × ρ × L × I) / ΔU_max</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px">
    <div><label style="font-size:12px;color:var(--muted)">Strom I (A)</label><input id="el_kI" type="number" placeholder="16" style="width:100%;padding:10px;border:1.5px solid var(--border);border-radius:10px;background:var(--panel2);color:var(--txt);font-size:15px;margin-top:4px"></div>
    <div><label style="font-size:12px;color:var(--muted)">Länge L (m)</label><input id="el_kL" type="number" placeholder="30" style="width:100%;padding:10px;border:1.5px solid var(--border);border-radius:10px;background:var(--panel2);color:var(--txt);font-size:15px;margin-top:4px"></div>
    <div><label style="font-size:12px;color:var(--muted)">Nennspannung (V)</label><input id="el_kUn" type="number" value="230" style="width:100%;padding:10px;border:1.5px solid var(--border);border-radius:10px;background:var(--panel2);color:var(--txt);font-size:15px;margin-top:4px"></div>
    <div><label style="font-size:12px;color:var(--muted)">Max. Spannungsfall %</label><input id="el_kDU" type="number" value="3" style="width:100%;padding:10px;border:1.5px solid var(--border);border-radius:10px;background:var(--panel2);color:var(--txt);font-size:15px;margin-top:4px"></div>
  </div>
  <button onclick="elCalcKabel()" style="width:100%;background:var(--ws-color);color:#fff;border:none;border-radius:10px;padding:10px;cursor:pointer;font-weight:700;margin-bottom:12px">Mindestquerschnitt berechnen</button>
  <div id="el_res"></div>
</div>`;

  if(mode==="sicherung") return `
<div class="card">
  <div style="font-weight:700;font-size:16px;margin-bottom:14px">⚡ Sicherungsberechnung</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px">
    <div><label style="font-size:12px;color:var(--muted)">Leistung P (W)</label><input id="el_siP" type="number" placeholder="3000" style="width:100%;padding:10px;border:1.5px solid var(--border);border-radius:10px;background:var(--panel2);color:var(--txt);font-size:15px;margin-top:4px"></div>
    <div><label style="font-size:12px;color:var(--muted)">Spannung U (V)</label><input id="el_siU" type="number" value="230" style="width:100%;padding:10px;border:1.5px solid var(--border);border-radius:10px;background:var(--panel2);color:var(--txt);font-size:15px;margin-top:4px"></div>
    <div><label style="font-size:12px;color:var(--muted)">cos φ (Leistungsfaktor)</label><input id="el_siPF" type="number" value="1" step="0.01" min="0.1" max="1" style="width:100%;padding:10px;border:1.5px solid var(--border);border-radius:10px;background:var(--panel2);color:var(--txt);font-size:15px;margin-top:4px"></div>
    <div><label style="font-size:12px;color:var(--muted)">Gleichzeitigkeitsfaktor</label><input id="el_siGF" type="number" value="1" step="0.1" min="0.1" max="1" style="width:100%;padding:10px;border:1.5px solid var(--border);border-radius:10px;background:var(--panel2);color:var(--txt);font-size:15px;margin-top:4px"></div>
  </div>
  <button onclick="elCalcSicherung()" style="width:100%;background:var(--ws-color);color:#fff;border:none;border-radius:10px;padding:10px;cursor:pointer;font-weight:700;margin-bottom:12px">LS-Nennstrom berechnen</button>
  <div id="el_res"></div>
</div>`;

  if(mode==="reihe_par") return `
<div class="card">
  <div style="font-weight:700;font-size:16px;margin-bottom:14px">⇉ Reihe / Parallel</div>
  <div style="margin-bottom:10px"><label style="font-size:12px;color:var(--muted)">Widerstände (kommagetrennt, Ω)</label>
    <input id="el_rpR" placeholder="z.B. 10, 20, 30" style="width:100%;padding:10px;border:1.5px solid var(--border);border-radius:10px;background:var(--panel2);color:var(--txt);font-size:15px;margin-top:4px">
  </div>
  <div style="display:flex;gap:8px;margin-bottom:14px">
    <button id="el_rp_r" onclick="window._elRpMode='reihe';document.getElementById('el_rp_r').style.background='var(--ws-color)';document.getElementById('el_rp_p').style.background='var(--panel2)'" style="flex:1;background:var(--ws-color);color:#fff;border:none;border-radius:10px;padding:8px;cursor:pointer">Reihenschaltung</button>
    <button id="el_rp_p" onclick="window._elRpMode='parallel';document.getElementById('el_rp_p').style.background='var(--ws-color)';document.getElementById('el_rp_r').style.background='var(--panel2)'" style="flex:1;background:var(--panel2);border:none;border-radius:10px;padding:8px;cursor:pointer">Parallelschaltung</button>
  </div>
  <div style="margin-bottom:10px"><label style="font-size:12px;color:var(--muted)">Betriebsspannung U (V) — optional</label>
    <input id="el_rpU" type="number" placeholder="230" style="width:100%;padding:10px;border:1.5px solid var(--border);border-radius:10px;background:var(--panel2);color:var(--txt);font-size:15px;margin-top:4px">
  </div>
  <button onclick="elCalcReihe()" style="width:100%;background:var(--ws-color);color:#fff;border:none;border-radius:10px;padding:10px;cursor:pointer;font-weight:700;margin-bottom:12px">Berechnen</button>
  <div id="el_res"></div>
</div>`;
  return "";
}

function elRes(html){ const r=document.getElementById("el_res"); if(r) r.innerHTML=html; }

function elCalcOhm(){
  const U=parseFloat(document.getElementById("el_U").value);
  const I=parseFloat(document.getElementById("el_I").value);
  const R=parseFloat(document.getElementById("el_R").value);
  const d=elDB(); d.berechnungen=(d.berechnungen||0)+1; save();
  if(!isNaN(I)&&!isNaN(R)) return elRes(`<div class="el-result">⚡ U = R × I = ${R} × ${I} = <strong>${(R*I).toFixed(3)} V</strong></div>`);
  if(!isNaN(U)&&!isNaN(R)) return elRes(`<div class="el-result">⚡ I = U / R = ${U} / ${R} = <strong>${(U/R).toFixed(3)} A</strong></div>`);
  if(!isNaN(U)&&!isNaN(I)) return elRes(`<div class="el-result">⚡ R = U / I = ${U} / ${I} = <strong>${(U/I).toFixed(3)} Ω</strong></div>`);
  elRes(`<div style="color:var(--danger);font-size:13px">Bitte genau 2 Werte eingeben.</div>`);
}

function elCalcLeistung(){
  const U=parseFloat(document.getElementById("el_pU").value);
  const I=parseFloat(document.getElementById("el_pI").value);
  const P=parseFloat(document.getElementById("el_pP").value);
  const R=parseFloat(document.getElementById("el_pR").value);
  const d=elDB(); d.berechnungen=(d.berechnungen||0)+1; save();
  let res="";
  if(!isNaN(U)&&!isNaN(I)) res+=`P = U × I = ${(U*I).toFixed(1)} W<br>`;
  if(!isNaN(U)&&!isNaN(R)) res+=`P = U² / R = ${(U*U/R).toFixed(1)} W<br>`;
  if(!isNaN(I)&&!isNaN(R)) res+=`P = I² × R = ${(I*I*R).toFixed(1)} W<br>`;
  if(!isNaN(P)&&!isNaN(U)) res+=`I = P / U = ${(P/U).toFixed(3)} A<br>`;
  if(!isNaN(P)&&!isNaN(I)) res+=`U = P / I = ${(P/I).toFixed(2)} V<br>`;
  if(res) elRes(`<div class="el-result">${res}</div>`);
  else elRes(`<div style="color:var(--danger);font-size:13px">Bitte mindestens 2 Werte eingeben.</div>`);
}

function elCalcSpfall(){
  const L=parseFloat(document.getElementById("el_sfL").value);
  const I=parseFloat(document.getElementById("el_sfI").value);
  const A=parseFloat(document.getElementById("el_sfA").value);
  const Un=parseFloat(document.getElementById("el_sfUn").value)||230;
  const rho=window._elSfMat||0.0172;
  if(isNaN(L)||isNaN(I)||isNaN(A)){elRes(`<div style="color:var(--danger)">Alle Felder ausfüllen!</div>`);return;}
  const dU=(2*L*I*rho)/A;
  const dUPct=dU/Un*100;
  const ok=dUPct<=3;
  const d=elDB(); d.berechnungen=(d.berechnungen||0)+1; save();
  elRes(`<div style="background:${ok?"#22c55e22":"#ef444422"};border:1px solid ${ok?"#22c55e":"#ef4444"};border-radius:12px;padding:14px">
    <div style="font-size:16px;font-weight:700;color:${ok?"#22c55e":"#ef4444"}">${ok?"✅":"❌"} ΔU = ${dU.toFixed(2)} V (${dUPct.toFixed(2)}%)</div>
    <div style="font-size:13px;margin-top:6px">${ok?"Spannungsfall zulässig (≤ 3% nach NIN)":"Spannungsfall zu gross! Grösseren Querschnitt oder kürzere Leitung wählen."}</div>
    ${!ok?`<div style="font-size:12px;margin-top:8px;color:var(--muted)">Empfehlung: A = ${Math.ceil((2*L*I*rho)/(Un*0.03)*10)/10} mm² oder mehr</div>`:""}
  </div>`);
}

function elCalcKabel(){
  const I=parseFloat(document.getElementById("el_kI").value);
  const L=parseFloat(document.getElementById("el_kL").value);
  const Un=parseFloat(document.getElementById("el_kUn").value)||230;
  const dUPct=parseFloat(document.getElementById("el_kDU").value)||3;
  if(isNaN(I)||isNaN(L)){elRes(`<div style="color:var(--danger)">Alle Felder ausfüllen!</div>`);return;}
  const dUmax=Un*dUPct/100;
  const A=(2*0.0172*L*I)/dUmax;
  const stdQuerschn=[1,1.5,2.5,4,6,10,16,25,35];
  const empf=stdQuerschn.find(q=>q>=A)||35;
  const d=elDB(); d.berechnungen=(d.berechnungen||0)+1; save();
  elRes(`<div style="background:var(--panel2);border-radius:12px;padding:14px">
    <div style="font-size:15px;font-weight:700">Berechnet: ${A.toFixed(2)} mm²</div>
    <div style="font-size:16px;font-weight:800;color:var(--ws-color);margin-top:4px">✅ Empfehlung: ${empf} mm² Kupfer</div>
    <div style="font-size:12px;color:var(--muted);margin-top:8px">Bei ${I} A und ${L} m Länge, max. ${dUPct}% Spannungsfall (${dUmax.toFixed(1)} V)</div>
  </div>`);
}

function elCalcSicherung(){
  const P=parseFloat(document.getElementById("el_siP").value);
  const U=parseFloat(document.getElementById("el_siU").value)||230;
  const pf=parseFloat(document.getElementById("el_siPF").value)||1;
  const gf=parseFloat(document.getElementById("el_siGF").value)||1;
  if(isNaN(P)){elRes(`<div style="color:var(--danger)">Leistung eingeben!</div>`);return;}
  const I=P/(U*pf)*gf;
  const stdLS=[6,10,13,16,20,25,32,40,50,63];
  const ls=stdLS.find(l=>l>=I*1.25)||63;
  const d=elDB(); d.berechnungen=(d.berechnungen||0)+1; save();
  elRes(`<div style="background:var(--panel2);border-radius:12px;padding:14px">
    <div style="font-size:13px;color:var(--muted)">Betriebsstrom: ${I.toFixed(2)} A</div>
    <div style="font-size:16px;font-weight:800;color:var(--ws-color);margin-top:4px">⚡ LS-Nennstrom: ${ls} A</div>
    <div style="font-size:12px;color:var(--muted);margin-top:8px">Empfohlener Querschnitt: ${ls<=16?"2.5":ls<=25?"4":ls<=32?"6":"10"} mm² Kupfer</div>
  </div>`);
}

function elCalcReihe(){
  const raw=document.getElementById("el_rpR").value;
  const Rs=raw.split(/[,;\s]+/).map(Number).filter(n=>!isNaN(n)&&n>0);
  if(!Rs.length){elRes(`<div style="color:var(--danger)">Widerstände eingeben!</div>`);return;}
  const U=parseFloat(document.getElementById("el_rpU").value);
  const mode=window._elRpMode||"reihe";
  const d=elDB(); d.berechnungen=(d.berechnungen||0)+1; save();
  let Rges,details="";
  if(mode==="reihe"){
    Rges=Rs.reduce((a,b)=>a+b,0);
    details=`R_ges = ${Rs.join(" + ")} = ${Rges.toFixed(3)} Ω`;
  } else {
    const inv=Rs.reduce((a,r)=>a+1/r,0);
    Rges=1/inv;
    details=`1/R_ges = ${Rs.map(r=>"1/"+r).join(" + ")} → R_ges = ${Rges.toFixed(3)} Ω`;
  }
  const Iges=!isNaN(U)?U/Rges:null;
  elRes(`<div style="background:var(--panel2);border-radius:12px;padding:14px">
    <div style="font-size:15px;font-weight:700">${details}</div>
    ${Iges!==null?`<div style="font-size:13px;color:var(--muted);margin-top:6px">I = ${U}/${Rges.toFixed(2)} = ${Iges.toFixed(3)} A</div>`:""}
    ${mode==="reihe"&&Iges?`<div style="font-size:12px;margin-top:8px">${Rs.map((r,i)=>`U${i+1} = ${(Iges*r).toFixed(2)} V`).join(" | ")}</div>`:""}
    ${mode==="parallel"&&!isNaN(U)?`<div style="font-size:12px;margin-top:8px">${Rs.map((r,i)=>`I${i+1} = ${(U/r).toFixed(3)} A`).join(" | ")}</div>`:""}
  </div>`);
}

/* ===== SCHALTUNGSSIMULATOR ===== */
const EL_SIM_COMPS={
  lampe:{ico:"💡",lbl:"Lampe",color:"#f59e0b"},
  schalter:{ico:"⭘",lbl:"Schalter",color:"#6366f1"},
  steckdose:{ico:"🔌",lbl:"Steckdose",color:"#3b82f6"},
  fi:{ico:"🛡️",lbl:"FI",color:"#10b981"},
  ls:{ico:"⚡",lbl:"LS",color:"#dc2626"},
  leitung:{ico:"━",lbl:"Leitung",color:"#6b7280"},
};

function renderElSimulator(el){
  el.innerHTML=`
<div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
  <button onclick="elBack()" style="background:var(--panel2);border:none;border-radius:12px;padding:8px 12px;cursor:pointer;font-size:14px">← Zurück</button>
  <h2 style="margin:0;font-size:18px">🔌 Schaltungssimulator</h2>
</div>

<div style="background:var(--card);border-radius:16px;border:1px solid var(--border);padding:12px;margin-bottom:12px">
  <div style="font-size:11px;color:var(--muted);font-weight:700;margin-bottom:10px">BAUTEILE</div>
  <div style="display:flex;gap:8px;flex-wrap:wrap">
    ${Object.entries(EL_SIM_COMPS).map(([k,v])=>`
      <button onclick="elSimSelect('${k}')" id="el_sim_btn_${k}" style="background:${_elSimSelected===k?v.color+"33":"var(--panel2)"};border:2px solid ${_elSimSelected===k?v.color:"var(--border)"};border-radius:10px;padding:8px 12px;cursor:pointer;font-size:13px">${v.ico} ${v.lbl}</button>
    `).join("")}
    <button onclick="elSimClear()" style="background:#ef444422;border:2px solid #ef4444;border-radius:10px;padding:8px 12px;cursor:pointer;font-size:13px;color:#ef4444">🗑️ Leeren</button>
  </div>
</div>

<div style="background:var(--card);border-radius:16px;border:1px solid var(--border);overflow:hidden;margin-bottom:12px">
  <div style="font-size:11px;color:var(--muted);font-weight:700;padding:10px 12px;border-bottom:1px solid var(--border)">SCHALTFELD — Tippe eine Zelle um ein Bauteil zu platzieren</div>
  <div id="el_sim_grid" style="display:grid;grid-template-columns:repeat(8,1fr);gap:2px;padding:8px;background:var(--panel2)">
    ${Array.from({length:48},(_,i)=>elSimCellHtml(i)).join("")}
  </div>
</div>

<div style="display:flex;gap:10px;margin-bottom:12px">
  <button onclick="elSimValidate()" style="flex:1;background:var(--ws-color);color:#fff;border:none;border-radius:12px;padding:12px;cursor:pointer;font-weight:700">✅ Schaltung prüfen</button>
  <button onclick="elSimExample()" style="flex:1;background:var(--panel2);border:1px solid var(--border);border-radius:12px;padding:12px;cursor:pointer;font-weight:600">📖 Beispiel laden</button>
</div>

<div id="el_sim_result"></div>

<div style="background:var(--card);border-radius:16px;padding:14px;border:1px solid var(--border);margin-bottom:12px">
  <div style="font-size:11px;color:var(--muted);font-weight:700;margin-bottom:10px">💡 ANLEITUNG</div>
  <div style="font-size:13px;line-height:1.7">1. Bauteil auswählen (oben)<br>2. Auf Zelle tippen → platzieren<br>3. Gleiche Zelle tippen → entfernen<br>4. "Schaltung prüfen" → Analyse<br>5. "Beispiel" → vorgefertigte Schaltung</div>
</div>`;
}

function elSimCellHtml(i){
  const comp=_elSimCells[i];
  const c=comp?EL_SIM_COMPS[comp]:null;
  return`<div onclick="elSimPlace(${i})" style="aspect-ratio:1;background:${c?c.color+"33":"var(--card)"};border:1.5px solid ${c?c.color:"var(--border)"};border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:${c?"16px":"12px"};cursor:pointer;transition:.15s">${c?c.ico:""}</div>`;
}

function elSimSelect(k){
  _elSimSelected=_elSimSelected===k?null:k;
  renderElSimulator(document.getElementById("view-elektriker"));
}

function elSimPlace(i){
  if(!_elSimSelected){
    if(_elSimCells[i]) delete _elSimCells[i];
  } else if(_elSimCells[i]===_elSimSelected){
    delete _elSimCells[i];
  } else {
    _elSimCells[i]=_elSimSelected;
  }
  const grid=document.getElementById("el_sim_grid");
  if(grid) grid.innerHTML=Array.from({length:48},(_,j)=>elSimCellHtml(j)).join("");
}

function elSimClear(){
  _elSimCells={};
  renderElSimulator(document.getElementById("view-elektriker"));
}

function elSimExample(){
  _elSimCells={};
  _elSimCells[0]="ls"; _elSimCells[1]="leitung"; _elSimCells[2]="fi";
  _elSimCells[3]="leitung"; _elSimCells[4]="schalter"; _elSimCells[5]="leitung";
  _elSimCells[6]="lampe"; _elSimCells[9]="leitung"; _elSimCells[17]="steckdose";
  renderElSimulator(document.getElementById("view-elektriker"));
}

function elSimValidate(){
  const cells=Object.values(_elSimCells);
  const res=document.getElementById("el_sim_result");
  if(!res) return;
  const hasLS=cells.includes("ls"), hasFI=cells.includes("fi");
  const hasLampe=cells.includes("lampe"), hasSteckdose=cells.includes("steckdose");
  const hasSchalter=cells.includes("schalter");
  const hasLeitung=cells.includes("leitung");
  const count=cells.length;

  if(count===0){res.innerHTML=`<div style="background:#ef444422;border:1px solid #ef4444;border-radius:12px;padding:14px;font-size:14px">❌ Keine Bauteile platziert. Bitte erst eine Schaltung aufbauen.</div>`;return;}

  const tipps=[];
  if(!hasLS) tipps.push("⚡ Kein Leitungsschutzschalter (LS) vorhanden — Leitungsschutz fehlt!");
  if(!hasFI && (hasSteckdose||hasLampe)) tipps.push("🛡️ Kein FI-Schutzschalter — Personenschutz fehlt (Pflicht nach NIN)!");
  if(hasLampe&&!hasSchalter) tipps.push("💡 Lampe ohne Schalter — wie soll man sie ausschalten?");
  if(!hasLeitung) tipps.push("━ Keine Leitungen — Bauteile müssen verbunden sein.");

  const ok=tipps.length===0;
  const d=elDB(); d.schaltungen=(d.schaltungen||0)+1; save();

  res.innerHTML=`<div style="background:${ok?"#22c55e22":"#f59e0b22"};border:1px solid ${ok?"#22c55e":"#f59e0b"};border-radius:12px;padding:14px">
    <div style="font-size:15px;font-weight:700;color:${ok?"#22c55e":"#f59e0b"};margin-bottom:10px">${ok?"✅ Schaltung sieht gut aus!":"⚠️ Hinweise zur Schaltung"}</div>
    ${tipps.length?tipps.map(t=>`<div style="font-size:13px;margin-bottom:6px">▸ ${t}</div>`).join(""):"<div style='font-size:13px'>Alle Schutzeinrichtungen vorhanden. Gute Arbeit!</div>"}
    <div style="font-size:12px;color:var(--muted);margin-top:10px">${count} Bauteile platziert: ${[...new Set(cells)].map(c=>EL_SIM_COMPS[c]?.lbl||c).join(", ")}</div>
  </div>`;
}

/* ===== WERKZEUGE ===== */
function renderElWerkzeuge(el){
  el.innerHTML=`
<div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
  <button onclick="elBack()" style="background:var(--panel2);border:none;border-radius:12px;padding:8px 12px;cursor:pointer;font-size:14px">← Zurück</button>
  <h2 style="margin:0">🔧 Werkzeuge</h2>
</div>
<div style="display:flex;flex-direction:column;gap:12px">
  ${EL_WERKZEUGE.map(w=>`
    <div class="card">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px">
        <div style="font-size:32px">${w.ico}</div>
        <div>
          <div style="font-weight:700;font-size:15px">${w.name}</div>
          <div style="font-size:11px;color:var(--muted);font-weight:600">${w.typ}</div>
        </div>
      </div>
      <div style="font-size:13px;line-height:1.6;margin-bottom:10px">${w.beschr}</div>
      <div style="background:var(--panel2);border-radius:10px;padding:10px;margin-bottom:10px">
        <div style="font-size:11px;color:var(--muted);font-weight:700;margin-bottom:4px">ANWENDUNG</div>
        <div style="font-size:13px">${w.anwendung}</div>
      </div>
      <div style="background:#ef444411;border-radius:10px;padding:10px">
        <div style="font-size:11px;color:#ef4444;font-weight:700;margin-bottom:6px">⚠️ SICHERHEITSHINWEISE</div>
        ${w.sicherheit.map(s=>`<div style="font-size:12px;margin-bottom:4px;display:flex;gap:6px"><span style="color:#ef4444">▸</span><span>${s}</span></div>`).join("")}
      </div>
    </div>
  `).join("")}
</div>`;
}

/* ===== VORSCHRIFTEN ===== */
function renderElVorschriften(el){
  const kat=[...new Set(EL_VORSCHRIFTEN.map(v=>v.kat))];
  const such=_elVorschriftSuche.toLowerCase();
  const gefiltert=EL_VORSCHRIFTEN.filter(v=>!such||v.titel.toLowerCase().includes(such)||v.inhalt.toLowerCase().includes(such));

  el.innerHTML=`
<div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
  <button onclick="elBack()" style="background:var(--panel2);border:none;border-radius:12px;padding:8px 12px;cursor:pointer;font-size:14px">← Zurück</button>
  <h2 style="margin:0">📋 Vorschriften & NIN</h2>
</div>
<div style="margin-bottom:14px"><input value="${esc(_elVorschriftSuche)}" placeholder="🔍 Vorschriften durchsuchen..." oninput="_elVorschriftSuche=this.value;renderElVorschriften(document.getElementById('view-elektriker'))" style="width:100%;padding:12px;border:1.5px solid var(--border);border-radius:12px;background:var(--panel2);color:var(--txt);font-size:14px;outline:none"></div>
<div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:8px;margin-bottom:14px">
  ${kat.map(k=>`<span style="flex-shrink:0;background:var(--panel2);border:1px solid var(--border);border-radius:99px;padding:4px 12px;font-size:12px;font-weight:600">${k}</span>`).join("")}
</div>
<div style="display:flex;flex-direction:column;gap:10px">
  ${gefiltert.length?gefiltert.map(v=>`
    <div class="card">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
        <span style="background:var(--panel2);border-radius:99px;padding:2px 10px;font-size:11px;font-weight:700;color:var(--muted)">${v.kat}</span>
        <div style="font-weight:700;font-size:14px">${v.titel}</div>
      </div>
      <div style="font-size:13px;line-height:1.7">${v.inhalt}</div>
    </div>
  `).join(""):`<div style="text-align:center;padding:40px;color:var(--muted)">Keine Vorschriften gefunden.</div>`}
</div>`;
}

/* ===== PRÜFUNGEN ===== */
function renderElPruefungen(el){
  const d=elDB();
  if(_elPruefungAktiv){renderElPruefungAktiv(el);return;}

  const letzteP=(d.pruefungen||[]).slice(-5).reverse();
  el.innerHTML=`
<div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
  <button onclick="elBack()" style="background:var(--panel2);border:none;border-radius:12px;padding:8px 12px;cursor:pointer;font-size:14px">← Zurück</button>
  <h2 style="margin:0">📝 Prüfungen</h2>
</div>

<div style="display:flex;flex-direction:column;gap:12px;margin-bottom:20px">
  <div onclick="elStartPruefung(5,'mini')" style="background:linear-gradient(135deg,#22c55e,#16a34a);border-radius:18px;padding:20px;color:#fff;cursor:pointer">
    <div style="font-size:24px;margin-bottom:8px">⚡</div>
    <div style="font-weight:800;font-size:18px">Mini-Quiz</div>
    <div style="opacity:.85;font-size:13px;margin-top:4px">5 Fragen · ca. 3 Minuten · Täglich empfohlen</div>
  </div>
  <div onclick="elStartPruefung(10,'theorie')" style="background:linear-gradient(135deg,#3b82f6,#2563eb);border-radius:18px;padding:20px;color:#fff;cursor:pointer">
    <div style="font-size:24px;margin-bottom:8px">📚</div>
    <div style="font-weight:800;font-size:18px">Theorieprüfung</div>
    <div style="opacity:.85;font-size:13px;margin-top:4px">10 Fragen · ca. 10 Minuten · Wöchentlich</div>
  </div>
  <div onclick="elStartPruefung(14,'gross')" style="background:linear-gradient(135deg,#f59e0b,#dc2626);border-radius:18px;padding:20px;color:#fff;cursor:pointer">
    <div style="font-size:24px;margin-bottom:8px">🏆</div>
    <div style="font-weight:800;font-size:18px">Grosse Prüfung</div>
    <div style="opacity:.85;font-size:13px;margin-top:4px">Alle ${EL_THEMEN.length} Themen · ca. 20 Minuten · Monatlich</div>
  </div>
</div>

${letzteP.length?`<div class="card">
  <div style="font-size:11px;color:var(--muted);font-weight:700;margin-bottom:12px">📊 LETZTE PRÜFUNGEN</div>
  ${letzteP.map(p=>{
    const pct=Math.round(p.richtig/p.total*100);
    return`<div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;padding:10px;background:var(--panel2);border-radius:10px">
      <div style="font-size:22px">${pct>=80?"🏆":pct>=60?"👍":"📖"}</div>
      <div style="flex:1">
        <div style="font-weight:600;font-size:13px">${p.typ} — ${p.datum}</div>
        <div style="font-size:12px;color:var(--muted)">${p.richtig}/${p.total} richtig</div>
      </div>
      <div style="font-size:18px;font-weight:800;color:${pct>=80?"#22c55e":pct>=60?"#f59e0b":"#ef4444"}">${pct}%</div>
    </div>`;
  }).join("")}
</div>`:""}`;
}

function elStartPruefung(count,typ){
  const alle=EL_THEMEN.map(t=>({...t.uebung,thema:t.titel,ico:t.ico}));
  const fragen=alle.sort(()=>Math.random()-.5).slice(0,Math.min(count,alle.length));
  _elPruefungAktiv={fragen,typ,current:0,richtig:0,antworten:[]};
  renderElPruefungen(document.getElementById("view-elektriker"));
}

function renderElPruefungAktiv(el){
  const p=_elPruefungAktiv;
  const f=p.fragen[p.current];
  const total=p.fragen.length;
  const pct=Math.round(p.current/total*100);

  el.innerHTML=`
<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
  <button onclick="_elPruefungAktiv=null;renderElPruefungen(document.getElementById('view-elektriker'))" style="background:var(--panel2);border:none;border-radius:12px;padding:8px 12px;cursor:pointer;font-size:14px">✕ Abbrechen</button>
  <span style="font-size:13px;font-weight:600;color:var(--muted)">${p.current+1} / ${total}</span>
</div>
<div style="background:var(--panel2);border-radius:99px;height:8px;margin-bottom:20px">
  <div style="background:var(--ws-color);border-radius:99px;height:8px;width:${pct}%;transition:width .3s"></div>
</div>
<div style="font-size:11px;color:var(--muted);font-weight:700;margin-bottom:8px">${f.ico||"⚡"} ${f.thema||"Frage"}</div>
<div style="font-size:16px;font-weight:700;line-height:1.5;margin-bottom:20px">${f.frage}</div>
<div style="display:flex;flex-direction:column;gap:10px" id="el_prf_antworten">
  ${f.antworten.map((a,i)=>`
    <button onclick="elPruefungAntwort(${i})" id="el_prf_a${i}" style="background:var(--panel2);border:2px solid var(--border);border-radius:14px;padding:14px 16px;text-align:left;cursor:pointer;font-size:14px;width:100%;font-family:inherit">
      <span style="font-weight:700">${String.fromCharCode(65+i)})</span> ${a}
    </button>
  `).join("")}
</div>
<div id="el_prf_result" style="margin-top:14px"></div>`;
}

function elPruefungAntwort(idx){
  const p=_elPruefungAktiv;
  const f=p.fragen[p.current];
  const richtig=f.richtig;
  for(let i=0;i<f.antworten.length;i++){
    const btn=document.getElementById("el_prf_a"+i);
    if(!btn) continue;
    btn.disabled=true;
    if(i===richtig) btn.style.background="#22c55e33", btn.style.borderColor="#22c55e";
    else if(i===idx&&i!==richtig) btn.style.background="#ef444433", btn.style.borderColor="#ef4444";
  }
  const korrekt=idx===richtig;
  if(korrekt) p.richtig++;
  const res=document.getElementById("el_prf_result");
  if(res) res.innerHTML=`<div style="background:${korrekt?"#22c55e22":"#ef444422"};border:1px solid ${korrekt?"#22c55e":"#ef4444"};border-radius:12px;padding:12px;font-size:13px;font-weight:600;color:${korrekt?"#22c55e":"#ef4444"}">${korrekt?"✅ Richtig!":"❌ Falsch."} ${f.erkl}</div>`;

  setTimeout(()=>{
    p.current++;
    if(p.current>=p.fragen.length){
      elPruefungAbschliessen();
    } else {
      renderElPruefungAktiv(document.getElementById("view-elektriker"));
    }
  },1800);
}

function elPruefungAbschliessen(){
  const p=_elPruefungAktiv;
  const total=p.fragen.length;
  const richtig=p.richtig;
  const pct=Math.round(richtig/total*100);
  const d=elDB();
  if(!d.pruefungen) d.pruefungen=[];
  d.pruefungen.push({datum:iso(new Date()),typ:p.typ,richtig,total});
  d.lernzeit=(d.lernzeit||0)+Math.round(total*1.5);
  elUpdateStreak();
  save();
  if(pct>=60) addXP("lernzeit_30min");
  const el=document.getElementById("view-elektriker");
  _elPruefungAktiv=null;
  el.innerHTML=`
<div style="text-align:center;padding:40px 20px">
  <div style="font-size:64px;margin-bottom:16px">${pct>=80?"🏆":pct>=60?"👍":"📖"}</div>
  <div style="font-size:28px;font-weight:800;margin-bottom:8px">${pct}%</div>
  <div style="font-size:18px;font-weight:600;margin-bottom:6px">${richtig} von ${total} richtig</div>
  <div style="font-size:14px;color:var(--muted);margin-bottom:30px">${pct>=80?"Ausgezeichnet! Du kennst dich gut aus.":pct>=60?"Gut gemacht! Weiter so.":"Nochmal lernen und versuchen!"}</div>
  <button onclick="elGo('pruefungen')" style="background:var(--ws-color);color:#fff;border:none;border-radius:14px;padding:14px 30px;cursor:pointer;font-size:16px;font-weight:700;margin-right:10px">Neue Prüfung</button>
  <button onclick="elGo('dashboard')" style="background:var(--panel2);border:1px solid var(--border);border-radius:14px;padding:14px 30px;cursor:pointer;font-size:16px;font-weight:600">Dashboard</button>
</div>`;
  if(pct>=80) launchKonfetti();
}

/* ===== STATISTIKEN ===== */
function renderElStatistiken(el){
  const d=elDB();
  const pruefs=d.pruefungen||[];
  const avgPct=pruefs.length?Math.round(pruefs.reduce((a,p)=>a+p.richtig/p.total*100,0)/pruefs.length):0;
  const themenGelernt=Object.keys(d.fortschritt||{}).length;
  const fehler=d.fehler||[];

  const fehlerProThema={};
  fehler.forEach(f=>{fehlerProThema[f.thema]=(fehlerProThema[f.thema]||0)+1;});
  const topFehler=Object.entries(fehlerProThema).sort((a,b)=>b[1]-a[1]).slice(0,5);

  el.innerHTML=`
<div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
  <button onclick="elBack()" style="background:var(--panel2);border:none;border-radius:12px;padding:8px 12px;cursor:pointer;font-size:14px">← Zurück</button>
  <h2 style="margin:0">📊 Statistiken</h2>
</div>

<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-bottom:16px">
  ${[
    {ico:"⏱️",val:d.lernzeit||0,lbl:"Minuten gelernt",col:"#3b82f6"},
    {ico:"📚",val:`${themenGelernt}/${EL_THEMEN.length}`,lbl:"Themen gelernt",col:"#10b981"},
    {ico:"📝",val:pruefs.length,lbl:"Prüfungen",col:"#8b5cf6"},
    {ico:"✅",val:`${avgPct}%`,lbl:"Ø Prüfungsergebnis",col:"#f59e0b"},
    {ico:"🧮",val:d.berechnungen||0,lbl:"Berechnungen",col:"#06b6d4"},
    {ico:"🔥",val:d.streak||0,lbl:"Tage-Streak",col:"#f97316"},
  ].map(s=>`<div style="background:var(--card);border-radius:16px;padding:16px;border:1px solid var(--border)">
    <div style="font-size:24px;margin-bottom:6px">${s.ico}</div>
    <div style="font-size:24px;font-weight:800;color:${s.col}">${s.val}</div>
    <div style="font-size:12px;color:var(--muted)">${s.lbl}</div>
  </div>`).join("")}
</div>

${themenGelernt>0?`<div class="card" style="margin-bottom:14px">
  <div style="font-size:11px;color:var(--muted);font-weight:700;margin-bottom:12px">📚 LERNFORTSCHRITT</div>
  ${EL_THEMEN.map(t=>{
    const done=!!(d.fortschritt||{})[t.id];
    return`<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
      <span style="font-size:16px">${t.ico}</span>
      <div style="flex:1;min-width:0">
        <div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t.titel}</div>
      </div>
      <span style="font-size:16px">${done?"✅":"○"}</span>
    </div>`;
  }).join("")}
</div>`:""}

${topFehler.length?`<div class="card" style="margin-bottom:14px">
  <div style="font-size:11px;color:var(--muted);font-weight:700;margin-bottom:12px">❌ HÄUFIGSTE FEHLER</div>
  ${topFehler.map(([t,n])=>`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;padding:8px;background:var(--panel2);border-radius:10px">
    <span style="font-size:13px">${t}</span>
    <span style="background:#ef444433;color:#ef4444;border-radius:99px;padding:2px 10px;font-size:12px;font-weight:700">${n}×</span>
  </div>`).join("")}
</div>`:""}

${pruefs.length?`<div class="card" style="margin-bottom:14px">
  <div style="font-size:11px;color:var(--muted);font-weight:700;margin-bottom:12px">📈 PRÜFUNGSVERLAUF</div>
  ${pruefs.slice(-8).map(p=>{const pct2=Math.round(p.richtig/p.total*100);return`<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
    <div style="font-size:12px;color:var(--muted);width:65px;flex-shrink:0">${p.datum}</div>
    <div style="flex:1;background:var(--panel2);border-radius:99px;height:8px">
      <div style="background:${pct2>=80?"#22c55e":pct2>=60?"#f59e0b":"#ef4444"};height:8px;border-radius:99px;width:${pct2}%"></div>
    </div>
    <div style="font-size:12px;font-weight:700;width:35px;text-align:right;color:${pct2>=80?"#22c55e":pct2>=60?"#f59e0b":"#ef4444"}">${pct2}%</div>
  </div>`;}).join("")}
</div>`:""}`;
}
