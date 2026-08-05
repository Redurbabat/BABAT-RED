import { EL_THEMEN_NEU } from "./elektroThemenNeu";
import { EL_THEMEN_W8 } from "./elektroThemenWelle8";
import { EL_THEMEN_PRUEFUNG } from "./elektroThemenPruefung";
import { EL_THEMEN_PRUEFUNG2 } from "./elektroThemenPruefung2";
import { EL_THEMEN_PRUEFUNG3 } from "./elektroThemenPruefung3";
import { EL_THEMEN_PRUEFUNG4 } from "./elektroThemenPruefung4";

export interface ElUebung {
  frage: string;
  antworten: string[];
  richtig: number;
  erkl: string;
}

export interface ElThema {
  id: string;
  ico: string;
  titel: string;
  farbe: string;
  erkl: string;
  formeln: string[];
  bsp: string;
  fakten: string[];
  uebung: ElUebung;
}

export interface ElWerkzeug {
  id: string;
  ico: string;
  name: string;
  typ: string;
  beschr: string;
  anwendung: string;
  sicherheit: string[];
}

export interface ElVorschrift {
  id: string;
  kat: string;
  titel: string;
  inhalt: string;
}

export interface ElSimComp {
  ico: string;
  lbl: string;
  color: string;
}

const EL_THEMEN_BASIS: ElThema[] =
[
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
    bsp:"Drehstrommotor 400 V, 10 A, cosφ=0.8: P = 1.732 × 400 × 10 × 0.8 ≈ 5542 W ≈ 5.5 kW.",
    fakten:["L1, L2, L3: die drei Phasen (früher R, S, T)","N: Neutralleiter, PE: Schutzleiter","Schaltungen: Stern (Y) und Dreieck (Δ)","Grosse Motoren, Herde, Durchlauferhitzer"],
    uebung:{frage:"Welche verkettete Spannung ergibt sich aus 3 × 230 V Drehstrom?", antworten:["230 V","460 V","400 V","690 V"], richtig:2, erkl:"U_L = U_str × √3 = 230 × 1.732 ≈ 400 V"}
  },
  {
    id:"fi_schutzschalter", ico:"🛡️", titel:"FI-Schutzschalter (RCD)", farbe:"#6366f1",
    erkl:"Der Fehlerstrom-Schutzschalter (FI/RCD) schützt Personen vor gefährlichem Stromschlag. Er misst die Differenz zwischen hin- und rückfliessendem Strom und schaltet bei Abweichung sofort ab.",
    formeln:["I_Diff = I_hin - I_rück", "Auslösung bei: I_Diff ≥ I_Nenn (z.B. 30 mA)", "Abschaltzeit: < 0.2 s bei 30 mA"],
    bsp:"Im Fehlerstrom-Schutzschalter 30 mA: Fliesst 30 mA oder mehr durch einen Fehler zur Erde, löst er in < 0.2 Sekunden aus.",
    fakten:["Typ A: für Wechsel- und pulsierende Gleichfehlerströme","Typ B: auch für glatte Gleichfehlerströme (Frequenzumrichter)","30 mA: Personenschutz (Badezimmer, Aussenbereich)","100/300 mA: Brandschutz (erfordert I∆n ≤ 300 mA) · 500 mA: Anlagenschutz","Monatlich Prüftaste betätigen!"],
    uebung:{frage:"Bei welchem Fehlerstrom löst ein 30-mA-FI-Schutzschalter aus?", antworten:["300 mA","3 A","30 mA","100 mA"], richtig:2, erkl:"Der 30 mA FI löst aus, wenn die Stromdifferenz ≥ 30 mA ist."}
  },
  {
    id:"ls_schalter", ico:"⚡", titel:"Leitungsschutzschalter (LS)", farbe:"#dc2626",
    erkl:"Der Leitungsschutzschalter (LS/MCB) schützt Leitungen vor Überlast und Kurzschluss. Bei Überlast löst der Bimetalstreifen (thermisch) aus, bei Kurzschluss der Elektromagnet (magnetisch).",
    formeln:["Nennstrom: In (z.B. 16 A)","Auslösecharakteristik: B, C, D","B16: löst bei 3-5 × In sofort aus"],
    bsp:"LS C16 schützt eine 2.5 mm² Leitung. Bei 160 A Kurzschluss (10 × 16 A) löst er sicher unverzögert aus — der C-Bereich liegt bei 5–10 × In.",
    fakten:["Typ B: Haushaltsgeräte, Beleuchtung","Typ C: Motoren, Transformatoren (höhere Anlaufströme)","Typ D: starke Motorlasten, Schweissgeräte","Nennspannung: 230/400 V, bis 63 A üblich","Kurzschlussschaltvermögen: mind. 6 kA nach NIN"],
    uebung:{frage:"Welcher LS-Typ eignet sich für normale Haushaltsgeräte?", antworten:["Typ D","Typ C","Typ B","Typ K"], richtig:2, erkl:"Typ B eignet sich für ohmsche Lasten wie Haushaltsgeräte und Beleuchtung."}
  },
  {
    id:"leitungen", ico:"🔌", titel:"Leitungen & Kabelquerschnitte", farbe:"#0891b2",
    erkl:"Der Kabelquerschnitt bestimmt, wie viel Strom eine Leitung führen darf. Ein zu kleiner Querschnitt führt zu Überhitzung und Brandgefahr.",
    formeln:["A = (2 × ρ × L × I) / ΔU_max", "Belastbarkeit: tabelliert nach NIN","Spannungsfall: ΔU = (2 × L × I × ρ) / A"],
    bsp:"Für 2500 W Herd (230 V, ~11 A) braucht man min. 2.5 mm². Küchengeräte oft 2.5 mm²; der CH-übliche Drehstrom-Herd (3×16 A) läuft ebenfalls mit 2.5 mm².",
    fakten:["1.5 mm²: Beleuchtung (bis 16 A)","2.5 mm²: Steckdosen (bis 20 A)","4 mm²: Waschmaschine, Trockner","6 mm²: Durchlauferhitzer, hohe einphasige Lasten (Richtwert)","10-16 mm²: Wärmepumpe, E-Auto-Ladung","Farben CH: braun/schwarz/grau = Phase, blau = Null, grün-gelb = PE"],
    uebung:{frage:"Welcher Kabelquerschnitt ist für normale Steckdosen (16 A) in CH vorgeschrieben?", antworten:["1.5 mm²","4 mm²","2.5 mm²","6 mm²"], richtig:2, erkl:"Für Steckdosenkreise mit LS 16 A werden 2.5 mm² Querschnitt verwendet."}
  },
  {
    id:"spannungsfall", ico:"📉", titel:"Spannungsfall", farbe:"#7c3aed",
    erkl:"Beim Transport von Strom über Leitungen entsteht ein Spannungsfall. Als NIN-Empfehlung gelten maximal 3 % für Beleuchtung und 5 % für übrige Verbraucher (genaue Werte NIN prüfen).",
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
    fakten:["Gültig für alle Installationen bis 1000 V AC","Ausgabe alle 5 Jahre aktualisiert","Aktuelle Ausgabe: NIN 2025","NIV: Niederspannungs-Installationsverordnung (Gesetz)","Alle Installationsarbeiten: durch konzessionierte Betriebe","Abnahmeprüfung: Pflicht nach NIN!"],
    uebung:{frage:"Was ist die NIN?", antworten:["Nationale Installationsvorschrift","Niederspannungsinstallationsnorm","Netzinstallationsnorm","Niederspannungs-Inspektion Netz"], richtig:1, erkl:"NIN = Niederspannungsinstallationsnorm, die Schweizer Norm für Elektroinstallationen nach IEC 60364."}
  },
  {
    // 📐 Fachzeichnen (Nutzer-Auftrag 2026-07-10): eigenformulierte Fach-Fakten
    // zum Berufsfach Fachzeichnen MOE EFZ — Schemas, Kennbuchstaben, Symbole.
    id:"fachzeichnen", ico:"📐", titel:"Fachzeichnen & Schema", farbe:"#f472b6",
    erkl:"Fachzeichnen ist die Sprache des Elektrikers: Werkstattzeichnungen (Ansichten, Bemassung), Schemas (Prinzip-, Stromlauf-, Wirkschaltschema) und Installationspläne. Wer Schemas lesen und zeichnen kann, versteht jede Anlage — und besteht die Praxisprüfung.",
    formeln:["Blattformate: A0 = 1 m², Seitenverhältnis 1:√2, A4 = 297×210 mm","Kennbuchstaben (IEC 81346-2): K=Relais/Schütz · E=Lampe · F=Schutz · S=Taster · Q=Leistungsschalter · M=Motor · B=Sensor · T=Trafo · X=Klemme · P=Anzeige","Kontakt-Endziffern: 1-2 = Öffner · 3-4 = Schliesser · Spule = A1/A2"],
    bsp:"Im Stromlaufschema liest du die FUNKTION einer Steuerung ab (Strompfade senkrecht zwischen L und N); fürs VERDRAHTEN nimmst du das Wirkschaltschema, wo jedes Gerät zusammenhängend gezeichnet ist.",
    fakten:[
      "Betriebsmittel werden im Schema IMMER spannungslos und unbetätigt gezeichnet",
      "Geschaltet wird der Aussenleiter — N nur zusammen mit L (NIN)",
      "CH-Schalter-Schemas: 0 = Aus · 1 = Serie · 2 = Gruppe (0-A-0-B) · 3 = Wechsel · 6 = Kreuz",
      "Kontrolllampe = parallel zum Verbraucher · Orientierungslampe (Glimmlampe) = parallel zum Schalter",
      "Wechselschaltung: die Drähte zwischen den 2 Schaltern heissen Korrespondierende",
      "Kreuzschaltung ab 3 Schaltstellen: aussen 2 Wechselschalter, dazwischen Kreuzschalter",
      "Hauptkontakte: ungerade Ziffern (1/3/5) zum Netz, gerade (2/4/6) zum Verbraucher",
      "Installationsplan: Grundriss meist im Massstab 1:50, Symbole nach Electrosuisse",
      "Prinzipschema (einpolig) geht vor Baubeginn an den Verteilnetzbetreiber",
    ],
    uebung:{frage:"Mit welchem Schema führst du die Verdrahtung einer Steuerung aus?", antworten:["Prinzipschema","Stromlaufschema","Wirkschaltschema","Flussdiagramm"], richtig:2, erkl:"Das Wirkschaltschema zeigt jedes Betriebsmittel zusammenhängend mit allen Verbindungen — ideal fürs Verdrahten. Die Funktion liest man dagegen im Stromlaufschema."}
  },
];

