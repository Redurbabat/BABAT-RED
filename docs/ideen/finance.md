# 💡 Ideen-Universum: Finance

Stand: 2026-07-10 · **500 Ideen** für den Finance-Space von BABAT RED, verteilt auf 10 Kategorien à 50.
Alles local-first (Finanzdaten bleiben im Browser, keine Pflicht-Cloud, kein Open-Banking-Zwang), CHF, Schweizer Realität, zugeschnitten auf einen Elektriker-Lehrling mit Lehrlingslohn.
Format je Zeile: `NNN | Titel — Nutzen | Aufwand (S=Stunden, M=Tage, L=Wochen) | Label`.

## 1. Kern-Funktionen (001–050)

001 | QR-Rechnung scannen — Swiss-QR-Code per Kamera/Bild parsen (Betrag, Empfänger, Referenz) und als geplante Zahlung anlegen. | M | Kern
002 | QR-Rechnungs-Fälligkeitsliste — offene QR-Zahlungen mit Fällig-Ampel und automatischem Kalender-Bridge-Termin. | S | Kern
003 | TWINT-Erkennung — Buchungstexte wie „TWINT +4179…" erkennen, Gegenpartei aus dem Nachrichtentext ziehen und sauber benennen. | S | Kern
004 | Säule-3a-Tracker — Einzahlungen gegen das Jahresmaximum (konfigurierbar, z. B. 7'258 CHF) zählen, Rest-Betrag anzeigen. | S | Kern
005 | 3a-Dezember-Erinnerung — im November warnen, wie viel 3a-Luft noch offen ist, bevor das Steuerjahr endet. | S | Kern
006 | Steuerrückstellungs-Automat — bei jedem Lohneingang X % auf ein virtuelles „Steuern"-Töpfchen buchen, damit die Rechnung nie überrascht. | M | Kern
007 | Steuererklärungs-Mappe — Buchungen als „steuerrelevant" markieren (Berufskosten, 3a, Weiterbildung, Spenden) und als Jahresliste exportieren. | M | Kern
008 | Krankenkassen-Franchise-Tracker — Arztrechnungen gegen Franchise und 10 %-Selbstbehalt (bis 700 CHF) zählen, Fortschritt anzeigen. | M | Kern
009 | Prämien-Wechsel-Reminder — Krankenkassenprämie erfassen und Ende Oktober an den Vergleich erinnern (Kündigungsfrist 30.11.). | S | Kern
010 | Serafe-Fixposten — die Serafe-Abgabe als Jahres-Fixkosten-Vorlage mit Monatsäquivalent, damit sie im Budget sichtbar ist. | S | Kern
011 | 13.-Monatslohn-Planer — den 13. vorab aufteilen (x % sparen, y % Steuern, z % frei) statt ihn im Dezember zu verdampfen. | S | Kern
012 | Split-Buchung — einen Migros-Einkauf auf mehrere Kategorien aufteilen (Essen/Haushalt/Geschenk) statt alles in einen Topf. | M | Kern
013 | Belegfoto an Buchung — Quittungsfoto in IndexedDB an die Buchung hängen (Garantie, Rückgabe, Steuern). | M | Kern
014 | Bargeld-Portemonnaie — Bargeld als eigenes Konto mit Bezug/Abgleich, damit Bancomat-Bezüge nicht als „Ausgabe Sonstiges" enden. | S | Kern
015 | EUR-Einkauf — Fremdwährungsbuchung mit Kurs und CHF-Gegenwert für Deutschland-Einkäufe und Ferien. | M | Kern
016 | Rückerstattungs-Tracker — offene Erstattungen (Krankenkasse, Betrieb, Retouren) mit Status offen/erhalten. | S | Kern
017 | Mietkautions-Merker — Kaution als gebundenes Vermögen erfassen, das im Nettovermögen sichtbar, aber nicht ausgebbar ist. | S | Kern
018 | Gutschein-Verwaltung — Geschenkkarten mit Restwert und Ablaufdatum, Erinnerung bevor sie verfallen. | S | Kern
019 | Cashback-Notizen — Cumulus/Supercard-Guthaben als Merkfeld je Händler, damit Punkte beim Grosseinkauf eingelöst werden. | S | Kern
020 | Abo-Radar — wiederkehrende Zahlungen automatisch aus Buchungen erkennen (Intervall + ähnlicher Betrag) und als Abo-Liste zeigen. | M | Kern
021 | Abo-Jahreskosten-Liste — jedes Abo in CHF/Jahr umgerechnet und absteigend sortiert: der ehrlichste Spar-Blick. | S | Kern
022 | Kündigungsfristen am Abo — Kündigungsdatum je Abo mit Vorlauf-Erinnerung über das Erinnerungs-Modul. | S | Kern
023 | Preisvergleich-Merkliste — Referenzpreise (Migros/Lidl/Aldi) lokal notieren und beim Buchen den günstigsten Merker zeigen. | M | Kern
024 | Sparziel-Rückwärtsrechnung — Zieldatum eingeben, App rechnet die nötige Monatsrate und prüft sie gegen das Budget. | S | Kern
025 | Sparziel-Vorlagen CH — vorgefüllte Ziele: Führerschein, erstes Auto, eigene Wohnung (Kaution + Umzug), Ferien. | S | Kern
026 | Notgroschen-Ziel — automatisches Ziel „3 Netto-Monatslöhne" mit Fortschritt aus dem echten Kontostand. | S | Kern
027 | Buchungs-Vorlagen — häufige Buchungen (Mittag 12.50) als 1-Klick-Vorlage speichern. | S | Kern
028 | Tags zusätzlich zu Kategorien — Querschnitts-Auswertung wie #ferien2026 oder #baustelle über Kategoriegrenzen hinweg. | M | Kern
029 | Such-Operatoren — Suche mit `>50`, `kat:essen`, `monat:2026-05` für präzise Treffer ohne Scrollen. | M | Kern
030 | Konto-Abgleich — Bank-Saldo eintippen, App zeigt die Differenz zum eigenen Stand und die verdächtigen Zeiträume. | M | Kern
031 | Geplante Zahlungen (Soll/Ist) — erwartete Rechnungen vormerken und beim Eintreffen automatisch matchen. | M | Kern
032 | Privat-Darlehen-Register — verliehenes Geld an Freunde mit Rückzahlungs-Status und sanfter Erinnerungs-Frist. | S | Kern
033 | „Schuldet mir"-Merker — geteilte Auslagen (Kinoabend vorgestreckt) bis zum Ausgleich sichtbar halten. | S | Kern
034 | Jahres-vs-Monatszahlung-Rechner — zeigt bei Versicherungen/Abos, wie viel die Jahreszahlung gegenüber monatlich spart. | S | Kern
035 | Skonto-Feld — Skonto/Rabatt an Rechnungen erfassen, Jahres-Summe „durch schnelles Zahlen gespart". | S | Kern
036 | Lohnabrechnungs-Erfassung — Brutto, AHV/IV/EO, ALV, BVG, NBU als Struktur erfassen: Netto verstehen statt nur sehen. | M | Kern
037 | Projekt-Umschlag — zweckgebundenes Budget (Ferien, Festival) als Umschlag mit eigenem Verlauf. | M | Kern
038 | Envelope-System komplett — alle variablen Kategorien als monatlich befüllte Umschläge mit Übertrag-Option. | L | Kern
039 | Aufrunden-Sparen — jede Buchung auf ganze CHF runden, die Differenz wandert automatisch ins gewählte Sparziel. | S | Kern
040 | Ratenkauf-Entlarver — bei „0 %"-Deals die effektiven Gesamtkosten inkl. Gebühren ausrechnen, bevor man klickt. | S | Kern
041 | Sparzins-Rechner — Jugendkonto-/Sparkonto-Zins eintragen und den Jahresertrag realistisch (ernüchternd) zeigen. | S | Kern
042 | Konto-Archiv — alte Konten ausblenden statt löschen; Historie und Nettovermögens-Verlauf bleiben korrekt. | S | Kern
043 | 5-Rappen-Rundung — Bargeldbuchungen automatisch auf 0.05 runden, wie es die Kasse tut. | S | Kern
044 | Lehrlingslohn-Budgetvorlage — Startbudget nach Budgetberatung.ch-Richtwerten, skaliert auf 600–1'400 CHF Lohn. | M | Kern
045 | Wohnkosten-Faustregel-Check — warnt, wenn geplante Miete über 1/3 des Nettoeinkommens liegt. | S | Kern
046 | Jahresrechnungs-Glätter — unregelmässige Rechnungen (Serafe, Versicherung, Verkehrssteuer) als automatische Monatsrückstellung. | M | Kern
047 | Steuerfristen-Merker — kantonale Abgabefrist + Fristverlängerung als Termine mit Checkliste. | S | Kern
048 | Einnahmen-Kategorien — Lohn, Spesen, Nebenjob, Geschenke getrennt auswerten statt ein Einnahmen-Einheitsbrei. | S | Kern
049 | Monatsabschluss-Checkliste — geführter Abschluss: abgleichen, Unkategorisiertes leeren, Budget prüfen, Snapshot. | M | Kern
050 | Kategorien-Zusammenführung — Kategorie umbenennen/mergen mit Vorschau, wie viele Buchungen betroffen sind. | M | Kern

## 2. Automatisierung / AI (051–100)

051 | Abo-Preiserhöhungs-Alarm — erkennt, wenn ein wiederkehrender Betrag steigt (Netflix +2 CHF) und meldet die Jahres-Mehrkosten. | S | AI
052 | Anomalie-Wächter — Buchung deutlich über dem Kategorie-Median wird markiert („3× teurer als dein üblicher Coiffeur"). | M | AI
053 | Doppelbuchungs-Verdacht — gleicher Betrag + Händler innert 48 h wird zur Prüfung vorgelegt (manuell + Import gemischt). | S | AI
054 | Klartext-Monatsbericht — deterministischer 5-Satz-Bericht („+120 CHF gespart, Essen 15 % über Plan"), optional KI-verfeinert. | M | AI
055 | „Kann ich mir das leisten?" — Betrag eingeben, App antwortet aus Budgetrest, Fixkosten und Sparzielen statt aus dem Bauch. | M | AI
056 | Sparpotenzial-Finder — Top-3 variable Kategorien mit steigendem Trend und konkretem Einsparvorschlag in CHF. | M | AI
057 | Monatsende-Prognose — erwarteter Kontostand am 31. aus Fixkosten, offenen Rechnungen und Tagesdurchschnitt. | M | AI
058 | Zahltag-Erkennung — Lohneingangs-Muster erkennen und Budgets automatisch am Lohnzyklus statt am Kalendermonat ausrichten. | M | AI
059 | Regel-Vorschläge — „Du hast 8× Migros manuell kategorisiert — Regel anlegen?" mit 1-Klick-Übernahme in die Kategorie-Engine. | S | AI
060 | Fixkosten-Vorschlag — regelmässige Beträge automatisch als Fixkosten-Kandidaten markieren, Nutzer bestätigt. | S | AI
061 | Beleg-OCR via Sidecar — Quittungsfoto durch selbst gehosteten OCR-Sidecar in Betrag/Datum/Händler wandeln (optional, ehrlich gelabelt). | M | AI
062 | QR-Foto-Decoder lokal — QR-Rechnung per BarcodeDetector im Browser decodieren, kein Bild verlässt das Gerät. | M | AI
063 | Kategorie-Konfidenz — Engine zeigt, wie sicher sie ist; unsichere Buchungen landen in der Prüf-Inbox statt falsch im Chart. | M | AI
064 | Wochen-Budget-Coach — jeden Sonntag 3 Sätze: was lief gut, was kippt, was diese Woche anders machen. | M | AI
065 | Kündigungsbrief-Generator — für ein Abo per Klick ein fertiges Kündigungsschreiben mit Adresse und Frist erzeugen (Vorlage offline, KI optional). | S | AI
066 | Steuerabzugs-Hinweise — erkennt abzugsfähige Kategorien (Weiterbildung, Berufskosten, 3a) und sammelt sie fürs Steuerjahr. | M | AI
067 | What-if-Simulator — „Netflix künden + 50 CHF/Mt mehr sparen" → Führerschein-Zieldatum verschiebt sich live nach vorn. | M | AI
068 | Frage-Parser — „Wie viel Essen im Mai?" als deterministischer Query-Parser, KI nur als Fallback bei freien Formulierungen. | M | AI
069 | CSV-Format-Assistent — unbekanntes Bank-CSV per KI auf Spalten mappen lassen, Nutzer bestätigt das Mapping vor dem Import. | M | AI
070 | Händler-Normalisierung — „MIGROS M ZUERICH 123" → „Migros" über Regelwerk + Lernliste, Charts werden endlich sauber. | M | AI
071 | Kategorien-Aufräumer — findet Beinahe-Duplikate („Essen"/„Lebensmittel") und schlägt Zusammenlegung mit Vorschau vor. | M | AI
072 | Alert-Baukasten — eigene Regeln wie „wenn Ausgang > 150 CHF im Monat → Hinweis" ohne Code zusammenklicken. | M | AI
073 | Spar-Automat-Vorschlag — berechnet den sicher übrigen Monatsbetrag und schlägt eine feste „Zuerst-sparen"-Rate vor. | M | AI
074 | Händler-Preisdrift — steigender Durchschnittsbon beim gleichen Händler über 6 Monate wird sichtbar gemacht. | M | AI
075 | Unscharfe Wiederkehr-Erkennung — Strom/Handy mit schwankendem Betrag (±10 %) trotzdem als wiederkehrend erkennen. | M | AI
076 | Wochenend-Nachbesprechung — Montag fasst die App Impuls-Ausgaben des Wochenendes zusammen, neutral und ohne Moral. | S | AI
077 | Ziel-Coach — Sparziel hinter Plan → konkreter Vorschlag: Rate erhöhen, Datum schieben oder Kategorie X drosseln. | M | AI
078 | Krankenkassen-Beleg-Routing — erkannte KK-Rechnungen automatisch in den Franchise-Tracker einspeisen. | S | AI
079 | Lohn-Plausibilität — Netto weicht vom üblichen ab → Hinweis mit Vermutung (13.? Spesen? Zulagen?). | S | AI
080 | Fixkostenquoten-Frühwarnung — drei Monate steigende Fixkostenquote lösen eine ruhige Warnkarte aus. | S | AI
081 | KI-Datenschutz-Vorschau — vor jeder Finanz-KI-Anfrage exakt zeigen, welche aggregierten Zahlen ans Modell gehen. | S | AI
082 | Bon-Positions-Split — Kassenzettel-OCR (Sidecar) teilt einen Einkauf automatisch auf Kategorien je Position auf. | L | AI
083 | Budget-Erstvorschlag — aus 3 Monaten Historie ein komplettes Kategorien-Budget generieren, Nutzer justiert nur noch. | M | AI
084 | Regel-Konfliktfinder — zwei Kategorisierungs-Regeln, die denselben Händler treffen, werden erkannt und aufgelöst. | S | AI
085 | Jahres-Rückblick-Text — im Dezember ein ehrlicher Jahres-Essay mit Highlights, Tiefpunkten und einer Zahl des Jahres. | M | AI
086 | Abo-Quartals-Interview — alle 3 Monate die Abo-Liste zum Abhaken vorlegen: behalten / künden / unsicher. | S | AI
087 | Verhandlungs-Munition — für Handy-Abo/Krankenkasse die eigenen Zahlen als Argumentationsliste aufbereiten. | M | AI
088 | Kontext-Spartipp — Tipp des Tages aus deterministischem Katalog, aber mit echtem Zahlenbezug („dein Take-Away-Schnitt: 14.20"). | M | AI
089 | CSV-Fehler-Erklärer — abgelehnte Importzeilen in verständlichem Deutsch erklären statt nur „Zeile 47 ungültig". | S | AI
090 | Grossausgaben-Timing — für eine geplante Anschaffung den cashflow-besten Monat vorschlagen (nach 13., vor Prämienrechnung). | M | AI
091 | BM25-Händler-Matching — neue, unbekannte Buchungstexte per vorhandener textRelevanz-Suche dem ähnlichsten bekannten Händler zuordnen. | M | AI
092 | Richtwert-Kommentar — Fixkosten gegen Budgetberatung-Richtwerte vergleichen und Abweichungen in einem Satz einordnen. | M | AI
093 | Storno-Matcher — Gutschrift, die eine frühere Belastung spiegelt, automatisch als Storno-Paar verknüpfen. | M | AI
094 | Spesen-Nachreich-Wecker — erkannte Berufsauslagen ohne Erstattung nach 30 Tagen zur Nachfrage beim Betrieb vorlegen. | S | AI
095 | Monats-Diff — „Neu in diesem Monat: 3 Händler, 1 Abo, 1 Kategorie-Rekord" als kompakte Neuigkeiten-Karte. | S | AI
096 | Analyse-Verlauf — frühere KI-Analysen speichern und beim nächsten Mal das Delta zeigen („Empfehlung umgesetzt?"). | M | AI
097 | Zieldatum-Realismus-Check — beim Anlegen eines Sparziels sofort prüfen, ob die Rate zur bisherigen Sparquote passt. | S | AI
098 | Ferien-Auto-Tagging — Häufung ausländischer Händler in einem Zeitraum automatisch als Reise bündeln und taggen. | M | AI
099 | Erste-Wohnung-Rechner — Kaution, Umzug, Hausrat, Nebenkosten aus hinterlegten CH-Referenztabellen schätzen, KI nur zur Feinjustierung. | M | AI
100 | KI-Selbstkosten-Anzeige — RED-Ops-Bridge zeigt, was die Finanz-KI-Aufrufe selbst kosten — Transparenz auch über die App. | S | AI

## 3. Datenvisualisierung (101–150)

101 | Einkommens-Sankey — Lohn fliesst sichtbar in Fixkosten, Variables, Sparen; der stärkste „Wohin geht mein Geld?"-Blick. | M | Viz
102 | Sparziel-Ringe — alle Sparziele als Fortschrittsringe auf einer Karte, Reihenfolge nach Nähe zum Ziel. | S | Viz
103 | Kategorien-Treemap — Monatsausgaben als Flächen-Kacheln, Grösse = Betrag, Klick = Drilldown. | M | Viz
104 | Fix/Variabel-Stapelband — je Monat ein Balken aus Fixkosten- und Variabel-Anteil: Strukturwandel auf einen Blick. | S | Viz
105 | Burn-down bis Zahltag — Restbudget-Linie gegen Ideallinie bis zum nächsten Lohn; ein Blick genügt. | M | Viz
106 | Wochentags-Profil — Balken Mo–So zeigen, an welchen Tagen das Geld geht (Spoiler: Freitag/Samstag). | S | Viz
107 | Ausgaben-Uhr — 24-h-Kreis der Buchungszeiten deckt Znüni-, Mittags- und Feierabend-Muster auf. | S | Viz
108 | Vermögens-Wasserfall — Monatsveränderung des Nettovermögens als Wasserfall: Lohn rein, Blöcke raus, Delta unten. | M | Viz
109 | Restschuld-Kurve — Kreditverlauf mit farblich getrenntem Zins- und Tilgungsanteil je Rate. | S | Viz
110 | Franchise-Thermometer — Jahresfortschritt Richtung Franchise + Selbstbehalt-Deckel als Thermometer. | S | Viz
111 | 3a-Jahresbalken — Einzahlungen gegen die Maximum-Linie, Restpotenzial farblich hervorgehoben. | S | Viz
112 | Abo-Donut — alle Abos als Donut nach Jahreskosten, das teuerste Segment pulsiert dezent. | S | Viz
113 | Sparquoten-Trend — 24-Monats-Linie der Sparquote mit Ereignis-Markern (Lohnerhöhung, neues Abo). | S | Viz
114 | Kontostand-Zeitreise — Verlaufslinie mit anklickbaren Markern für Grossereignisse („Werkzeugkauf", „13."). | M | Viz
115 | Kleinvieh-Lupe — Summe aller Käufe unter 5 CHF pro Monat: die unsichtbaren Franken sichtbar gemacht. | S | Viz
116 | Drilldown-Brotkrumen — Jahr → Monat → Kategorie → Buchung als durchklickbare Chart-Kette mit Zurück-Pfad. | M | Viz
117 | Monats-Schieberegler — zwei Monate übereinanderlegen und mit einem Slider vergleichen. | M | Viz
118 | Budget-Vorher/Nachher — bei Budget-Änderung beide Verteilungen nebeneinander, Differenz beschriftet. | S | Viz
119 | Einnahmen-Stabilität — Streuung von Lohn/Nebenjob/Zulagen als Bandbreiten-Chart: wie planbar ist mein Einkommen? | M | Viz
120 | Konto-Fluss-Chord — Umbuchungen zwischen Konten als Chord-Diagramm, dicke Bänder = viel Bewegung. | M | Viz
121 | Prognose-Band — Monatsende-Prognose als Min/Erwartet/Max-Korridor statt falscher Punktgenauigkeit. | M | Viz
122 | Ziel-Zeitstrahl — alle Sparziele auf einer Zeitachse mit erwartetem Erreichungsdatum. | S | Viz
123 | Budget-Ampel-Kacheln — jede Kategorie als Kachel grün/gelb/rot mit Restbetrag gross drauf. | S | Viz
124 | Kategorie-Boxplot — Verteilung der Buchungsgrössen je Kategorie zeigt Ausreisser ehrlich. | M | Viz
125 | Jahresringe — jedes Finanzjahr als Baumring, Dicke = Sparleistung; über Jahre entsteht ein persönlicher Stamm. | M | Viz
126 | Händler-Top-10 — Ranking der teuersten Händler mit Trendpfeilen gegenüber Vormonat. | S | Viz
127 | Fixkostenquoten-Tacho — Tachonadel mit grünem Bereich nach Budgetberatung-Richtwert. | S | Viz
128 | Druck-Kontoauszug — rappengenauer Monatsauszug als saubere Druckansicht für Ordner und Amt. | S | Viz
129 | Zwölf Mini-Monate — Small-Multiples: 12 winzige Monatscharts nebeneinander machen das Jahr scanbar. | M | Viz
130 | Schulden-Abbau-Berg — invertierter Berg, der pro Rate abgetragen wird — Fortschritt fühlbar machen. | S | Viz
131 | Ersparnis-Äquivalente — „Dein Notgroschen = 2.4 Monatslöhne = 31 Baustellentage" als Vergleichskarte. | S | Viz
132 | Inflations-Overlay — statisch hinterlegter LIK-Index legt sich über die eigene Ausgabenkurve: Teuerung vs. eigenes Verhalten. | M | Viz
133 | Sparziel-ETA-Kurve — Erreichungsdatum als Kurve über die Zeit: nähert es sich oder flieht es? | S | Viz
134 | Kategorien-Streamgraph — Ausgabenanteile fliessen als Ströme durchs Jahr, saisonale Muster werden sichtbar. | M | Viz
135 | Konten-Sparklines — Mini-Verlaufslinie direkt in jeder Zeile der Kontenliste. | S | Viz
136 | Budgetrest-Grosszahl — ein Dashboard-Widget mit genau einer Zahl: was heute noch drinliegt. | S | Viz
137 | Abo-Zeitachse — wann kam welches Abo dazu, wann flog eines raus: die Abo-Biografie. | S | Viz
138 | Vermeidbare-Kosten-Zähler — Mahngebühren, verpasste Skonti und Verzugszinsen als eigenes Jahres-Konto der Ärgernisse. | S | Viz
139 | Händler×Kategorie-Matrix — Heat-Matrix zeigt, welcher Händler welche Kategorien dominiert. | M | Viz
140 | Monats-Bild — Kernzahlen des Monats als ein schön gerendertes PNG (Canvas), lokal gespeichert. | M | Viz
141 | Kredit-Szenario-Vergleich — zwei Tilgungsvarianten (Rate +50 CHF) als Kurvenpaar mit Zinsersparnis-Beschriftung. | M | Viz
142 | Meilenstein-Linien — „erste 1'000 / 5'000 / 10'000 CHF" als horizontale Ziellinien im Vermögens-Chart. | S | Viz
143 | Ausreisser-Scatter — Betrag × Datum als Punktwolke, Ausreisser als markierte Sterne mit Tooltip. | M | Viz
144 | Theme-feste Chart-Palette — eine geprüfte Farbpalette, die in Hell und Dunkel identisch lesbar ist. | S | Viz
145 | Referenz-Doppelring — eigener Ausgaben-Ring innen, Budgetberatung-Referenz aussen: Abweichung sofort sichtbar. | M | Viz
146 | Tilgungs-Gantt — alle Kredite/Raten als Gantt-Balken bis zur Schuldenfreiheit. | M | Viz
147 | Wiederkehrend-Raster — Zeilen = Abos, Spalten = Monate, Häkchen = bezahlt: Lücken und Doppel springen ins Auge. | S | Viz
148 | Tagesschnitt-Linie — laufender Tagesdurchschnitt im Monat gegen den Vormonats-Schnitt. | S | Viz
149 | Lohn-Lehrjahres-Linie — Lohnverlauf vom 1. Lehrjahr bis heute mit Stufen an jedem August. | S | Viz
150 | A4-Jahresbericht — druckbarer Jahresreport mit den 6 wichtigsten Charts und einer Kennzahlen-Seite. | M | Viz

## 4. 3D & Animation (151–200)

151 | Münzstapel-Sparziel — Canvas-2.5D-Münzstapel wächst physisch mit jedem gesparten Franken. | M | 3D
152 | Liquid-Fill-Budgetglas — jede Kategorie ein Glas, der Füllstand schwappt sanft beim Buchen. | M | 3D
153 | Ziel-Konfetti — dezenter Konfettiregen genau einmal beim Erreichen eines Sparziels. | S | 3D
154 | Count-up-Kontostand — Zahlen zählen beim Öffnen weich hoch statt hart zu erscheinen. | S | 3D
155 | Tilt-Kontokarten — Konten als TiltCards (Wow-Baukasten) mit Glanzkante, wie edle Bankkarten. | S | 3D
156 | Coin-Drop beim Buchen — kurze Münzfall-Animation (+ optionaler RedSound) bestätigt jede Erfassung. | S | 3D
157 | Vermögens-Bergprofil — 3D-anmutender Berg wächst mit dem Nettovermögen; Gipfel = Langzeitziel. | M | 3D
158 | Schulden-Grube — Grube füllt sich Rate für Rate mit Erde, bis sie eben ist: Schuldenfreiheit als Landschaft. | M | 3D
159 | Finanz-Galaxie — Kategorien als Planeten im bestehenden Universum-Graph (UniTyp-Erweiterung), Umlaufbahn = Budgettreue. | M | 3D
160 | Parallax-Finance-Hero — Kopfbereich mit Tiefenebenen, die der Maus/Neigung folgen (ParallaxTiefe-Baukasten). | S | 3D
161 | Karten-Flip — Kontokarte dreht sich um und zeigt auf der Rückseite Details und Sparkline. | S | 3D
162 | Zahltag-Aurora — am Lohntag pulsiert der Aurora-Hintergrund einmal warm auf. | S | 3D
163 | Sparziel-Rakete — Rakete steigt mit dem Fortschritt; Etappenzündung bei 25/50/75 %. | M | 3D
164 | Geldschein-Flug — grosse Ausgaben lassen einen stilisierten Schein davonflattern: bewusst, nicht strafend. | S | 3D
165 | Monats-Morphing — beim Monatswechsel morphen die Kennzahlen weich in die neuen Werte. | S | 3D
166 | GlowRing-Budgets — Budget-Fortschritt als GlowRing (bestehende Komponente), Glühen intensiviert sich Richtung Limit. | S | 3D
167 | Weiche Ampel — Budgetfarbe wandert als Verlauf von Grün nach Rot statt hart umzuschalten. | S | 3D
168 | Tiefen-Balkenchart — Canvas-Balken mit leichtem Tilt und Schattenwurf für den Jahresvergleich. | M | 3D
169 | Ketten-Kredit — Restschuld als Kette; jede Rate lässt hörbar ein Glied zerspringen. | M | 3D
170 | Schimmer-Skeletons — Finanz-Listen laden mit sanftem Schimmer-Skeleton statt Spinner. | S | 3D
171 | Physik-Sparschwein — Münzen fallen mit simpler 2D-Physik ins Kässeli und stapeln sich echt. | M | 3D
172 | Tag/Nacht-Finance-Szene — Hero-Hintergrund folgt der Uhrzeit (adaptiveUi-Bridge), abends ruhige Nachtstimmung. | S | 3D
173 | Abgleich-Häkchen — beim Konto-Abgleich zeichnet sich das Häkchen als Pfadanimation. | S | 3D
174 | Monats-Zeitraffer — Replay-Knopf lässt alle Buchungen des Monats in 10 Sekunden chronologisch einfliegen. | M | 3D
175 | Vermögens-Baum — Baum wächst mit dem Vermögen, Äste = Konten, Blätter = Sparziele. | M | 3D
176 | P&L-Wetterpartikel — im Trading-Journal regnet oder scheint es je nach Monats-P&L (dezent, abschaltbar). | S | 3D
177 | Schwebende Rechnungs-Karten — offene QR-Rechnungen als leicht schwebender Kartenstapel, Bezahlen lässt sie landen. | M | 3D
178 | Elastischer CHF-Refresh — Pull-to-Refresh mit federndem Franken-Symbol. | S | 3D
179 | Lebendige Kategorie-Icons — CSS-Mikroanimationen: Essens-Icon dampft, Auto-Icon wippt beim Hover. | M | 3D
180 | Etappen-Feuerwerk — kleines Feuerwerk bei 25/50/75 % eines Sparziels, gross erst bei 100 %. | S | 3D
181 | Zahltag-Flipclock — Countdown zum nächsten Lohn als mechanisch klappende Flipclock. | S | 3D
182 | Prognose-Nebel — der Zukunftsteil des Kontostand-Charts liegt unter animiertem Nebel: ehrlich unsicher. | M | 3D
183 | Reduced-Motion-Garantie — jede Finance-Animation respektiert prefers-reduced-motion und den RedLook-Effekte-Schalter. | S | 3D
184 | Ausgaben-Puls — Herzschlaglinie im Header; Frequenz steigt mit dem Ausgabentempo der Woche. | M | 3D
185 | Speicher-Münzdreher — beim Speichern dreht sich eine 3D-CSS-Münze einmal um die Achse. | S | 3D
186 | Glas-Kreditkarten — Kredite als wow.css-Glaskarten mit Tiefenstaffelung nach Restschuld. | S | 3D
187 | Abo-Karussell — Abos in einem 3D-Ring durchblättern, das teuerste steht immer vorn. | M | 3D
188 | Budget-Sanduhr — Sand = Restbudget, rieselt real proportional zum Monatsfortschritt. | M | 3D
189 | Magnet-Snap-Ziele — Sparziel-Karten schnappen beim Umsortieren magnetisch in ihre Slots. | S | 3D
190 | Jahres-Kamerafahrt — Scrollytelling: Scrollen fliegt als Kamerafahrt durch die 12 Monate mit Stationen. | L | 3D
191 | Fixkosten-Tetris — Fixkosten-Blöcke stapeln sich zu Monatsbeginn in den Budget-Container; was oben rausragt, ist das Problem. | M | 3D
192 | Trophäen-Leiste — kleine Erfolgs-Sterne sammeln sich dauerhaft in einer Leiste am Finance-Kopf. | S | 3D
193 | Kässeli-Bruch — bewusste Entnahme aus einem Sparziel zerbricht das Sparschwein sichtbar — Reibung als Feature. | S | 3D
194 | Geldpartikel-Skin — optionaler Finance-Hintergrund mit ruhig treibenden Partikeln (SpaceSignatur-Muster). | S | 3D
195 | Tankstellen-Rollen — Jahres-Summen rollen wie mechanische Zapfsäulen-Ziffern ein. | S | 3D
196 | Balken-Federung — Chart-Balken federn beim Hover minimal und heben ihren Tooltip an. | S | 3D
197 | Monats-Wisch — Monatswechsel als sanfter Seiten-Curl statt hartem Neuzeichnen. | S | 3D
198 | Gargantua-Schulden — Schulden als schwarzes Loch im Wissensgraph-Stil; jede Tilgung ist entkommendes Licht. | M | 3D
199 | Umbuchungs-Lichtpuls — Transfers zwischen Konten wandern als Lichtpuls der Verbindungslinie entlang (Atlas-linien-licht-Muster). | S | 3D
200 | Erfolgskarte als PNG — animierte Feier-Karte rendert am Ende als speicherbares Bild (Canvas-Snapshot). | M | 3D

## 5. Gamification (201–250)

201 | No-Spend-Day-Streak — Tage ohne variable Ausgabe zählen; Streak-Flamme im Dashboard-Widget. | S | Game
202 | 52-Wochen-Challenge — Woche N = N Franken sparen (rückwärts wählbar); Jahresendstand: 1'378 CHF. | S | Game
203 | Erste-1'000-Abzeichen — Meilenstein-Badges für 100/500/1'000/5'000 CHF Nettovermögen. | S | Game
204 | Monats-Bosskampf — der Monat ist der Boss; Budget halten = Boss besiegt, mit Boss-Karte im Verlauf. | M | Game
205 | Spar-XP und Level — XP für Buchen, Abgleichen, Ziele; Level schalten kosmetische Extras frei. | M | Game
206 | Verzicht-Zähler — „Kiosk ausgelassen"-Knopf bucht nichts, zählt aber die ersparte Summe hoch. | S | Game
207 | Frugal-Woche — 7-Tage-Challenge mit Tagesbudget-Limit und Abschluss-Urkunde. | S | Game
208 | CH-Finanz-Quiz — Fragenkatalog zu Franchise, Betreibung, Skonto, 3a — Wissen in Lernkarten-Manier. | M | Game
209 | Rennen gegen das Vorjahres-Ich — gleicher Monat, letztes Jahr, als Geist-Kurve zum Schlagen. | S | Game
210 | Tages-Missionen — „Heute alle Ausgaben gebucht" oder „Eine Kategorie aufgeräumt" als Mini-Quests (MissionService-Muster). | M | Game
211 | Kategorien-Meister-Album — je Kategorie ein Sammelbild, das nach 3 Monaten im Budget freigeschaltet wird. | M | Game
212 | Tagesbudget-Combo — jeder Tag unter Tagesbudget erhöht den Multiplikator; ein Ausrutscher resettet sanft. | S | Game
213 | Selbstdefinierte Belohnungen — an Meilensteine eigene Belohnungen knüpfen („bei 50 %: Kino"), App erinnert daran. | S | Game
214 | Quartals-Saisonpass — 12 Finanz-Aufgaben pro Quartal auf einem Pass-Track, ohne Bezahlmechanik. | M | Game
215 | Ehrentitel — „Rappenspalter", „Budget-Ninja", „Skonto-Jäger" nach Verhaltensmustern verliehen. | S | Game
216 | CH-Münz-Sammlung — virtuelle 5-Räppler bis 5-Liber für Erfolge; die Sammlung hängt im Profil. | M | Game
217 | Monatsnote 1–6 — Wochen-/Monatsrückblick mit Schweizer Schulnote inkl. Notenbegründung. | S | Game
218 | Humor-Badges (Opt-in) — augenzwinkernde Abzeichen wie „Znüni-König" nur für Nutzer, die es wollen. | S | Game
219 | Sparziel-Pflanze — pro Ziel wächst eine Pflanze; Einzahlungen giessen, Entnahmen lassen Blätter hängen. | M | Game
220 | Buchungs-Streak-Joker — wie in Lexis: ein Joker pro Monat rettet die Erfassungs-Serie bei einem vergessenen Tag. | S | Game
221 | Perfekter-Monat-Trophäe — alle Budgets grün + Abschluss gemacht = Trophäe mit Monatsgravur. | S | Game
222 | Challenge-Vorlagen — „30 Tage kein Take-Away", „1 Monat Mittag von zu Hause" 1-Klick starten (Challenges-Modul-Bridge). | S | Game
223 | Frische-Bonus — Belege am selben Tag gebucht geben mehr XP als Wochen-Nachträge. | S | Game
224 | Selbst-Duell — zwei eigene Monate treten in 5 Disziplinen (Sparquote, Fixkosten, Impulskäufe …) gegeneinander an. | S | Game
225 | Chart-Skins freispielen — Level schalten alternative Chart-Looks frei (Neon, Retro, Nolan). | M | Game
226 | Finanz-Bingo — 3×3-Monatskarte mit Aufgaben („1 Abo geprüft", „Skonto genutzt"); Reihe = Bingo-Bonus. | M | Game
227 | Schätz-Spiel Monatsende — am 1. die eigenen Monatsausgaben schätzen; Präzision gibt Punkte und schult das Gefühl. | S | Game
228 | Notgroschen-Schild — ununterbrochene Zeit ohne Notgroschen-Entnahme als Schild-Level (Bronze bis Diamant). | S | Game
229 | Erfassungs-Bestzeit — Speedrun-Timer: Buchung in unter 5 Sekunden erfasst? Bestzeiten-Liste. | S | Game
230 | Finanzwissen-Skilltree — Lernmodule (Budget → Steuern → Vorsorge → Investieren) als Baum mit Freischaltungen. | L | Game
231 | Quest-Reihe „Eigene Wohnung" — Kaution → Möbel → Umzug → erster Mietmonat als verkettete Quests mit Teilzielen. | M | Game
232 | Zufalls-Tagesbonus — heute doppelte XP fürs Kategorisieren: kleine Überraschung gegen Routine-Müdigkeit. | S | Game
233 | Ruhmeshalle — die 10 besten Sparmonate aller Zeiten als Podest-Ansicht. | S | Game
234 | Abo-Killer-Trophäe — jedes gekündigte Abo wird Trophäe mit eingravierter Jahresersparnis. | S | Game
235 | Rundungs-Schatz — die Aufrunden-Ersparnisse werden wöchentlich als „gefundener Schatz" inszeniert. | S | Game
236 | Wunschbild-Entpixelung — eigenes Zielfoto (Auto) wird mit jedem Spar-Prozent schärfer. | M | Game
237 | Eigen-Ligen — Bronze/Silber/Gold-Sparquote nur gegen die eigene Historie, nie gegen Fremde. | S | Game
238 | Erfolgs-Sound-Pack — RedSound-Sounds für Meilensteine, standardmässig aus, fein dosiert. | S | Game
239 | Tagesfrage — beim ersten Öffnen eine Finanzwissens-Frage; Serie richtiger Antworten wird getrackt. | S | Game
240 | Verteidigungs-Modus — Monatsbudget als Guthaben framen, das man verteidigt, statt Limite, die man reisst. | S | Game
241 | Gönn-dir-Topf — erreichte Wochenziele füllen automatisch ein kleines Belohnungsbudget ohne schlechtes Gewissen. | S | Game
242 | Flammen-Kalender — Monatskalender mit Flammen an disziplinierten Tagen (Gewohnheiten-Look). | S | Game
243 | Mystery-Badge — ein geheimes Abzeichen pro Quartal; Kriterium wird erst bei Erhalt enthüllt. | S | Game
244 | Endgegner Dezember — Geschenke-Monat mit Spezialbudget, eigener Boss-Mechanik und Extra-Belohnung. | M | Game
245 | Kauf-Gefühls-Log — beim Buchen optional 😊/😐/😣 antippen; Auswertung zeigt, welche Käufe glücklich machen. | M | Game
246 | Habit-Verknüpfung — „Ausgaben buchen" als echte Gewohnheit im Gewohnheiten-Modul mit dortiger Streak. | S | Game
247 | Prognose-Turnier — vier Wochen in Folge gut geschätzt (Idee 227) verleiht den Titel „Orakel von Bern". | S | Game
248 | Sparpuzzle — jedes gehaltene Wochenbudget legt ein Teil eines Wunschbild-Puzzles. | M | Game
249 | Ferien-Pausenmodus — Streaks pausieren ehrlich statt zu brechen, wenn der Ferien-Modus aktiv ist. | S | Game
250 | Jahres-Award-Show — im Dezember Verleihung in 8 Kategorien („Sparsamster Monat", „Comeback des Jahres"). | M | Game

## 6. Elektriker- / Azubi-Bezug (251–300)

251 | Lehrlingslohn-Stufenplan — Lohn je Lehrjahr (EIT.swiss-Richtwerte editierbar) mit automatischer Erhöhung im August. | S | Elektro
252 | QV-Lohnsprung-Vorschau — Monteur-Einstiegslohn nach dem QV neben dem heutigen Lohn: Motivation in CHF. | S | Elektro
253 | Werkzeugkosten-Tracker — Werkzeugkäufe (Knipex, Wera …) als Kategorie mit Garantie-Verknüpfung ins Inventar-Modul. | S | Elektro
254 | Werkzeug-Abschreibung — Anschaffungskosten auf Arbeitstage umgelegt: „Dein Seitenschneider kostet 8 Rappen pro Tag." | S | Elektro
255 | GAV-Spesen-Erfassung — Mittagszulage, Auswärtszulage und Kilometergeld nach GAV-Ansätzen strukturiert erfassen. | M | Elektro
256 | Spesen-Abgleich — erfasste Spesen gegen die Lohnabrechnung matchen: fehlt eine Zulage, fällt es auf. | M | Elektro
257 | Betriebs-Auslagen getrennt — für den Betrieb vorgestrecktes Material läuft separat und verfälscht nie das Privatbudget. | S | Elektro
258 | Arbeitsweg-Rechner — GA/Halbtax/Streckenabo gegen Töff/Auto pro Monat durchrechnen, inkl. Parkkosten. | M | Elektro
259 | Berufskleidungs-Budget — S3-Schuhe, Arbeitshosen mit Verschleiss-Intervall und Rückstellung pro Monat. | S | Elektro
260 | ÜK-Kosten-Merker — überbetriebliche Kurse mit Anreise-/Verpflegungskosten als eigener Ausbildungsposten. | S | Elektro
261 | QV-Kosten-Sparziel — Prüfungsgebühren, Vorbereitungskurse und Material fürs Qualifikationsverfahren als Etappenziel. | S | Elektro
262 | Noten-Prämien-Tracker — Betriebsprämien für gute Semesternoten erfassen und mit dem Schule-Modul verknüpfen. | S | Elektro
263 | Rechnung mit Swiss QR — für erlaubte Nebenjobs eine eigene Rechnung inkl. generiertem QR-Einzahlungsteil erzeugen. | L | Elektro
264 | Nebenjob-Register mit NIV-Hinweis — private Aufträge erfassen; die App erinnert ehrlich, welche Elektroarbeiten Bewilligung brauchen. | M | Elektro
265 | Stundensatz-Rechner — für Nebenjobs Material + Zeit + Marge kalkulieren statt Bauchpreis. | S | Elektro
266 | Arbeitsstunden-Umrechnung — jeder Preis optional in Lehrlings-Arbeitsstunden: „Diese Sneaker = 11 Stunden Baustelle." | S | Elektro
267 | Messgeräte-Sparziel — Duspol, Multimeter, Installationstester als Wunschliste mit Referenzpreisen und Priorität. | S | Elektro
268 | Weiterbildungs-Sparziel — BP Elektroprojektleiter/HFP mit realistischem Kostenrahmen und Subventions-Merker (Bundesbeiträge). | M | Elektro
269 | Verbands-Fixkosten — EIT.swiss-/Unia-Beitrag als Fixkosten-Vorlage mit Jahres-/Monatssicht. | S | Elektro
270 | Lohnabrechnungs-Erklärer — jede Abzugszeile (AHV/IV/EO, ALV, BVG, NBU) für Lernende verständlich erklärt. | M | Elektro
271 | „Ab 18"-Finanz-Checkliste — Krankenkasse selber zahlen, Serafe, Steuern, Billag-Mythen: Meilensteine der Lehre als Checkliste. | M | Elektro
272 | Steuern-in-der-Lehre-Guide — ab wann die Steuererklärung Pflicht ist, kantonal editierbarer Merkzettel mit Fristen. | M | Elektro
273 | Auto-Erstkosten-Rechner — Occasion-Preis, U25-Versicherungszuschlag, Verkehrssteuer, Vignette, Reifen als Gesamtbild. | M | Elektro
274 | Führerschein-Kostenplan — Nothelfer, Theorie, VKU, Fahrstunden (Anzahl schätzbar), Prüfung als Etappen-Sparziel mit CH-Referenzpreisen. | M | Elektro
275 | A1-Zwischenschritt-Vergleich — Töff-Ausweis jetzt vs. direkt Auto später: Kostenpfade nebeneinander. | S | Elektro
276 | Berufsrabatt-Merkliste — Händler-Rabatte mit Berufsausweis (Fachhandel, Werkzeug) lokal sammeln. | S | Elektro
277 | Diebstahl-Reserve — Rückstellung für Werkzeugverlust auf der Baustelle plus Hausrat-Deckungs-Checkliste. | S | Elektro
278 | Znüni-Budget — separates Mikro-Budget für Baustellen-Znüni mit Wochenlimit und Bäckerei-Statistik. | S | Elektro
279 | Werkzeugvorschuss-Kredit — Darlehen vom Lehrbetrieb mit Lohnabzugs-Raten als Kredit-Vorlage abbilden. | S | Elektro
280 | Zuschläge-Tracker — Überstunden-, Samstags- und Pikettzuschläge erfassen und die erwartete Lohnspitze vorausberechnen. | M | Elektro
281 | Lohn-Bausteine erklärt — Ferienlohn, 13., Zulagen: was einem in der Lehre zusteht, als Nachschlage-Karten. | M | Elektro
282 | RS-Finanzplaner — Rekrutenschule nach der Lehre: EO-Entschädigung, laufende Fixkosten und Sparlücke vorausplanen. | M | Elektro
283 | Wohnen-nach-Lehre-Vergleich — Hotel Mama mit Kostgeld vs. WG vs. eigene Wohnung als Drei-Spalten-Rechnung. | M | Elektro
284 | Kostgeld-Posten — Abgabe an die Eltern als eigener Fixposten mit Verlauf und Anteil am Lohn. | S | Elektro
285 | QV-Prämien-Planung — erwartete Erfolgsprämie des Betriebs als bedingte Einnahme im Sparplan. | S | Elektro
286 | Monteurkoffer-Komplettziel — Standard-Werkzeugliste mit Preissumme; jeder Kauf hakt ab und zeigt den Rest. | M | Elektro
287 | Arbeitsschuh-Zyklus — Erinnerung plus Rückstellung alle 12 Monate, bevor die Sohle durch ist. | S | Elektro
288 | PSA-Pflicht-Merkblatt — was der Betrieb zahlen muss vs. was privat ist: Streit vermeiden mit Fakten. | S | Elektro
289 | Lohnfortzahlungs-Wissen — Unfall/Krankheit in der Lehre (NBU/KTG) als Finanz-Lernkarte mit eigenem Zahlenbezug. | S | Elektro
290 | Lehrjahres-Budgets — Vorlagen „1. Lehrjahr" bis „4. Lehrjahr" mit realistisch skalierten Posten. | M | Elektro
291 | Schultag-vs-Baustellentag — Ausgabenvergleich Berufsschultag (Mensa) gegen Baustellentag (Beiz/Znüni). | S | Elektro
292 | Sackgeld-Übergang — Assistent für den Wechsel Taschengeld → Lohn: alte Gewohnheiten importieren, neue Struktur setzen. | M | Elektro
293 | Zulagen-Radar — Schmutz-, Höhen- und Pikettzulagen erfassen und aufs Jahr hochrechnen: oft unterschätztes Geld. | S | Elektro
294 | Stipendien-Checkliste — kantonale Ausbildungsbeiträge: Anspruch prüfen, Unterlagen sammeln, Fristen merken. | M | Elektro
295 | Halbtax-Amortisation — ab wie vielen Fahrten sich Halbtax/GA lohnt, gerechnet mit den echten eigenen ÖV-Buchungen. | S | Elektro
296 | Schulmaterial-Budget — Bücher, Laptop, Taschenrechner je Semester mit Restbudget-Anzeige. | S | Elektro
297 | NIN-Norm als Steuerpost — Fachliteratur/Normenkäufe automatisch als steuerrelevante Weiterbildung markieren. | S | Elektro
298 | Lohn-Zieltreppe — Wunschlohn mit 25 als Treppe QV → Monteur → Projektleiter mit realen Bandbreiten je Stufe. | M | Elektro
299 | Handy-Kostentrennung — Firmenhandy vs. Privathandy sauber trennen, private Anteile sichtbar machen. | S | Elektro
300 | Lehrvertrag-Finanzseite — Lohn je Lehrjahr, Spesenregelung und Zulagen aus dem Lehrvertrag als Nachschlagewerk in der App. | S | Elektro

## 7. Offline / PWA (301–350)

301 | Manifest-Shortcut „Ausgabe" — Long-Press aufs App-Icon öffnet direkt das Erfassungsformular. | S | PWA
302 | Share-Target für Belege — Foto aus der Kamera-App direkt „Teilen → BABAT RED" und es hängt an einer neuen Buchung. | M | PWA
303 | CSV-File-Handler — .csv-Dateien im System „Öffnen mit BABAT RED" starten den Bank-Import (File Handling API). | M | PWA
304 | Lokale Budget-Notification — 80/100 %-Warnung als System-Benachrichtigung ohne jeden Server (Notification API). | M | PWA
305 | App-Badge offene Rechnungen — Anzahl fälliger QR-Rechnungen als Zahl am App-Icon (Badging API). | S | PWA
306 | Offline-Beleg-Kamera — Foto sofort in IndexedDB sichern, Buchung später im WLAN vervollständigen. | M | PWA
307 | Persistent Storage — navigator.storage.persist() anfordern und den Schutz-Status ehrlich anzeigen: Finanzdaten dürfen nie evicted werden. | S | PWA
308 | Speicher-Wächter Belege — IndexedDB-Belegung anzeigen, Belegfotos clientseitig komprimieren (Canvas-Resize). | M | PWA
309 | Wake-Lock beim Abschluss — Bildschirm bleibt beim Monatsabschluss an, statt mitten im Abgleich zu sperren. | S | PWA
310 | Clipboard-Buchung — kopierten E-Banking-Text einfügen, Parser erkennt Betrag/Datum/Händler automatisch. | M | PWA
311 | Web-Share-Bericht — Monats-PNG/PDF nur auf expliziten Klick übers System-Share-Sheet teilen. | S | PWA
312 | Protocol-Handler — `web+babatred://buchung?betrag=12.50` erlaubt Automationen und Verknüpfungen von aussen. | M | PWA
313 | Offline-Vertrauens-Panel — zeigt schwarz auf weiss, dass jede Finance-Funktion im Flugmodus läuft: Vertrauen als Feature. | S | PWA
314 | Ordner-Backups — via File System Access einen lokalen Backup-Ordner wählen; App legt dort rollierende Snapshots ab. | M | PWA
315 | Install-Flow mit Nutzen — beforeinstallprompt abfangen und die Installation mit konkretem Finance-Nutzen erklären. | S | PWA
316 | Drei Schnell-Shortcuts — Manifest-Shortcuts für Ausgabe, Einnahme und QR-Scan. | S | PWA
317 | Offline-QR-Scan — BarcodeDetector-API wo verfügbar, ehrlicher Hinweis wo nicht — nie ein Cloud-Decoder. | M | PWA
318 | CHF-Taschenrechner — eingebauter Rechner mit 5-Rappen-Rundung, Ergebnis 1-Klick in Buchung übernehmen. | S | PWA
319 | Print-Stylesheet — Kontoauszüge und Jahresbericht sauber druckbar, komplett offline. | S | PWA
320 | Gerätewechsel per QR-Serie — Export als animierte QR-Code-Sequenz für den Umzug aufs neue Handy ohne Cloud. | L | PWA
321 | QR-Serien-Import — das Gegenstück: Kamera liest die Sequenz und stellt die Finanzdaten wieder her. | L | PWA
322 | Zwei-Geräte-Merge — Export-Datei vom Zweitgerät einlesen; Duplikat-Erkennung merged Buchungen konfliktfrei. | L | PWA
323 | Akku-Schonmodus — Charts reduzieren Animationen automatisch bei niedrigem Akku (RedPerformance-Bridge). | S | PWA
324 | Offline-Glossar — alle CH-Finanzbegriffe und Hilfetexte fest im Cache, auch im Funkloch nachschlagbar. | S | PWA
325 | Sonntags-Erinnerung — lokale „Budget-Check"-Erinnerung via Notification Triggers wo verfügbar, ehrlicher Fallback beim App-Start. | M | PWA
326 | Formular-Überleben — halb ausgefüllte Buchung übersteht Tab-Schliessen und App-Kill (sessionStorage-Entwurf). | S | PWA
327 | Ticker-Mini-Fenster — Budgetrest als Picture-in-Picture-Minifenster über anderen Apps (Document-PiP, Chromium, ehrlich gelabelt). | M | PWA
328 | App-Wechsel-Blur — bei visibilitychange werden Beträge sofort unscharf: Schutz im Task-Switcher-Screenshot. | S | PWA
329 | WebAuthn-Gate — Finance-Bereich per Fingerabdruck/Face entsperren (Platform Authenticator, rein lokal). | M | PWA
330 | Sparziel-OS-Widget — Fortschritt als PWA-Widget (Windows Widgets Board), klar als experimentell gelabelt. | M | PWA
331 | Zero-External-Audit — Finance lädt null externe Ressourcen (Fonts/CDNs); Panel beweist es mit Request-Liste. | S | PWA
332 | Fenster-Drag&Drop-Import — Bank-CSV einfach aufs Fenster ziehen, Import-Vorschau öffnet sich. | S | PWA
333 | Beleg-Verschlüsselung — Belegfotos mit AES-GCM verschlüsselt in IndexedDB (Tresor-Krypto-Muster, Key nur im Speicher). | M | PWA
334 | Auto-Lock Finance — nach X Minuten Inaktivität sperrt sich nur der Finanzbereich, Rest der App bleibt offen. | S | PWA
335 | Backup-Alter-Warnung — Alter des letzten Finanz-Exports im Backup-Widget; ab 7 Tagen gelber Punkt. | S | PWA
336 | iOS-Dateien-Export — Export über das Share-Sheet direkt „In Dateien sichern" — der realistische iPhone-Backup-Weg. | S | PWA
337 | Buchungs-Haptik — kurzes Vibrations-Feedback beim Speichern (Vibration API, Opt-in). | S | PWA
338 | Offline-Kurs-Cache — letzte bekannte EUR/USD-Kurse mit Zeitstempel cachen; Fremdwährungsbuchung geht auch offline. | M | PWA
339 | Reise-Modus — EUR-Schnellbuchung mit gecachtem Kurs und Ferien-Tag in einem Tap. | S | PWA
340 | SW-Fallback-Robustheit — Finance rendert auch bei kaputtem Service-Worker-Cache aus dem Netz-Fallback statt weiss zu bleiben. | M | PWA
341 | Update-Toast — neue Version erkannt → sanfter „Neu laden"-Hinweis statt stiller alter Cache (das ewige sw.js-Problem). | S | PWA
342 | Integritäts-Check — Start-Prüfsumme über Buchungen; bei Korruption öffnet ein Reparatur-Assistent mit letztem Snapshot. | M | PWA
343 | Import-Sandbox — CSV landet erst in einem Vorschau-Speicher; Commit in die DB erst nach Bestätigung, crash-sicher. | M | PWA
344 | Snapshot vor Import — automatischer Finanz-Snapshot vor jedem Bank-Import mit 1-Klick-Rollback (RED-Code-Backup-Muster). | M | PWA
345 | Änderungs-Journal — die letzten 100 Finanz-Mutationen als lokales Audit-Log: „Wer/was hat das geändert?" (Antwort: du, am 3.6.). | M | PWA
346 | OFX/QIF-Export — zusätzlich zu CSV die Standard-Finanzformate für den Umzug zu anderer Software. | M | PWA
347 | ZIP-Gesamtexport — Buchungen + Belege als ein ZIP mit eigenem Writer (epubZip-Muster, keine Dependency). | M | PWA
348 | Statisches Monats-HTML — Monatsübersicht als einzelne HTML-Datei exportieren: teilbar, archivierbar, serverlos. | M | PWA
349 | Tablet-Zweispalter — Erfassen links, Live-Liste rechts: Buchhaltungs-Modus für grosse Screens. | M | PWA
350 | Lazy-Finance-Chunk — Finance als eigener Vite-Chunk (ecosystem-Muster), App-Start bleibt unter 1 Sekunde. | M | PWA

## 8. Sozial / Teilen (351–400)

351 | WG-Abrechnung — gemeinsame Ausgaben erfassen, App rechnet den fairen Ausgleich („X zahlt Y 34.50") und exportiert ihn als Bild. | M | Sozial
352 | TWINT-Anfrage-Text — „Du schuldest mir 23.50 (Kino 4.7.)" als fertiger Text zum Einfügen in die TWINT-Anfrage. | S | Sozial
353 | Sparziel-Sharecard — Fortschritts-Karte als PNG teilen — Prozent und Ziel ja, Kontostände nie. | S | Sozial
354 | Eltern-Ansicht — read-only-Modus mit ausgewählten Zahlen hinter eigenem PIN, für den Budget-Talk am Küchentisch. | M | Sozial
355 | Kostgeld-Quittung — monatliche Quittung für die Abgabe an die Eltern generieren — Klarheit auf beiden Seiten. | S | Sozial
356 | Sammelgeschenk-Pool — Gruppengeschenk koordinieren: wer gibt wie viel, wer hat bezahlt, was fehlt noch. | M | Sozial
357 | Sparquoten-Duell per Datei — anonymisierter Export (nur Quoten, keine Beträge) zum Vergleich mit einem Kollegen. | M | Sozial
358 | Lehrlings-Benchmark — statisch eingebaute Referenzwerte „typische Ausgaben Lernende CH" zum ehrlichen Selbstvergleich. | M | Sozial
359 | Challenge-Einladung — Challenge-Definition als QR/Datei teilen; jeder trackt lokal, verglichen wird das Ergebnis. | M | Sozial
360 | Gruppenreise-Kasse — Ski-Weekend/Klassenfahrt: gemeinsame Ausgaben, Schlussausgleich, Abschluss-Report für alle. | M | Sozial
361 | Baustellen-Znüni-Kasse — das Team-Kässeli digital: Einzahlungen, Ausgaben, Stand für alle transparent. | M | Sozial
362 | Rechnungs-Split — Restaurant-Rechnung mit Trinkgeld und 5-Rappen-Rundung fair auf N Personen teilen. | S | Sozial
363 | IOU-Schuldschein — privater Leih-Beleg mit Betrag, Datum und Unterschriftsfeld als PDF. | S | Sozial
364 | Berufsbildner-Report — Monats-Zusammenfassung als bewusster, manueller Export für den Lehrmeister — nie automatisch. | S | Sozial
365 | Spar-Tandem — gemeinsames Ziel (Ferien zu zweit): zwei lokale Fortschritte, Abgleich per Datei oder QR. | M | Sozial
366 | Budget-Vorlagen teilen — eigene Budgetvorlage als JSON exportieren/importieren — Community ohne Server. | S | Sozial
367 | Kategorien-Set „Elektriker-Lehrling" — kuratiertes Kategorien-Paket als teilbare Datei für Mitlernende. | S | Sozial
368 | Fixkosten-Kompass — eigene Fixkostenquote gegen die statische CH-Verteilung: „Du liegst im sparsamsten Viertel." | S | Sozial
369 | Geschenk-Budget je Kontakt — Geburtstage aus dem Kontakte-Modul mit Geschenk-Budget und Ideen-Notiz verknüpfen. | M | Sozial
370 | Sammelbestellung Werkzeug — Gruppenkauf mit Kollegen: wer bestellt was, Anteile, Bezahlt-Status. | M | Sozial
371 | Commitment-Karte — Sparziel öffentlich machen: App generiert wöchentliche Update-Bilder für den Gruppenchat. | M | Sozial
372 | Paar-Finanzen light — gemeinsame und getrennte Töpfe als zwei Profile auf einem Gerät mit klarer Trennung. | L | Sozial
373 | Verleih-Register — wem habe ich Geld oder Werkzeug geliehen (Kontakte- und Inventar-Link), mit Rückgabe-Erinnerung. | M | Sozial
374 | Danke-Karte — Rückzahlung bestätigt? App generiert eine hübsche „Beglichen"-Karte für den Chat. | S | Sozial
375 | Familien-Abo-Fairness — Spotify-Family & Co.: Anteile je Mitglied, Erinnerung an die Einzüge. | S | Sozial
376 | Klassen-Kässeli — einfache Kasse für die Berufsschulklasse mit Einzahlliste und Verwalter-Ansicht. | M | Sozial
377 | Lehrzeit-Finanzalbum — zum Lehrabschluss ein Andenken-PDF: Lohnkurve, erstes Werkzeug, grösster Sparerfolg. | M | Sozial
378 | Buddy-Botschaften — App formuliert Erfolgs-Updates („50 CHF diese Woche!") zum Kopieren an den Spar-Buddy. | S | Sozial
379 | WG-Fairness-Analyse — wer kauft eigentlich immer das WC-Papier? Datenbasierte Schlichtung statt Bauchgefühl. | M | Sozial
380 | Familien-Monatstext — Haushalts-Zusammenfassung als kopierbarer Text für die Familien-Gruppe, kein Server nötig. | S | Sozial
381 | Quiz-Duell-Pakete — Finanzwissens-Fragen als Datei teilen und gegeneinander lösen (FamilienQuiz-Muster). | M | Sozial
382 | „Soll ich?"-Karte — vor einem Grosskauf eine Entscheidungs-Karte mit Fakten generieren und Freunde abstimmen lassen. | S | Sozial
383 | Wunsch-Einzahlungen — Familie kann aufs Sparziel „einzahlen": manuelle Gutschriften mit Namen und Nachricht. | S | Sozial
384 | Offline-Wichteln — Secret-Santa-Auslosung mit Budgetlimit komplett lokal, Zuteilung als einzeln teilbare Bilder. | M | Sozial
385 | Tausch-Deals-Merkliste — Nachbarschafts-Tauschgeschäfte (Rasenmähen gegen Nachhilfe) als geldwerte Einträge festhalten. | S | Sozial
386 | Fahrgemeinschafts-Abrechnung — Arbeitsweg mit Kollegen: Kilometer, Benzin-Split, Monats-Ausgleich. | M | Sozial
387 | Kafi-Fairness-Zähler — wer hat zuletzt die Runde bezahlt? Rotations-Zähler fürs Team. | S | Sozial
388 | Geschenkgeld-Register — erhaltene und gegebene Geldgeschenke (Hochzeiten, Feste) mit CH-üblichem Rückgeschenk-Niveau als Merkhilfe. | S | Sozial
389 | Vereins-Kassier light — Einnahmen/Ausgaben für den kleinen Verein mit Jahresbericht und Revisions-Export. | L | Sozial
390 | Lohngesprächs-Blatt — eigene Zahlen (Zulagen, Verantwortung, Vergleichslohn) als sachliches Argumentationsblatt aufbereiten. | M | Sozial
391 | Einkaufsliste↔Budget — geteilte Einkaufsliste (bestehendes Modul) zeigt live den Budget-Impact vor dem Laden. | M | Sozial
392 | Emoji-Wochenstatus — Wochenergebnis als einzelnes Emoji (🔥/🌤/🌧) zum Teilen — null Zahlen, voller Kontext. | S | Sozial
393 | Erbstück-Doku — Werkzeug vom Grossvater mit Geschichte und Wertschätzung im Inventar-Link festhalten. | S | Sozial
394 | Spenden-Tracker — Twint-Kollekten und Spenden sammeln, Jahresquittungs-Erinnerung für den Steuerabzug. | S | Sozial
395 | Gruppen-Sparwette — Wette definieren, Einsätze festhalten, Schiedsrichter bekommt den Ergebnis-Export. | M | Sozial
396 | Vorlagen-Feedback-Loop — importierte Budget-Vorlage bewerten, verbessern und als v2 weiterreichen — Community per Datei. | S | Sozial
397 | Werkzeugpreis-Radar — geteilte Preis-Merkliste (JSON) mit Mitlernenden: wer hat den Installationstester wo am günstigsten gesehen? | M | Sozial
398 | Bürgschafts-Merker — wer bürgt wofür (Handyvertrag U18, Mietvertrag) — Transparenz über Verpflichtungen Dritter. | S | Sozial
399 | Vier-Augen-Kasse — Änderungen an geteilten Töpfen (WG-Kasse) verlangen eine zweite PIN-Bestätigung. | M | Sozial
400 | Auszugs-Schlussabgleich — beim WG-Auszug ein kompletter, fairer Schlussbericht: wer schuldet wem was, unterschriftsreif. | M | Sozial

## 9. Barrierefreiheit / Komfort (401–450)

401 | 3-Tap-Buchung — Betrag → Kategorie-Raster → fertig; die häufigste Aktion in unter 5 Sekunden. | M | Komfort
402 | Decimal-Numpad — Betragsfeld mit inputmode=decimal und grossen Tasten, mobil zuerst gedacht. | S | Komfort
403 | Zuletzt-benutzt-Kategorien — die 6 häufigsten Kategorien stehen im Formular immer zuoberst. | S | Komfort
404 | Undo-Snackbar — jede Buchung, Löschung und Umkategorisierung ist 8 Sekunden lang rückgängig machbar. | M | Komfort
405 | Beträge-Blur-Auge — ein Tap macht alle Beträge unscharf: fürs Tram, den Pausenraum, den Blick über die Schulter. | S | Komfort
406 | Finance-PIN — eigener PIN/Biometrie nur für den Finanzbereich, getrennt vom Passwort-Tresor. | M | Komfort
407 | Grosse-Zahlen-Modus — Beträge +40 % Schriftgrösse für müde Augen nach dem Baustellentag. | S | Komfort
408 | Chart-Datentabellen — jedes Chart hat eine Screenreader-taugliche Tabellen-Alternative (aria + Umschalter). | M | Komfort
409 | Farbfehlsicht-Modus — Rot/Grün immer zusätzlich mit +/−-Zeichen und Mustern codiert. | S | Komfort
410 | Tastatur-Vollbedienung — Buchen, Navigieren, Abgleichen komplett ohne Maus mit dokumentierten Shortcuts. | M | Komfort
411 | Diktat-Buchung — „12.50 Mittagessen" sprechen (Web Speech API), Formular füllt sich, Nutzer bestätigt. | M | Komfort
412 | Bericht vorlesen — Monatsbericht per TTS anhören, z. B. unterwegs im Zug. | S | Komfort
413 | Datums-Chips — gestern/vorgestern/Samstag als 1-Tap-Chips statt Datums-Picker-Gefummel. | S | Komfort
414 | Enter-Kette — Autofokus und Enter springt durchs Formular: Erfassen im Blindflug möglich. | S | Komfort
415 | Buchung duplizieren — 1-Klick-Kopie einer früheren Buchung mit heutigem Datum. | S | Komfort
416 | Mehrfach-Auswahl — mehrere Buchungen markieren und gesammelt umkategorisieren, taggen oder löschen. | M | Komfort
417 | Wisch-Gesten — links wischen löscht (mit Undo), rechts wischen bearbeitet — mobile Standardergonomie. | M | Komfort
418 | Haptik-Feinschliff — dezente Vibration bei Speichern und Warnungen, Opt-in in den Einstellungen. | S | Komfort
419 | Langdruck-Kontextmenü — Long-Press auf eine Buchung öffnet Bearbeiten/Duplizieren/Splitten. | S | Komfort
420 | Beispieldaten-Start — Leerzustände bieten 1-Klick-Demodaten, die sich rückstandslos wieder löschen. | S | Komfort
421 | Finance-Onboarding — 3-Schritte-Tour: Konto anlegen, erste Buchung, erstes Budget — dann Ruhe. | M | Komfort
422 | ⓘ-Glossar überall — jeder CH-Begriff (Franchise, Skonto, Verlustschein, Betreibung) direkt am Ort erklärt. | M | Komfort
423 | Konsistente Brotkrumen — einheitliche Zurück-Navigation durch alle Finance-Unterseiten. | S | Komfort
424 | Fehlertolerante Beträge — „12,50", „12.5" und „1250" werden verstanden bzw. mit Rückfrage geklärt. | S | Komfort
425 | Entwurf-Autosave — das Erfassungsformular speichert jede Eingabe sofort als Entwurf. | S | Komfort
426 | Konten-Sortierung — Konten per Drag&Drop in die persönliche Reihenfolge bringen. | S | Komfort
427 | Kategorie-Personalisierung — Icon und Farbe je Kategorie frei wählbar; Wiedererkennung schlägt Ästhetik. | S | Komfort
428 | Dichte-Umschalter — kompakte oder luftige Listendarstellung je nach Vorliebe und Bildschirm. | S | Komfort
429 | Monats-Swipe — horizontales Wischen wechselt den Monat in jeder Auswertung. | S | Komfort
430 | Filter-Presets — häufige Filterkombinationen („Nur Essen Q2") benennen und speichern. | M | Komfort
431 | Warnton-Regler — jede Warnungsart einzeln auf laut/leise/stumm stellbar. | S | Komfort
432 | Dyskalkulie-Hilfe — Beträge zusätzlich als proportionale Balkenlänge: Grössenverhältnisse ohne Zahlenlesen. | M | Komfort
433 | Einfache-Sprache-Modus — alle Erklärtexte alternativ in einfacher Sprache (kurze Sätze, keine Fachwörter). | M | Komfort
434 | Linkshänder-Layout — Aktions-Buttons spiegelbar auf die linke Seite. | S | Komfort
435 | Zahlenformat-Wahl — 1'234.50 (CH-Apostroph) oder 1 234.50 — konsequent überall. | S | Komfort
436 | Betrags-Schnellsuche — globale Suche erkennt „34.50" und findet die Buchung direkt. | S | Komfort
437 | Unkategorisiert-Inbox — alle unklaren Buchungen als Abarbeitungs-Stapel mit Swipe-Zuordnung: Inbox Zero fürs Geld. | M | Komfort
438 | Montags-Karte — sanfte Wochenrückblick-Karte am Montagmorgen, nie als blockierendes Modal. | S | Komfort
439 | Fokus-Modus — nur Erfassen + Budgetrest sichtbar; alles andere eine Ebene tiefer. | S | Komfort
440 | U18-Voreinstellung — Kredit- und Trading-Module standardmässig ausgeblendet, bis man sie bewusst aktiviert. | S | Komfort
441 | Mitternachts-Nachfrage — Buchung um 00:10 fragt: „Noch zu gestern oder schon heute?" | S | Komfort
442 | Beleg-Pinch-Zoom — Belegfotos mit Pinch zoomen, um das Kleingedruckte zu lesen. | S | Komfort
443 | Eingabe-Historie — Pfeil-hoch im Formular holt die letzte Eingabe zurück (Terminal-Gefühl). | S | Komfort
444 | Smart-Defaults — bekannter Händler gewählt → Betrag und Kategorie werden aus der Historie vorgeschlagen. | M | Komfort
445 | CSV-Zuordnungs-Assistent — Spalten per Dropdown mappen mit Live-Vorschau der ersten 5 Zeilen. | M | Komfort
446 | Sanfte Warnfarben — 80 % ist Gelb und ruhig; Alarm-Rot gibt es erst bei 100 % — keine Daueralarm-Müdigkeit. | S | Komfort
447 | 200-ms-Regel — Erfolgs-Animationen bleiben unter 200 ms und blockieren nie die nächste Eingabe. | S | Komfort
448 | Dialog-Hygiene — jeder Finance-Dialog: Escape schliesst, Fokus-Falle korrekt, Fokus kehrt zurück. | M | Komfort
449 | AA-Chart-Kontraste — die Chart-Palette besteht den Kontrast-Check in Hell- und Dunkel-Theme. | S | Komfort
450 | Hover-Jahresblick — Hover/Long-Press auf eine Jahreszahl zeigt sofort die Mini-Statistik als Popover. | S | Komfort

## 10. „Verrückt aber geil" (451–500)

451 | Finanz-Tamagotchi — ein Kässeli-Wesen gedeiht mit der Sparquote und schaut bei Budgetbruch vorwurfsvoll. | M | Wild
452 | Kontostand-Wetter — der Finance-Hintergrund zeigt das persönliche Finanzwetter: Sonne, Nebel, Gewitter. | M | Wild
453 | Anruf vom Zukunfts-Ich — dein 25-jähriges Ich (KI-Persona mit deinen Zielen) kommentiert grosse Kaufentscheidungen. | M | Wild
454 | Zinseszins-Kino — der Reue-Knopf zeigt cineastisch, was der Impulskauf-Betrag in 10 Jahren mit Zins geworden wäre. | S | Wild
455 | Ausgaben-Horoskop — augenzwinkernde Wochenprognose, deterministisch aus den eigenen Mustern gerechnet und als solche gelabelt. | S | Wild
456 | Pausenraum-Tarnmodus — ein Tap und der Bildschirm zeigt eine harmlose Einkaufsliste statt Kontostände. | S | Wild
457 | Fünfliber-Regen — bei grossen Sparerfolgen regnet es animierte Fünfliber übers ganze Dashboard. | S | Wild
458 | Beleg-Schredder — erfasste Belege werden mit befriedigender Schredder-Animation „abgelegt" — Zen der Buchhaltung. | S | Wild
459 | Finanz-Escape-Room — ein monatliches Rätsel, dessen Lösungscode sich nur aus den eigenen Zahlen ergibt. | M | Wild
460 | Schulden-Endgegner — jeder Kredit ist ein Monster mit Lebensbalken = Restschuld; Raten sind Treffer. | M | Wild
461 | Kiosk-Zeitmaschine — Zeitmaschinen-Bridge: „Ohne Kiosk seit 2024 hättest du heute 1'840 CHF" — rückwirkend aus echten Daten. | M | Wild
462 | Münzwurf-Deluxe — unentschlossen? Ein 3D-Fünfliber entscheidet; die App protokolliert, ob du dich dran gehalten hast. | S | Wild
463 | Geld-DNA-Poster — Ausgaben-Persönlichkeitsprofil (Knowledge-DNA-Muster) als druckbares Poster. | M | Wild
464 | Sparziel-Terraforming — jeder gesparte Hunderter baut einen Pixel-Planeten weiter; bei 100 % ist er bewohnbar. | M | Wild
465 | Ausgaben-Beichtstuhl — vergessene Bargeld-Sünden nachbeichten; die App vergibt mit Absolutions-Sound und bucht nach. | S | Wild
466 | Fast-gekauft-Liste — Versuchungen mit Foto parken; nach 30 Tagen fragt die App: „Willst du es noch?" (meistens: nein). | M | Wild
467 | Monteurlohn-Probewohnen — einen Monat virtuell mit künftigem Monteur-Lohn leben: Parallel-Budget zeigt, was ginge. | M | Wild
468 | Finanz-Radio — TTS liest die Wochenzahlen als Radiosendung mit Jingle, Wetter (Idee 452) und Verkehrsmeldungen (Budget-Staus). | M | Wild
469 | Abo-Friedhof — gekündigte Abos bekommen Grabsteine mit Lebensdaten und eingravierter Jahresersparnis. | S | Wild
470 | Gönn-Roulette — die App schlägt einmal pro Woche vor, was du dir aus dem Gönn-Topf leisten darfst. | S | Wild
471 | Geister-Abo-Show — vergessene Abos werden mit dramatischer Enthüllungs-Animation aufgedeckt, inkl. Gesamtschaden-Zähler. | S | Wild
472 | Vermögens-Aquarium — jedes Sparziel ist ein Fisch, der mit dem Fortschritt wächst; das Aquarium ist der Vermögens-Screensaver. | M | Wild
473 | Finanz-Rohbau — Finanzen als Bauprojekt: Fundament = Notgroschen, Wände = Budget, Elektroinstallation = Cashflow, Dach = Vorsorge. | M | Wild
474 | FI-Schalter-Budget — Ausgaben fliessen als Strom durchs Leitungsschema; Budget-Überlast löst den FI aus und „trennt" die Kategorie sichtbar vom Netz. | M | Wild
475 | Kabelzug-Sparziel — der Sparfortschritt zieht ein Kabel durch ein Haus-Installationsschema; am Ziel geht das Licht an. | M | Wild
476 | Finanz-Sensei — sokratischer Mentor (Mentor-Muster), der nie Befehle gibt, nur unangenehm gute Fragen stellt. | M | Wild
477 | Erfolgs-Glücksrad — dreht nur nach erreichtem Wochenziel; Preise sind selbstdefinierte Gönnungen, kein Pay-to-Spin. | S | Wild
478 | Paralleluniversum-Konto — komplettes Fake-Dashboard „Du ohne Take-Away seit Januar" als begehbare Alternativwelt. | M | Wild
479 | Favicon-Geldpuls — das Tab-Icon färbt sich nach Tagesbudget-Rest: Grün-Gelb-Rot auf einen Blick, ohne die App zu öffnen. | S | Wild
480 | Monopoly-Monatsreport — der Monatsbericht als Brettspiel: Kategorien sind Felder, Ereigniskarten sind Anomalien. | M | Wild
481 | Kassenbon-Poesie — die KI verdichtet den Monatsauszug zu einem Gedicht; der Dezember wird ein Epos. | S | Wild
482 | Bankomat-1995 — Retro-Modus: Kontoauszug in Pixelschrift mit Piepton, wie am alten Postomat. | S | Wild
483 | Finanz-Planetarium — die eigene Vermögensgeschichte als Sternenkarte im Universum-Graph, Meilensteine als Sternbilder. | M | Wild
484 | Trophäenwand der Nicht-Käufe — Fotos widerstandener Versuchungen hängen gerahmt an einer virtuellen Wand, Preisschild inklusive. | S | Wild
485 | Warnungs-Persönlichkeit — wählbar: Drill-Sergeant („BUDGET GERISSEN!") oder Zen-Meister („Das Geld ist geflossen. Atme."). | S | Wild
486 | Realm-Bankfiliale — im RED Realm eine begehbare Bank mit Schalter (Buchungen), Tresorraum (Sparziele) und Schuldenkeller. | L | Wild
487 | Geister-Warenkorb — Dinge „kaufen" ohne zu kaufen: der Was-wäre-wenn-Warenkorb trackt das ersparte Geld als Highscore. | M | Wild
488 | Finanz-Wrapped — Jahresrückblick als Hochformat-Story mit Slides, Superlativen und deiner Zahl des Jahres — komplett lokal gerendert. | M | Wild
489 | Fünfliber-Zwilling — jeden physischen Fünfliber im Kässeli fotografieren; die App führt den digitalen Zwilling des Sparschweins. | S | Wild
490 | Wochen-Battle-Royale — die vier Wochen des Monats treten als Charaktere gegeneinander an; die sparsamste überlebt. | M | Wild
491 | Flohmarkt-Scout — ungebrauchte Dinge fotografieren, KI schätzt den Verkaufswert: „Verkaufen statt kaufen"-Liste mit Potenzial-Summe. | M | Wild
492 | 3a-Zeitraffer — ein Schieberegler dreht das 3a-Konto bis Alter 65 hoch; Zinseszins wird physisch fühlbar. | S | Wild
493 | Gold-Gewichts-Modus — Beträge optional in Gramm Gold/Silber (statische Referenztabelle): Kaufkraft mal anders begriffen. | S | Wild
494 | Lehrgeld-Museum — erste Lohnabrechnung, erstes eigenes Werkzeug, erste Rechnung als kuratierte Ausstellungsräume. | M | Wild
495 | Kauf-Echo — teure Käufe erzeugen automatisch eine Erinnerung nach 12 Monaten: „Nutzt du die Drohne eigentlich noch?" | S | Wild
496 | Party-Wingman — vor dem Ausgang Budget festlegen; die App zählt als grosse Anzeige live runter, mit Taxi-Reserve-Sperre. | M | Wild
497 | Franken-Fitness — die Sparquote trainiert einen Muskel-Avatar; nach sechs disziplinierten Monaten ist er sichtbar definiert. | M | Wild
498 | Chaos-Stresstest — „Handy kaputt + Zahnarzt im selben Monat": Simulation prüft den Notgroschen gegen echte Pechsträhnen. | M | Wild
499 | Traum-Katalog — Wunschliste mit Bildern, live sortiert nach „Monate Sparzeit bis erreichbar" aus der echten Sparquote. | M | Wild
500 | RED-Jahresmünze — pro abgeschlossenem Finanzjahr prägt die App eine einzigartige virtuelle Sammlermünze mit den Jahreskennzahlen. | M | Wild

## ⭐ TOP 20

Beste Nutzen-Aufwand-Verhältnisse, priorisiert für einen Lehrling in der Schweiz:

1. **020 Abo-Radar** — Abos automatisch erkennen ist der grösste passive Spar-Hebel, und die Daten liegen schon da.
2. **001 QR-Rechnung scannen** — jede CH-Rechnung hat den QR-Code; einmal gebaut, spart es bei jeder einzelnen Rechnung Tipparbeit.
3. **274 Führerschein-Kostenplan** — das reale Nummer-1-Sparziel eines Lehrlings, mit CH-Preisen sofort greifbar.
4. **251 Lehrlingslohn-Stufenplan** — der Lohn ändert jeden August; ohne diese Idee stimmen alle Budgets ein Jahr lang nicht.
5. **008 Franchise-Tracker** — ab 18 selber versichert; kaum jemand weiss, wo er in der Franchise steht.
6. **004 Säule-3a-Tracker** — Steuern sparen mit einer einzigen Fortschrittsanzeige, S-Aufwand.
7. **011 13.-Monatslohn-Planer** — verhindert mit einer simplen Aufteilung den klassischen Dezember-Totalverlust.
8. **024 Sparziel-Rückwärtsrechnung** — macht aus „irgendwann Auto" eine konkrete Monatsrate, S-Aufwand.
9. **057 Monatsende-Prognose** — beantwortet die wichtigste Alltagsfrage („reicht es noch?") deterministisch.
10. **059 Regel-Vorschläge** — die Kategorie-Engine lernt sichtbar mit; wenig Code, dauerhafter Komfortgewinn.
11. **255 GAV-Spesen-Erfassung** — Zulagen sind für Lehrlinge echtes Geld, das ohne Tracking regelmässig vergessen geht.
12. **266 Arbeitsstunden-Umrechnung** — „11 Stunden Baustelle für Sneaker" ändert Kaufentscheide stärker als jedes Chart, S-Aufwand.
13. **401 3-Tap-Buchung** — die Erfassungshürde entscheidet über alles; wer nicht bucht, hat keine Daten.
14. **437 Unkategorisiert-Inbox** — Inbox Zero fürs Geld hält die Datenqualität hoch, von der alle Auswertungen leben.
15. **105 Burn-down bis Zahltag** — ein Blick statt Kopfrechnen; die ehrlichste Alltags-Visualisierung.
16. **101 Einkommens-Sankey** — der stärkste Einmal-Aha-Moment: wohin fliesst der Lohn wirklich.
17. **201 No-Spend-Day-Streak** — billigste wirksame Gamification, dockt an die bestehende Streak-Logik an.
18. **304 Lokale Budget-Notification** — Warnungen erreichen den Nutzer auch bei geschlossener App, ganz ohne Server.
19. **344 Snapshot vor Import** — Sicherheitsnetz nach RED-Code-Muster macht jeden Bank-Import angstfrei.
20. **405 Beträge-Blur-Auge** — Privatsphäre im Tram/Pausenraum mit einem Tap, S-Aufwand, täglich genutzt.

## 🚀 5 Killer-Features

**#001 QR-Rechnungs-Scanner (+ #002 Fälligkeitsliste).** Jede Schweizer Rechnung trägt den Swiss-QR-Code — Betrag, Empfänger und Referenz stecken maschinenlesbar drin. Per Kamera oder Foto decodiert (lokal, BarcodeDetector), wird daraus eine geplante Zahlung mit Fällig-Ampel und Kalender-Termin. Das ist das Feature, das aus BABAT RED die erste Anlaufstelle macht, wenn Post im Briefkasten liegt: scannen, einordnen, nie mehr Mahngebühren. Kein Server, kein Banking-Login, nur ein QR-Code und die eigene Disziplin.

**#020 Abo-Radar (+ #051 Preiserhöhungs-Alarm + #469 Abo-Friedhof).** Die Buchungsdaten liegen bereits vor — der Radar erkennt wiederkehrende Zahlungen an Intervall und Betrag, rechnet alles gnadenlos in CHF pro Jahr um und schlägt Alarm, wenn Netflix leise aufschlägt. Gekündigte Abos landen mit Grabstein und eingravierter Jahresersparnis auf dem Friedhof. Für einen Lehrlingslohn sind 40 CHF vergessene Abos pro Monat ein halber Arbeitstag; kein anderes Feature spart so viel Geld mit so wenig Nutzeraufwand.

**#274 Führerschein-Kostenplan (mit den Lehrlings-Sparziel-Vorlagen #025).** Nothelfer, Theorie, VKU, Fahrstunden, Prüfung — der Führerschein ist das erste grosse Finanzprojekt fast jedes Lehrlings und kostet realistisch 3'000–4'000 CHF. Als Etappen-Sparziel mit CH-Referenzpreisen, Rückwärtsrechnung auf die Monatsrate (#024) und Fortschritts-Rakete wird aus einem diffusen Wunsch ein Plan mit Datum. Dasselbe Muster trägt danach das Auto, die eigene Wohnung, die Weiterbildung.

**Das Lehrlings-Cockpit (#251 + #255 + #266 + #270).** Lohn-Stufenplan mit Auto-Erhöhung im August, GAV-Spesen-Abgleich gegen die Lohnabrechnung, jede Ausgabe optional in Baustellen-Arbeitsstunden, jede Abzugszeile der Lohnabrechnung erklärt. Zusammen ergibt das ein Finanz-Cockpit, das es für Schweizer Lernende schlicht nirgends gibt — nicht bei Banken-Apps, nicht bei Budget-Apps. Es nimmt die Lebensrealität „Lehrlingslohn" ernst, statt sie als Mini-Version eines Erwachsenen-Budgets zu behandeln.

**#474 FI-Schalter-Budget.** Ausgaben fliessen als animierter Strom durch ein Elektroschema; jede Kategorie ist ein Stromkreis mit eigener Sicherung. Reisst ein Budget, löst der FI-Schalter sichtbar aus und trennt den Kreis vom Netz — wieder „einschalten" muss man bewusst von Hand. Das ist Gamification in der Muttersprache eines Elektriker-Lehrlings: technisch korrekt, sofort verstanden, unverwechselbar BABAT RED. Kein anderes Finanz-Tool der Welt erklärt ein Budget-Limit mit einem Fehlerstromschutzschalter.
