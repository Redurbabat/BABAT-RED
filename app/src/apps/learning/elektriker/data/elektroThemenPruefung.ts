import type { ElThema, ElUebung } from "./elektrikerData";

/* ============================================================
 * ⚡ Elektriker-Themen — Prüfungs-Training (2026-07-21):
 * Zwei gemischte Prüfungs-Blöcke (Grundlagen-Mix & Sicherheit/NIN-Mix)
 * für die Wiederholung vor QV/Prüfung. Eigene Datei nach REGEL 33;
 * Merge in elektrikerData.ts (EL_THEMEN) und elektroQuiz.ts (ELEKTRO_QUIZ).
 * CH-Kontext (NIN, 230/400 V, 50 Hz). Keine erfundenen Normwerte —
 * wo tabellenabhängig, steht „Richtwert / Tabellenbuch prüfen".
 * ============================================================ */

export const EL_THEMEN_PRUEFUNG: ElThema[] = [
  {
    id: "pruefung_grund", ico: "📝", titel: "Prüfungs-Mix: Grundlagen", farbe: "#62b6cb",
    erkl: "Gemischte Wiederholungsfragen quer durch die elektrotechnischen Grundlagen: Ohmsches Gesetz, Leistung, Arbeit, Reihen-/Parallelschaltung, Wechselstrom und Drehstrom. Ideal zum Aufwärmen vor einer Prüfung.",
    formeln: ["U = R · I", "P = U · I", "W = P · t", "P = √3 · U · I · cos φ (Drehstrom)"],
    bsp: "An 230 V nimmt ein Heizlüfter 2000 W auf: I = P / U = 2000 / 230 = 8,7 A — passt an einen 10-A-Stromkreis.",
    fakten: [
      "Reihenschaltung: Strom überall gleich, Spannungen addieren sich",
      "Parallelschaltung: Spannung überall gleich, Ströme addieren sich",
      "1 kWh = 1000 W während 1 Stunde",
      "Zwischen zwei Aussenleitern liegen 400 V, L–N 230 V (Faktor √3)",
      "cos φ beschreibt das Verhältnis von Wirk- zu Scheinleistung",
    ],
    uebung: { frage: "Ein Verbraucher mit 46 Ω liegt an 230 V. Wie gross ist der Strom?", antworten: ["2 A", "5 A", "10 A", "0,2 A"], richtig: 1, erkl: "I = U / R = 230 / 46 = 5 A." },
  },
  {
    id: "pruefung_sicher", ico: "🦺", titel: "Prüfungs-Mix: Sicherheit & NIN", farbe: "#dd7f6e",
    erkl: "Gemischte Fragen zu den fünf Sicherheitsregeln, Schutzmassnahmen, FI/RCD, Schutzleiter, Farben und Prüfpflichten nach NIN — der prüfungsrelevante Sicherheits-Kern.",
    formeln: ["Personenschutz-FI: I∆N = 30 mA", "Berührungsspannung Grenzwert ≈ 50 V AC (Richtwert)"],
    bsp: "Vor Arbeiten: freischalten → gegen Wiedereinschalten sichern → Spannungsfreiheit feststellen → erden/kurzschliessen → benachbarte Teile abdecken.",
    fakten: [
      "Die 5 Sicherheitsregeln immer in dieser Reihenfolge anwenden",
      "Schutzleiter PE ist grün-gelb — NIE für etwas anderes verwenden",
      "Neutralleiter N ist blau, Schutzleiter grün-gelb",
      "Spannungsfreiheit nur mit zweipoligem Spannungsprüfer feststellen",
      "Personenschutz-FI löst bei ca. 30 mA Fehlerstrom aus",
    ],
    uebung: { frage: "Welche ist die ERSTE der fünf Sicherheitsregeln?", antworten: ["Erden und kurzschliessen", "Spannungsfreiheit feststellen", "Freischalten (allpolig trennen)", "Gegen Wiedereinschalten sichern"], richtig: 2, erkl: "Zuerst wird allpolig freigeschaltet, dann gegen Wiedereinschalten gesichert usw." },
  },
];