/* Inhalts-Welle L4: neue Themen (Motoren/Erdung/Messen) aus eigener Datei
 * (REGEL 33) — elektroThemenNeu importiert von hier NUR Typen, kein Zyklus. */
export const EL_THEMEN: ElThema[] = [...EL_THEMEN_BASIS, ...EL_THEMEN_NEU, ...EL_THEMEN_W8, ...EL_THEMEN_PRUEFUNG, ...EL_THEMEN_PRUEFUNG2, ...EL_THEMEN_PRUEFUNG3, ...EL_THEMEN_PRUEFUNG4];

export const EL_WERKZEUGE: ElWerkzeug[] =
[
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
  /* ===== Inhalts-Welle L10 (2026-07-19): 6 weitere Werkzeuge ===== */
  {id:"duspol",ico:"⚡",name:"Zweipoliger Spannungsprüfer (Duspol)",typ:"Messgerät",
   beschr:"DAS Gerät zum normgerechten Feststellen der Spannungsfreiheit: misst zwischen zwei Punkten mit Lastzuschaltung — im Gegensatz zum berührungslosen Prüfstift zuverlässig.",
   anwendung:"Spannungsfreiheit feststellen (Sicherheitsregel 3), Spannungsart/Höhe prüfen, Drehfeld-Anzeige",
   sicherheit:["Vor UND nach der Prüfung an bekannter Quelle testen","An allen Polen/Leitern prüfen","Nur Geräte mit passender Messkategorie (CAT III/IV)","Der berührungslose Stift ist KEIN Ersatz"]},
  {id:"stromzange",ico:"🗜",name:"Stromzange (Zangenamperemeter)",typ:"Messgerät",
   beschr:"Misst den Strom über das Magnetfeld um den Leiter — ohne den Stromkreis aufzutrennen. TRMS-Geräte messen auch verzerrte Ströme (Dimmer, FU) korrekt.",
   anwendung:"Betriebsströme messen, Motoraufnahme prüfen, unsymmetrische Belastung finden",
   sicherheit:["Immer nur EINEN Leiter umschliessen (L und N zusammen = 0 A)","Messbereich vor dem Ansetzen wählen","Auf Messkategorie achten","Bei DC-Zangen Nullabgleich durchführen"]},
  {id:"installationstester",ico:"🧪",name:"Installationstester (NIN-Messgerät)",typ:"Messgerät",
   beschr:"Kombigerät für die Abnahmeprüfung: Isolationsmessung (500 V DC), Niederohmmessung PE, Schleifen-/Netzimpedanz, RCD-Auslösestrom und -zeit — mit Protokollspeicher für den SiNa.",
   anwendung:"Erstprüfung und periodische Kontrolle, Messprotokoll für den Sicherheitsnachweis",
   sicherheit:["Vor Isolationsmessung Verbraucher/Elektronik trennen","Messungen nur durch instruierte Personen","Prüfablauf der NIN einhalten (Besichtigen→Erproben→Messen)","Messwerte immer protokollieren"]},
  {id:"einziehband",ico:"🪱",name:"Einziehband & Zugfeder",typ:"Handwerkzeug",
   beschr:"Glasfaser- oder Stahlband zum Einziehen von Drähten und Kabeln in Rohre — mit Führungskopf und Ösen für die Zugschlaufe.",
   anwendung:"Drähte in Leerrohre einziehen, verstopfte Rohre sondieren",
   sicherheit:["Gleitmittel statt Gewalt — Isolation nicht beschädigen","Zugschlaufe sauber wickeln (keine dicken Knoten)","Beim Rückzug Finger vom Rohrende fernhalten","Beschädigte Bänder (Splitter!) ersetzen"]},
  {id:"seitenschneider",ico:"✂",name:"Seitenschneider & Kombizange (VDE)",typ:"Handwerkzeug",
   beschr:"Isolierte Grundzangen des Elektrikers: Seitenschneider zum Kürzen von Drähten, Kombizange zum Greifen, Biegen und Schneiden — beide VDE-geprüft bis 1000 V.",
   anwendung:"Drähte ablängen, Ösen biegen, Drahtenden fassen",
   sicherheit:["Nur VDE-isolierte Zangen an elektrischen Anlagen","Nicht für harten Stahldraht (Schneiden leiden)","Abgeschnittene Enden fliegen — Schutzbrille","Beschädigte Isolation = Zange ersetzen"]},
  {id:"drehmoment",ico:"🎯",name:"Drehmomentschraubendreher",typ:"Handwerkzeug",
   beschr:"Zieht Klemmen mit definiertem Moment an — zu locker heisst Übergangswiderstand und Brandgefahr, zu fest beschädigt Klemme und Leiter.",
   anwendung:"Verteiler-Klemmen, Reihenklemmen, Geräteanschlüsse nach Herstellerangabe anziehen",
   sicherheit:["Moment nach Herstellerangabe einstellen","Regelmässig kalibrieren lassen","Nach dem Klicken NICHT weiterziehen","Lose Klemmen sind eine Hauptbrandursache"]},
];