export const ELEKTRO_QUIZ_PRUEFUNG: Record<string, ElUebung[]> = {
  pruefung_grund: [
    { frage: "An einem 12-Ω-Widerstand liegen 24 V. Welcher Strom fliesst?", antworten: ["0,5 A", "2 A", "12 A", "288 A"], richtig: 1, erkl: "I = U / R = 24 / 12 = 2 A." },
    { frage: "Ein Gerät nimmt bei 230 V eine Leistung von 1150 W auf. Wie gross ist der Strom?", antworten: ["2 A", "5 A", "10 A", "0,2 A"], richtig: 1, erkl: "I = P / U = 1150 / 230 = 5 A." },
    { frage: "Wie viel elektrische Arbeit verrichtet ein 2000-W-Gerät in 3 Stunden?", antworten: ["6 Wh", "600 Wh", "6 kWh", "0,67 kWh"], richtig: 2, erkl: "W = P · t = 2 kW · 3 h = 6 kWh." },
    { frage: "Drei Widerstände 10 Ω, 20 Ω, 30 Ω liegen in Reihe. Wie gross ist der Gesamtwiderstand?", antworten: ["6 Ω", "20 Ω", "60 Ω", "0,6 Ω"], richtig: 2, erkl: "In Reihe addieren sich die Widerstände: 10 + 20 + 30 = 60 Ω." },
    { frage: "Zwei gleiche Widerstände von je 10 Ω liegen parallel. Wie gross ist der Ersatzwiderstand?", antworten: ["20 Ω", "10 Ω", "5 Ω", "0 Ω"], richtig: 2, erkl: "Bei zwei gleichen Parallelwiderständen: R/2 = 10/2 = 5 Ω." },
    { frage: "Welche Spannung liegt zwischen zwei Aussenleitern im 400/230-V-Netz?", antworten: ["230 V", "400 V", "690 V", "115 V"], richtig: 1, erkl: "Aussenleiter–Aussenleiter = 400 V, Aussenleiter–Neutralleiter = 230 V." },
    { frage: "Ein Drehstrommotor läuft an 400 V, nimmt 10 A auf bei cos φ = 0,8. Wie gross ist die Wirkleistung (Richtwert)?", antworten: ["ca. 3,2 kW", "ca. 5,5 kW", "ca. 4,0 kW", "ca. 8,0 kW"], richtig: 1, erkl: "P = √3 · U · I · cos φ = 1,73 · 400 · 10 · 0,8 ≈ 5,5 kW." },
    { frage: "Wie viele Richtungswechsel pro Sekunde hat das 50-Hz-Netz?", antworten: ["25", "50", "100", "150"], richtig: 2, erkl: "Bei 50 Perioden/s wechselt der Strom 100-mal pro Sekunde die Richtung (2 Wechsel je Periode)." },
    { frage: "Verdoppelt man bei gleichem Widerstand die Spannung, wie ändert sich die Leistung (P = U²/R)?", antworten: ["Sie verdoppelt sich", "Sie halbiert sich", "Sie vervierfacht sich", "Sie bleibt gleich"], richtig: 2, erkl: "P ist proportional zu U²: doppelte Spannung → vierfache Leistung." },
    { frage: "Ein 60-W- und ein 40-W-Verbraucher liegen parallel an 230 V. Welche Gesamtleistung?", antworten: ["20 W", "100 W", "2400 W", "50 W"], richtig: 1, erkl: "Parallel addieren sich die Leistungen: 60 + 40 = 100 W." },
    { frage: "Welche Grösse bleibt in einer Reihenschaltung an allen Bauteilen gleich?", antworten: ["Die Spannung", "Der Strom", "Die Leistung", "Der Widerstand"], richtig: 1, erkl: "In der Reihenschaltung fliesst überall derselbe Strom; die Spannungen teilen sich auf." },
    { frage: "Was gibt der cos φ an?", antworten: ["Das Verhältnis von Wirk- zu Scheinleistung", "Die Netzfrequenz", "Den Isolationswiderstand", "Das Verhältnis U zu I"], richtig: 0, erkl: "cos φ (Leistungsfaktor) = P / S — Anteil der nutzbaren Wirkleistung an der Scheinleistung." },
    { frage: "Ein Boiler hat 2 kW an 230 V. Welche Absicherung ist sinnvoll (Betriebsstrom ≈ 8,7 A)?", antworten: ["6 A", "10 A", "2 A", "25 A"], richtig: 1, erkl: "Betriebsstrom ≈ 8,7 A → nächster passender LS ist 10 A (Leitung/Verlegeart im Tabellenbuch prüfen)." },
    { frage: "Wie gross ist der Wirkungsgrad eines Motors, der 4 kW aufnimmt und 3,4 kW an der Welle abgibt?", antworten: ["117 %", "85 %", "60 %", "34 %"], richtig: 1, erkl: "η = P_ab / P_zu = 3,4 / 4 = 0,85 = 85 %." },
  ],
  pruefung_sicher: [
    { frage: "Wie lautet die richtige Reihenfolge der fünf Sicherheitsregeln?", antworten: ["Freischalten, sichern, Spannungsfreiheit feststellen, erden/kurzschliessen, abdecken", "Erden, freischalten, sichern, prüfen, abdecken", "Sichern, freischalten, abdecken, erden, prüfen", "Spannungsfreiheit feststellen, freischalten, sichern, erden, abdecken"], richtig: 0, erkl: "1. Freischalten 2. Gegen Wiedereinschalten sichern 3. Spannungsfreiheit feststellen 4. Erden und kurzschliessen 5. Benachbarte unter Spannung stehende Teile abdecken/abschranken." },
    { frage: "Welche Farbe hat der Schutzleiter (PE)?", antworten: ["Blau", "Braun", "Grün-gelb", "Schwarz"], richtig: 2, erkl: "Der Schutzleiter PE ist grün-gelb und darf für nichts anderes verwendet werden." },
    { frage: "Welche Farbe hat der Neutralleiter (N)?", antworten: ["Grün-gelb", "Blau", "Grau", "Rot"], richtig: 1, erkl: "Der Neutralleiter N ist blau; Aussenleiter sind z. B. braun/schwarz/grau." },
    { frage: "Bei welchem Fehlerstrom löst ein Personenschutz-FI (RCD) aus?", antworten: ["ca. 300 mA", "ca. 30 mA", "ca. 3 A", "ca. 16 A"], richtig: 1, erkl: "Der Personenschutz-FI löst bei ca. 30 mA aus — schon dieser Strom kann über das Herz gefährlich sein." },
    { frage: "Womit wird Spannungsfreiheit korrekt festgestellt?", antworten: ["Mit dem einpoligen Phasenprüfer", "Mit dem zweipoligen Spannungsprüfer", "Mit dem Ohmmeter", "Durch Berühren mit dem Handrücken"], richtig: 1, erkl: "Nur der zweipolige Spannungsprüfer (z. B. Duspol) ist zuverlässig und zulässig." },
    { frage: "Was bewirkt die Schutzmassnahme „Schutzkleinspannung“ (SELV)?", antworten: ["Höhere Leistung", "Schutz durch ungefährlich niedrige Spannung, netzgetrennt", "Schnellere Auslösung der Sicherung", "Schutz gegen Wasser"], richtig: 1, erkl: "SELV nutzt eine sichere, netzgetrennte Kleinspannung (z. B. ≤ 50 V AC) — die Spannung selbst ist ungefährlich." },
    { frage: "Warum darf ein PEN- oder PE-Leiter nie abgesichert oder geschaltet werden?", antworten: ["Aus Kostengründen", "Damit der Schutz bei einem Fehler immer wirksam bleibt", "Wegen der Farbe", "Damit weniger Strom fliesst"], richtig: 1, erkl: "Eine Unterbrechung des Schutzleiters würde die Schutzmassnahme aufheben — bei einem Fehler läge dann Spannung am Gehäuse." },
    { frage: "Was ist die häufigste Ursache eines Kurzschlusses?", antworten: ["Zu wenig Verbraucher", "Direkte, niederohmige Verbindung zwischen zwei Leitern", "Zu hoher Widerstand", "Ein zu grosser Querschnitt"], richtig: 1, erkl: "Beim Kurzschluss verbinden sich zwei Leiter (fast) widerstandslos — der Strom steigt sehr stark, die Sicherung muss schnell trennen." },
    { frage: "Welche Schutzart-Kennzeichnung braucht eine Steckdose im Aussenbereich mindestens (Richtwert)?", antworten: ["IP20", "IP44", "IP00", "IP08"], richtig: 1, erkl: "Für Spritzwasser/Fremdkörper im Aussenbereich gilt üblicherweise mindestens IP44 (genaue Anforderung nach Einsatzort/NIN prüfen)." },
    { frage: "Was bedeutet die erste Ziffer im IP-Code?", antworten: ["Schutz gegen Wasser", "Schutz gegen feste Fremdkörper/Berührung", "Die Spannungsklasse", "Die Schutzklasse"], richtig: 1, erkl: "1. Ziffer = Schutz gegen feste Fremdkörper und Berührung, 2. Ziffer = Schutz gegen Wasser." },
    { frage: "Ein Gerät der Schutzklasse II ist erkennbar an…?", antworten: ["dem Erdungssymbol", "dem Doppelquadrat-Symbol (schutzisoliert)", "der Farbe Rot", "einem Blitzpfeil"], richtig: 1, erkl: "Schutzklasse II (schutzisoliert) trägt das Doppelquadrat-Symbol und hat keinen Schutzleiteranschluss." },
    { frage: "Warum wird bei Arbeiten an Kondensatoren/Anlagen zusätzlich entladen?", antworten: ["Um Energie zu sparen", "Weil Kondensatoren nach dem Freischalten noch geladen sein können", "Wegen der Farbe der Leiter", "Damit die Sicherung hält"], richtig: 1, erkl: "Kondensatoren speichern Ladung und können auch nach dem Freischalten noch gefährliche Spannung führen — deshalb entladen." },
    { frage: "Was gehört zur Schutzmassnahme „Schutz durch Abschaltung“ im TN-System?", antworten: ["Isolierhandschuhe", "Ein Fehlerstrom führt zur schnellen Abschaltung durch LS/FI", "Ein Trenntrafo", "Eine höhere Spannung"], richtig: 1, erkl: "Im TN-System führt ein Körperschluss zu einem hohen Fehlerstrom, der die Überstrom-/FI-Schutzeinrichtung rechtzeitig auslöst." },
    { frage: "Wer darf eine Elektroinstallation abnehmen/kontrollieren (Grundsatz)?", antworten: ["Jede Person", "Nur eine fachlich qualifizierte, kontrollberechtigte Person", "Nur der Bauherr", "Der Netzbetreiber allein"], richtig: 1, erkl: "Die Schlusskontrolle/Abnahme darf nur eine fachkundige, berechtigte Person durchführen — Nachweis mit Mess- und Prüfprotokoll (NIV/NIN)." },
  ],
};