export const EL_VORSCHRIFTEN: ElVorschrift[] =
[
  {id:"nin_pruefung",kat:"NIN",titel:"Abnahmeprüfung nach NIN",
   inhalt:"Nach Fertigstellung einer Installation muss eine vollständige Abnahmeprüfung durchgeführt werden. Diese umfasst: Sichtprüfung (Vollständigkeit, Kennzeichnung), Messung des Isolationswiderstands (≥1 MΩ), Erdungsmessung, Schleifenimpedanzmessung, FI-Test (Auslösestrom, Auslösezeit), Prüfung der Schutzleiterverbindungen und Dokumentation."},
  {id:"nin_fi",kat:"NIN",titel:"FI-Schutzschalter Pflicht",
   inhalt:"Gemäss NIN Kapitel 4.1 (Zusatzschutz) sind FI-Schutzschalter 30 mA Pflicht in: Badezimmer, Aussenbereich, Garagen, Baustellen, temporären Installationen und für Steckdosenstromkreise bis 32 A (generell seit NIN 2010). Empfehlung: 30 mA für alle Steckdosenstromkreise."},
  {id:"nin_querschnitt",kat:"NIN",titel:"Mindestquerschnitte",
   inhalt:"NIN 5.2.4 legt Mindestquerschnitte fest: Beleuchtung min. 1.5 mm², Steckdosen min. 2.5 mm² (bei LS 16 A), Herd CH-üblich dreiphasig (3×400 V, 16 A) mit 2.5 mm² — grössere Querschnitte nur bei höherem Bemessungsstrom; Boiler 1.5–2.5 mm² je nach Leistung (Richtwerte, Verlegeart beachten). Zuleitungen zum Unterverteiler: nach berechnetem Strom."},
  {id:"nin_beschriftung",kat:"NIN",titel:"Beschriftung & Dokumentation",
   inhalt:"NIN 5.1.4 (Kennzeichnung): Stromkreise in Verteilungen müssen eindeutig beschriftet sein. Bestehende Schemas müssen aktuell gehalten werden. Prüfberichte aufbewahren (mind. Lebensdauer der Anlage). Revisionsschema muss bei der Anlage vorhanden sein."},
  {id:"niv_konzession",kat:"NIV",titel:"Bewilligungspflicht (NIV Art. 6)",
   inhalt:"Elektrische Installationen dürfen nur von Betrieben oder Personen mit Installationsbewilligung ausgeführt werden. Privatpersonen dürfen: Leuchtmittel wechseln, Sicherungen ersetzen, Geräte anschliessen (mit Schutzkontaktstecker). Alles andere benötigt eine Konzession."},
  {id:"niv_meldepflicht",kat:"NIV",titel:"Meldepflicht neuer Installationen",
   inhalt:"Neue oder wesentlich veränderte Installationen müssen dem zuständigen Netzbetreiber gemeldet und von einem Sicherheitsinspektorat geprüft werden. Nach bestandener Prüfung: Sicherheitsnachweis ausstellen."},
  {id:"ipschutz",kat:"IP-Schutz",titel:"IP-Schutzgrade nach IEC 60529",
   inhalt:"IP XX: Erste Ziffer Staubschutz (0=kein, 1=Handrücken, 2=Finger, 3=Werkzeug, 4=Draht, 5=Staubgeschützt, 6=Staubdicht). Zweite Ziffer Wasserschutz (0=kein, 1=Tropfen, 2=Regen, 3=Sprühen, 4=Spritzen, 5=Strahl, 6=Starker Strahl, 7=kurz Untertauchen, 8=dauerhaft Untertauchen, 9K=Hochdruckreiniger). Badezimmer Zone 1: min. IP44, Zone 0: IP67."},
  {id:"farben",kat:"Normen",titel:"Aderfarben nach NIN",
   inhalt:"Einphasig: Phase=braun, Null=blau, PE=grün-gelb. Dreiphasig: L1=braun, L2=schwarz, L3=grau, N=blau, PE=grün-gelb. Alte Installation (vor ~2003): Phase=rot oder schwarz, Null=blau oder grau, Schutzleiter=grün-gelb. Achtung: Bei Umbauarbeiten immer Phasenprüfer verwenden!"},
  {id:"sicherheitsabstand",kat:"Sicherheit",titel:"5 Sicherheitsregeln",
   inhalt:"1. Freischalten: Spannungsversorgung abschalten. 2. Gegen Wiedereinschalten sichern: Schloss/Schild 'Nicht einschalten'. 3. Spannungsfreiheit feststellen: mit Spannungsprüfer an allen Polen. 4. Erden und kurzschliessen (bei Mittelspannung). 5. Benachbarte, unter Spannung stehende Teile abdecken oder absperren. Diese Regeln retten Leben!"},
  /* ===== Inhalts-Welle L10 (2026-07-19): 7 weitere Vorschriften ===== */
  {id:"nin_bad_zonen",kat:"NIN",titel:"Badezimmer-Zonen 0/1/2",
   inhalt:"Räume mit Badewanne/Dusche sind in Zonen geteilt: Zone 0 = Innenraum der Wanne/Dusche (nur SELV 12 V AC, min. IPX7). Zone 1 = über der Wanne bis 2.25 m (fest angeschlossene Verbraucher, min. IPX4). Zone 2 = 60 cm um Zone 1 (min. IPX4, Steckdosen nur mit besonderen Bedingungen). Alle Stromkreise im Bad: RCD 30 mA. Details und Ausnahmen: NIN 7.01 prüfen."},
  {id:"arbeiten_unter_spannung",kat:"Sicherheit",titel:"Arbeiten unter Spannung (AuS)",
   inhalt:"Arbeiten an unter Spannung stehenden Teilen ist grundsätzlich VERBOTEN. Ausnahmen nur mit spezieller AuS-Ausbildung, geeigneter PSA (isolierende Handschuhe, Gesichtsschutz, isoliertes Werkzeug), zweiter Person und dokumentiertem Auftrag. Für Lernende gilt: NIE unter Spannung arbeiten — immer die 5 Sicherheitsregeln anwenden."},
  {id:"baustellen_rcd",kat:"Sicherheit",titel:"Baustellen-Installationen",
   inhalt:"Baustellen sind rau und feucht — deshalb: Speisung über Baustromverteiler mit RCD 30 mA für Steckdosenstromkreise, robuste Gummischlauchleitungen (z. B. H07RN-F), Steckvorrichtungen min. IP44, Leitungen gegen mechanische Beschädigung schützen (aufhängen statt am Boden), regelmässige Sichtkontrolle der Betriebsmittel."},
  {id:"nin_spannungsfall",kat:"NIN",titel:"Spannungsfall in der Installation",
   inhalt:"Zwischen Hausanschluss und Verbraucher soll der Spannungsfall klein bleiben — als Richtwert gelten wenige Prozent (Beleuchtung strenger als übrige Verbraucher; genaue Grenzen NIN prüfen). Zu langer/zu dünner Draht bedeutet: Lampen dunkler, Motoren schwächer, Leitung wird warm. Abhilfe: grösserer Querschnitt oder kürzerer Leitungsweg — vor grossen Distanzen immer rechnen (u = 2·L·I·ρ/A bei Einphasen-Wechselstrom)."},
  {id:"spd_pflicht",kat:"NIN",titel:"Überspannungsschutz (SPD)",
   inhalt:"Überspannungsableiter schützen Installation und Geräte vor Blitz- und Schalt-Überspannungen. Gestaffeltes Konzept: Typ 1 (Blitzstrom) am Gebäudeeintritt, Typ 2 in der Verteilung, Typ 3 als Feinschutz an empfindlichen Geräten. Bei Neubauten und relevanten Umbauten ist SPD nach NIN in vielen Fällen gefordert (Ausführung/Beurteilung: NIN und Blitzschutz-Vorgaben prüfen). Wichtig: kurze Anschlusslängen, korrekte Erdung."},
  {id:"selektivitaet",kat:"Normen",titel:"Selektivität & Staffelung",
   inhalt:"Bei einem Fehler soll NUR die nächstgelegene Schutzeinrichtung auslösen — nicht die Hauptsicherung des Hauses. Dafür werden Sicherungen/LS gestaffelt (Nennströme und Charakteristiken aufeinander abgestimmt). Fehlende Selektivität bedeutet: Ein Fehler in einer Steckdose legt das ganze Gebäude still. Bei RCDs: vorgeschaltete selektive Typen (S) verzögern, damit der nachgeschaltete 30-mA-RCD zuerst fällt."},
  {id:"niv_periodisch",kat:"NIV",titel:"Periodische Kontrolle",
   inhalt:"Elektrische Installationen müssen periodisch kontrolliert werden — die Frist hängt von der Nutzung ab (Wohnbauten deutlich länger als Gewerbe, Baustellen und Spezialräume kürzer; Fristen gemäss NIV/Netzbetreiber, Aufforderung kommt vom Netzbetreiber). Nach der Kontrolle: Mängel fristgerecht beheben und Sicherheitsnachweis (SiNa) einreichen. Eigentümer sind für den sicheren Zustand ihrer Installation verantwortlich."},
];

/* ===== Zusätzliche Übungsfragen pro Thema (R3) =====
 * Additiv zum Feld `uebung` jedes Themas — zusammen ergibt das den
 * Prüfungs-Fragenpool (ElektrikerService.fragenPool). Key = Thema-ID. */
export const EL_EXTRA_UEBUNGEN: Record<string, ElUebung[]> =
{
  strom: [
    {frage:"Was beschreibt die elektrische Stromstärke I?", antworten:["Energie pro Zeit","Ladungsmenge pro Zeit","Potenzialdifferenz zwischen zwei Punkten","Widerstand pro Meter Leitung"], richtig:1, erkl:"I = Q / t — Stromstärke ist die Ladungsmenge, die pro Sekunde durch den Leiterquerschnitt fliesst."},
    {frage:"Welche Frequenz hat der Haushaltsstrom in der Schweiz?", antworten:["16.7 Hz","50 Hz","60 Hz","230 Hz"], richtig:1, erkl:"Das CH-Netz (wie ganz Europa) arbeitet mit 50 Hz Wechselstrom. 16.7 Hz nutzt die Bahn, 60 Hz z. B. die USA."},
  ],
  spannung: [
    {frage:"Wie gross ist in der Schweiz die Spannung zwischen zwei Phasen?", antworten:["230 V","400 V","115 V","690 V"], richtig:1, erkl:"Phase–Phase (verkettet) sind es 400 V, Phase–Neutralleiter 230 V."},
    {frage:"Wie hoch darf Schutzkleinspannung (SELV) bei Wechselspannung maximal sein?", antworten:["50 V AC","230 V AC","120 V AC","1000 V AC"], richtig:0, erkl:"SELV: max. 50 V AC bzw. 120 V DC — z. B. Klingelanlagen, LED-Systeme."},
  ],
  widerstand: [
    {frage:"Ein Draht wird doppelt so lang. Wie ändert sich sein Widerstand?", antworten:["Er halbiert sich","Er verdoppelt sich","Er bleibt gleich","Er vervierfacht sich"], richtig:1, erkl:"R = ρ × L / A — der Widerstand wächst proportional zur Länge."},
    {frage:"Welches dieser Materialien leitet am besten?", antworten:["Kupfer","Aluminium","Kohlenstoff","Eisen"], richtig:0, erkl:"Kupfer hat mit ρ = 0.0172 Ω·mm²/m den kleinsten spezifischen Widerstand dieser Auswahl."},
  ],
  leistung: [
    {frage:"Ein 2000-W-Gerät läuft 3 Stunden. Wie viel Energie verbraucht es?", antworten:["6 kWh","2 kWh","0.67 kWh","600 kWh"], richtig:0, erkl:"W = P × t = 2 kW × 3 h = 6 kWh."},
    {frage:"Durch 10 Ω fliessen 2 A. Welche Leistung wird umgesetzt?", antworten:["20 W","40 W","100 W","400 W"], richtig:1, erkl:"P = I² × R = 2² × 10 = 40 W."},
  ],
  ohm: [
    {frage:"230 V liegen an 46 Ω. Welcher Strom fliesst?", antworten:["5 A","0.2 A","10 A","2.3 A"], richtig:0, erkl:"I = U / R = 230 / 46 = 5 A."},
    {frage:"Die Spannung wird bei gleichem Widerstand verdoppelt. Der Strom …", antworten:["halbiert sich","verdoppelt sich","bleibt gleich","vervierfacht sich"], richtig:1, erkl:"I = U / R — Strom und Spannung sind proportional (ohmscher Widerstand)."},
  ],
  reihenschaltung: [
    {frage:"Welche Grösse ist in der Reihenschaltung überall gleich?", antworten:["Die Spannung","Der Strom","Die Leistung","Der Widerstand"], richtig:1, erkl:"In der Reihenschaltung fliesst durch alle Bauteile derselbe Strom; die Spannungen teilen sich auf."},
    {frage:"Drei Widerstände à 15 Ω in Reihe ergeben:", antworten:["5 Ω","45 Ω","15 Ω","30 Ω"], richtig:1, erkl:"R_ges = 15 + 15 + 15 = 45 Ω."},
  ],
  parallelschaltung: [
    {frage:"Welche Grösse ist in der Parallelschaltung überall gleich?", antworten:["Der Strom","Die Spannung","Die Leistung","Der Gesamtwiderstand"], richtig:1, erkl:"Alle Zweige liegen an derselben Spannung; die Ströme teilen sich auf."},
    {frage:"10 Ω und 40 Ω parallel ergeben:", antworten:["50 Ω","8 Ω","25 Ω","4 Ω"], richtig:1, erkl:"1/R = 1/10 + 1/40 = 0.125 → R_ges = 8 Ω. Immer kleiner als der kleinste Einzelwiderstand."},
  ],
  drehstrom: [
    {frage:"Um wie viel Grad sind die drei Phasen gegeneinander verschoben?", antworten:["90°","120°","180°","60°"], richtig:1, erkl:"Drehstrom = drei um je 120° phasenverschobene Wechselspannungen."},
    {frage:"Wie heissen die drei Aussenleiter nach heutiger Norm?", antworten:["R, S, T","L1, L2, L3","N, PE, L","U, V, W"], richtig:1, erkl:"Heute L1/L2/L3 (früher R/S/T). N = Neutralleiter, PE = Schutzleiter."},
  ],
  fi_schutzschalter: [
    {frage:"Was vergleicht der FI-Schutzschalter ständig?", antworten:["Hin- und rückfliessenden Strom","Spannung und Frequenz","Leistung und Energie","Phasenfolge L1–L3"], richtig:0, erkl:"Er misst die Differenz zwischen hin- und rückfliessendem Strom — Differenz = Fehlerstrom zur Erde."},
    {frage:"Welcher FI-Typ erkennt auch glatte Gleichfehlerströme?", antworten:["Typ A","Typ B","Typ AC","Typ F"], richtig:1, erkl:"Typ B — nötig z. B. bei Frequenzumrichtern und Ladestationen."},
  ],
  ls_schalter: [
    {frage:"Was schützt der Leitungsschutzschalter primär?", antworten:["Personen","Die Leitung","Angeschlossene Geräte","Den FI-Schalter"], richtig:1, erkl:"Der LS schützt die Leitung vor Überlast und Kurzschluss; Personenschutz übernimmt der FI."},
    {frage:"Welche Auslösecharakteristik passt zu Motoren mit hohem Anlaufstrom?", antworten:["Typ B","Typ C","Typ A","Typ F"], richtig:1, erkl:"Typ C löst erst bei 5–10 × In magnetisch aus und verträgt so Anlaufströme von Motoren."},
  ],
  leitungen: [
    {frage:"Welche Aderfarbe hat der Schutzleiter (PE)?", antworten:["Blau","Grün-gelb","Braun","Grau"], richtig:1, erkl:"PE ist immer grün-gelb. Blau = Neutralleiter, braun/schwarz/grau = Phasen."},
    {frage:"Welcher Querschnitt ist für Beleuchtungsstromkreise üblich?", antworten:["1.5 mm²","2.5 mm²","6 mm²","10 mm²"], richtig:0, erkl:"Beleuchtung: min. 1.5 mm². Steckdosen: 2.5 mm² (bei LS 16 A)."},
  ],
  spannungsfall: [
    {frage:"Wie gross darf der Spannungsfall in der Hausinstallation nach NIN maximal sein?", antworten:["3 %","5 %","10 %","1 %"], richtig:0, erkl:"Empfehlung der NIN: max. 3 % für Beleuchtung, 5 % für übrige Verbraucher."},
    {frage:"Wie lässt sich ein zu grosser Spannungsfall beheben?", antworten:["Grösserer Leiterquerschnitt","Längere Leitung","Kleinere Spannung","Dünnerer Draht"], richtig:0, erkl:"ΔU = (2×L×I×ρ)/A — grösserer Querschnitt A senkt den Spannungsfall."},
  ],
  schutzklassen: [
    {frage:"Welche Schutzklasse arbeitet mit Schutzkleinspannung?", antworten:["SK I","SK II","SK III","SK 0"], richtig:2, erkl:"SK III = Schutzkleinspannung (SELV, max. 50 V AC) — z. B. Halogen-Trafosysteme."},
    {frage:"Was bedeutet die zweite Ziffer bei IP44?", antworten:["Schutz gegen Spritzwasser","Schutz beim Untertauchen","Schutz gegen Tropfwasser","Schutz gegen Strahlwasser"], richtig:0, erkl:"Zweite Ziffer 4 = Spritzwasser aus allen Richtungen — Minimum für Badezimmer-Zone 1."},
  ],
  nin_normen: [
    {frage:"Wofür steht NIV?", antworten:["Niederspannungs-Installationsverordnung","Nationale Installationsvorschrift","Netz-Inspektionsverfahren","Norm für Industrieverteilungen"], richtig:0, erkl:"Die NIV ist die Verordnung (Gesetz); die NIN ist die technische Norm dazu."},
    {frage:"In welchem Rhythmus wird die NIN aktualisiert?", antworten:["Jährlich","Alle 5 Jahre","Alle 10 Jahre","Gar nicht"], richtig:1, erkl:"Die NIN erscheint alle 5 Jahre neu (z. B. NIN 2020, NIN 2025)."},
  ],
};

export const EL_SIM_COMPS: Record<string, ElSimComp> =
{
  lampe:{ico:"💡",lbl:"Lampe",color:"#f59e0b"},
  schalter:{ico:"⭘",lbl:"Schalter",color:"#6366f1"},
  steckdose:{ico:"🔌",lbl:"Steckdose",color:"#3b82f6"},
  fi:{ico:"🛡️",lbl:"FI",color:"#10b981"},
  ls:{ico:"⚡",lbl:"LS",color:"#dc2626"},
  leitung:{ico:"━",lbl:"Leitung",color:"#6b7280"},
};
