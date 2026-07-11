# 📋 TEAM APPS — Zähl-Log

> Chat 3 „TEAM APPS", Branch `team/apps`. Revier: Finance, Health, Projects,
> Kalender, Gewohnheiten/Ziele. Auftrag: 500er-Liste K–O (251–375) + Block 5
> (Health-Muskeln) + kuratierte eigene Verbesserungen, Ziel ≥400.
> Je Welle: `tsc -b` + `oxlint` + E2E grün, Commit `TA-W<N>: …`.

## Zähler: 99 / 400

## Vorab-Befund (Kuratierung, 2026-07-10)

- **Block 5 (Health bekommt Muskeln): EXISTIERT bereits vollständig** als
  🏋️ RED Gym (`apps/health/gym/`): 31 Übungen (Schritte/Fehler/Tipp),
  Trainings-Log lokal (`redOs`-State), 1RM-Rechner (Epley), Pausen-Timer
  60/90/120/180 s, Verlaufs-Chart. Neubau wäre ein Duplikat (REGEL 6) —
  stattdessen wird RED Gym bei Bedarf in späteren Wellen ausgebaut.

## Wellen

### TA-W1 — Finanzen: Erfassung & Analyse (7 Posten) — 2026-07-10

| # | Posten | Umsetzung |
|---|---|---|
| 251 | Monats-Pfeil ←→ in der Analyse | `FinanzAnalyse.tsx`: ←/→ blättern durch `verfuegbareMonate` |
| 252 | Kategorie-Icons im Formular-Dropdown | `kategorieIcon()` in `KategorieEngine.ts` (EINE Quelle), Dropdown in `FinanzUebersicht` |
| 255 | CHF-Formatierung konsistent (de-CH) | `toFixed(2)`-Reste in SchnellAusgabe + SparzielTracker → `formatCHF` |
| 258 | Suche in Buchungen (Text/Betrag) | Suchfeld über der Einträge-Tabelle; trifft Notiz/Kategorie/Beleg/Betrag |
| 260 | Beleg-Notiz-Feld je Buchung | Schema additiv `FinanzEintrag.beleg?`, Formular-Feld + 📎-Anzeige |
| 269 | Duplikat-Warnung manueller Buchungen | `istManuellesDuplikat()` (Tag+Betrag+Notiz) → Bestätigungs-Dialog |
| 274 | Große-Ausgabe-Wächter | Schema additiv `finanzen.grossAusgabeLimit?`, Einstellung + Confirm vor Buchung |

### TA-W2 — Finanzen: Planung & Statistik (6 Posten) — 2026-07-10

| # | Posten | Umsetzung |
|---|---|---|
| 253 | Budget-Vorlage 50/30/20 1-Klick | `budgetVorlage503020()` (Ø-Einnahmen 3 Monate) + Karte in RedBudget, 1-Klick setzt Gesamtbudget 80 % |
| 254 | Wiederkehrend „übersprungen diesen Monat" | `ueberspringeWiederkehrend()` stempelt Ym ohne Buchung, ⏭-Knopf |
| 256 | Sparziel Emoji + Zieldatum-Prognose | Schema additiv `SparZiel.emoji?`, `prognoseLabel()` „fertig ≈ Mai 27" |
| 261 | Heatmap-Klick zeigt Tages-Buchungen | FinanzStatistik: Zelle klickbar → Tagesliste mit Ausgaben |
| 263 | Netto-Verlauf 12 Monate (Toggle) | VermoegenPanel: 6/12-Monats-Umschalter |
| 266 | Budget-Ampel im Nav-Badge | `ueberzogeneBudgets()` + `badge` am Budget-Nav-Eintrag (additiv) |

### TA-W3 — Finanzen: Konten & Export (5 Posten) — 2026-07-10

| # | Posten | Umsetzung |
|---|---|---|
| 257 | Konto-Umbuchung als eigener Typ | `umbuchen()` schreibt Buchungs-Paar `quelle:"umbuchung"`; computeTotals/kategorienAnalyse/Heatmap/Jahresvergleich blenden Umbuchungen aus (weder Einnahme noch Ausgabe); UI in KontenManager |
| 265 | Steuer-Export (Jahres-CSV nach Kategorien) | `steuerExport()` in FinanzExport: Jahr wählbar, Typ/Kategorie/Summe/Anzahl |
| 267 | Einnahmen-vs-Ausgaben-Balken (Jahresansicht) | `jahresEinAus()` + Umschalter im Jahresvergleich |
| 268 | Bargeld-Zählhilfe | Neue Komponente `BargeldZaehler.tsx` (CHF-Noten/Münzen), Abgleich mit Bar-Konto-Saldo |
| 270 | Familien-Split „geteilt /2" | Schema additiv `FinanzEintrag.geteilt?`; Checkbox + ½-Anteil-Anzeige. Annahme: reine Anzeige, Aggregation bleibt voller Betrag |

### TA-W4 — Finanzen: Kredite, Abos, Ritual & KI-Transparenz (6 Posten) — 2026-07-10

| # | Posten | Umsetzung |
|---|---|---|
| 259 | Monats-Abschluss-Ritual → Notiz | Button in FinanzAnalyse schreibt Monats-Zusammenfassung als Brain-Notiz (#finanzen #monatsabschluss) |
| 262 | Abo-Radar Kündigungsfristen | Schema additiv `FinWiederkehrend.kuendigungBis?`; ✂️-Editor, 30-Tage-Warnung `kuendigungenBald()`, 1-Klick-Erinnerung (addErinnerung) |
| 264 | Kredit-Sondertilgung | Schema additiv `Kredit.sondertilgungen?`; Plan rechnet Sondertilgung ein (endet früher), `gesamtzinsen` jetzt planbasiert |
| 271 | MINT-Kontext-Chips | Chip-Reihe „📤 Das geht raus" aus baueFinanzKontext-Zeilen + 🔒-nie-Chip |
| 272 | Investitionen nachführen | Neuer `InvestitionenService` + `InvestitionenPanel` (Einstand vs. aktuell, Kurs manuell — bewusst ohne Live-Kurse) |
| 275 | Was-wäre-wenn-Slider | SparzielTracker: ±50-CHF-Slider → Zieldaten live (nur Rechnung) |

Bereich K damit komplett: #273 (CSV-Regeln teilen) bleibt 🔮 Future (Entscheid).

### TA-W5 — Health-Kern: Blutdruck, Medikamente, Symptome, Vorsorge (5 Posten) — 2026-07-10

| # | Posten | Umsetzung |
|---|---|---|
| 278 | Blutdruck-Verlauf + WHO-Ampel | `blutdruckKategorie()` (WHO/ESC-Stufen, EINE Quelle) + `BlutdruckVerlauf.tsx` (Recharts, 140/90-Referenz) |
| 280 | Medikamente Vorrat + „reicht bis" | Schema `Medikament` typisiert (war unbenutztes unknown[]), `MedikamenteService` + Karte (✓ genommen / 📦 Vorrat / ⚠️ ≤7 Tage) |
| 281 | Symptom-Tagebuch | Schema additiv `symptome?`, `SymptomService` (Chips, 28-Tage-Muster) + Karte |
| 286 | Impf-/Arzttermine-Liste | Schema additiv `arztTermine?`, `ArztTermineService` + Karte (überfällig-Warnung) |
| 295 | Hydration-Erinnerung opt-in | Button in der Wasser-Karte → bestehendes Erinnerungen-Modul (täglich 10:00) |

Hinweis: #291 (Intima-Zugriffs-Log) wird NICHT umgesetzt — Intima ist für dieses Team tabu.

### TA-W6 — Health-Verbindungen (5 Posten) — 2026-07-10

| # | Posten | Umsetzung |
|---|---|---|
| 285 | Wohl-Check-in-Ritual | Neue HealthOs-Karte „🌿 Wohl-Check-in" (erledigt/offen via eintragHeute, Link → Wohl) |
| 289 | Health-Kapitel im Wochenfilm | Additiver FilmSlide „❤️ HEALTH" (Wasser/Ø-Schlaf/Schritte der Woche) |
| 290 | Schlaf×LifeScore-Korrelation | `SchlafScoreKorrelation.tsx` (Recharts-Scatter, Join über Datum, ab 5 Punkten) |
| 292 | Gesundheitsziel → Ziele-Modul | „→ Als Ziel anlegen"-Button am Zielgewicht (addZiel, kat Gesundheit) |
| 300 | Kur/Reha-Modus | Schema additiv `gesundheit.reha?`; Ziele ×0.75 (View + HealthOs), Recovery-Hinweis, Toggle im Hero |

### TA-W7 — Health-Rest (6 Posten) — 2026-07-10

| # | Posten | Umsetzung |
|---|---|---|
| 284 | Dehnpausen-Timer Baustelle | `DehnpausenTimer.tsx`: 2-h-Countdown (App offen) → 3 Dehnübungen; ehrlich: kein Hintergrund-Wecker im Browser |
| 287 | ICE-Notfallkarte Vollbild | Schema additiv `notfallInfo?`; `IceKarte.tsx` (Blutgruppe/Allergien/Hinweise + Kontakte, kontraststark). **Annahme: Vollbild-Karte statt QR** — QR bräuchte Fremdpaket/Eigenbau, Karte erfüllt den Zweck offline |
| 288 | Survival-Checklisten abhakbar | `SurvivalChecklisten.tsx` (Notgepäck/Hausapotheke/Auto-Winter, Haken in localStorage) |
| 293 | Ernährungs-Notiz an Mealplan-Tag | Schema additiv `redOs.mealplanNotizen?`, Service-Fns + Feld je Tag (kcal grob) |
| 296 | Anatomy ↔ Gesundheit | RedHuman: Gehirn ← letzter Schlaf, Nieren ← Wasser heute (Muster Herz/Blutdruck existierte) |
| 299 | Health-Daten im Datenpaket nur mit Haken | GEPRÜFT: `mitGesundheit`-Option in DatenpaketExport.ts vorhanden ✅ |

Bereich L damit abgearbeitet: #282/#283/#276/#277/#279/#294/#297 existierten, #291 tabu (Intima), #298 bleibt 🔮 abgelehnt (Web-BT).

### TA-W8 — Gewohnheiten & Ziele I (5 Posten) — 2026-07-10

| # | Posten | Umsetzung |
|---|---|---|
| 353 | Gewohnheits-Stapeln „nach X folgt Y" | Schema additiv `Gewohnheit.nachId?`; `setzeNach`/`naechsteInKette`, 🔗-Editor + Ketten-Hinweis („Als Nächstes dran") |
| 354 | Skip-Grund (krank/Reise), Streak-fair | Schema additiv `Gewohnheit.skips?`; `skipHeute` — Skip-Tage wirken wie inaktive Tage in calcStreak/bestStreak (EINE Semantik, HealthOs erbt) |
| 367 | Wochenfilm: Gewohnheiten-Kapitel | `gewohnheitenDetail()`: beste laufende Serie + gerissene Serien (best ≥3) im GEWOHNHEITEN-Slide |
| 371 | Habit-Insights (Erfolgsquote je Tag) | `wochentagQuoten()` (8 Wochen, ≥3 Fälle); Karte zeigt Stark/Schwach-Tag. Annahme: keine „beste Uhrzeit" — checks sind Tages-Daten, ehrlich nur Tag-Quote |
| 375 | Ziele archivieren mit Learnings | Schema additiv `Ziel.archiviert?/learnings?`; 📦-Button an erreichten Zielen, Archiv-Sektion mit ↩ Zurückholen |

### TA-W9 — Kalender I (6 Posten + 2 kuratiert) — 2026-07-10

| # | Posten | Umsetzung |
|---|---|---|
| 303 | Monats-Heatmap Termine-Dichte | MonthView: subtile Dichte-Schattierung je Tageszelle (relativ zum Monats-Maximum) |
| 312 | Reise-Verknüpfung blockt Kalender | Neue `ReisenBridgeService` (redOs.reisen, Präfix `reise_`, mehrtägig via endDate), in „verbundene Termine" |
| 314 | Erinnerung X min vorher | Schema additiv `KalenderEvent.erinnerungMin?`; Select im Formular, beim ANLEGEN wird eine Erinnerung erzeugt. Annahme: spätere Termin-Änderungen passen die Erinnerung nicht an |
| 317 | Kategorie-Farben konsistent | `catColor()`/`catName()` zentral in KalenderService — 4 lokale Duplikate in Month/Week/Day/Agenda entfernt (REGEL 6) |
| 322 | Wochenstart Mo/So einstellbar | `kalenderWochenstart()` (localStorage), monthMatrix/weekDays/Labels folgen, Toggle in Monat/Woche |
| 323 | Termin → Notiz verknüpfen | Schema additiv `KalenderEvent.notizId?`; „📝 Notiz erstellen & verknüpfen" im Formular (neueNotiz #termin, Inbox) |
| 315 | Tagesansicht Stundenraster | ✅ existierte (DayView, 24 Slots) — Status kuratiert |
| 318 | Serientermine | ✅ existierte (recur/recurUntil/expandEvents) — Status kuratiert |

### TA-W10 — Kalender II (4 Posten) — 2026-07-10

| # | Posten | Umsetzung |
|---|---|---|
| 306 | Zeitblöcke: Fokus-Slots planen | „🎯 Fokus-Block einplanen"-Button an der längsten freien Lücke (DayView) → Termin ≤1 h, Hinweis aufs Fokus-Modul |
| 307 | Drag zum Verschieben | EventChip draggable + Drop auf Monats-Tageszellen; `verschiebeEventDatum` (endDate wandert mit). Nur einfache eigene Termine (keine Serien/verbundenen); mobil bleibt das Formular |
| 309 | Wochen-Rückblick geplant vs. wahrgenommen | Schema additiv `KalenderEvent.erledigt?`; ✓-Haken in Agenda „Vergangen", `wochenRueckblick()` im InsightsPanel |
| 321 | Zeitzonen-Audit | NEU `parseIso()` in utils/date (lokale Mitternacht, Gegenstück zu iso()); Kalender-Modul komplett umgestellt (GridService, expandEvents, RecurrencePreview, Ics, anchor) — `new Date("YYYY-MM-DD")` parst UTC und verrutscht westlich von UTC |

Bereich M damit abgearbeitet (#301/#302/#304/#305/#308/#310/#311/#313/#315/#316/#318/#319/#320/#325 existierten, #324 bleibt 🔮 CalDAV-Sidecar/V3).

### TA-W11 — Alltag I: Inventar, Einkauf, Rezepte (5 Posten) — 2026-07-10

| # | Posten | Umsetzung |
|---|---|---|
| 326 | Inventar Foto-URL + Garantie-Filter | Schema additiv `fotoUrl?`; Formularfeld + 🖼-Link, „🛡 mit Garantie"-Filter-Chip |
| 328 | Umzugs-Modus Kisten-Nummern | Schema additiv `kiste?`; Feld + 📦-Anzeige, Suche findet Kisten |
| 330 | Gekauft-Verlauf → Schnell-Chips | Zähler je Artikel in localStorage (Kappe 30), Top-6-Chips „Oft gekauft" mit 1-Tipp-Add |
| 331 | Rezept-Portionen-Rechner | `skaliereZutaten()` (führende Zahlen ×n, reine Anzeige) + ±-Stepper im Detail |
| 332 | Rezept → nächster freier Tag | `naechsterFreierTag()` (14-Tage-Horizont) + „🍽 Planen"-Button an der Rezept-Karte |

### TA-W12 — Alltag II: Auto, Kontakte, Dokumente (4 Posten + 1 kuratiert) — 2026-07-10

| # | Posten | Umsetzung |
|---|---|---|
| 333 | Tankstellen-Preis fürs Fahrtenbuch | CHF/l REIN abgeleitet (kosten/liter): live im Formular + je Tank-Eintrag im Verlauf — kein neues Feld nötig |
| 334 | Auto Service-Historie als Zeitachse | `AutoServiceZeitachse.tsx`: chronologische Punkte-Achse, km-Differenz seit letztem Service, Kosten-Summe |
| 338 | Kontakte „zuletzt gemeldet" | Schema additiv `Kontakt.zuletztGemeldet?`; 👋-Button, „vor X Tagen", >60-Tage-Hinweis + 1-Klick-Erinnerung |
| 340 | Dokumente-Ablaufdaten (ID/Pass) | Schema additiv `DokumentMeta.ablaufDatum?`; ⏳-Editor je Dokument, 90-Tage-Warnbanner `ablaufWarnungen()` |
| — | Kuratiert: Auto-Tracker €→CHF | Anzeige war fälschlich in € — jetzt formatCHF/de-CH (Nutzer lebt in CH) |

### TA-W13 — Alltag III: Baustelle, Business, Creator, Fokus (6 Posten + 1 kuratiert) — 2026-07-10

| # | Posten | Umsetzung |
|---|---|---|
| 341 | Stunden-Schnellerfassung Widget | Neues Dashboard-Widget „⏱ Baustelle heute" (`DashboardAlltagWidgets.tsx`): heutige Stunden + Ein-/Ausstempeln bucht echten Arbeits-Eintrag |
| 342 | Baustelle Foto-Notiz + Bautagebuch | Schema additiv `BaustelleEintrag.fotoUrl?`; Foto-Link-Feld + 📷 im Verlauf; „📓 Bautagebuch-Notiz" schreibt Vorlage ins Brain (#bautagebuch) |
| 343 | Material-Liste je Baustelle | Schema additiv `baustellenMaterial?` (MaterialPosten); `BaustelleMaterial.tsx` (je Baustelle, abhakbar) |
| 346 | Business Follow-up-Badge | Schema additiv `Kunde.followUpAm?`; 📆-Editor, Fällig-Banner + Nav-Badge (faelligeFollowUps) |
| 347 | Content-Plan Plattform-Chips | Filter-Chips (Alle/YT/IG/…) über dem Creator-Board |
| 348 | Fokus Pomodoro-Zähler Widget | 🍅 25-min-Panel in RED Fokus (localStorage-Tageszähler) + Dashboard-Widget „Pomodoro heute" |
| — | Kuratiert: Baustelle €→CHF | Spesen-Anzeigen auf formatCHF umgestellt |

Neue Widgets NUR additiv in STANDARD registriert (an:false — Nutzer schaltet zu; Selbstheilung ergänzt sie in bestehenden Configs).

### TA-W14 — Alltag IV: Board, Reisen, Standard-Woche, Sammelkarte (4 Posten) — 2026-07-10

| # | Posten | Umsetzung |
|---|---|---|
| 336 | Reisen: Countdown + Ziel-Wetter | Countdown existierte (tageBis); NEU `ReiseWetter.tsx`: open-meteo Geocoding+Forecast fürs Reiseziel, NUR bei 📡-Live-Schalter (Muster WetterWidget), ehrliche Fallbacks |
| 337 | Projekte-Board (Kanban) | NEUES Modul `projects/board` (RedBoard + BoardService, redOs.projektBoard additiv, Spalten Idee/Laufend/Wartet/Fertig); volle 6-Punkt-Verdrahtung (TabId, Router, moduleRegistry+Vorhaben-Gruppe, Nav, E2E-Route) |
| 344 | Standard-Woche kopieren | Annahme: gemeint ist der MEALPLAN (Lern-Wochenplan ist rein abgeleitet). `speichereStandardWoche`/`wendeStandardWocheAn` (füllt nur leere Tage), redOs.mealplanStandard additiv |
| 350 | Alltag-Home „Was steht an" | Sammelkarte im AlltagSpaceDashboard: Einkäufe, fällige Erinnerungen, Baustellen-Material, nächste Reise, Melde-Kontakte — je 1 Klick zum Modul |

#349 (Barcode-Scan) bleibt 🔮 Entscheid: BarcodeDetector ist Chromium-only — braucht Nutzer-Freigabe.
Bereich N damit abgearbeitet. E2E-Suite läuft jetzt mit 33 Tabs (Route projects/board ergänzt).

### TA-W15 — Ziele & Gewohnheiten II (4 Posten) — 2026-07-10

| # | Posten | Umsetzung |
|---|---|---|
| 355 | Ziel-Update-Erinnerung monatlich | „⏰ Monats-Check erinnern": Einmal-Erinnerung in 30 Tagen. Annahme: Erinnerungen-Modul kennt kein „monatlich" — 30-Tage-Einmal statt Schema-Umbau |
| 356 | Ziel-Meilensteine Konfetti + Wochenfilm | Schema additiv `Milestone.doneAm?` (iso, lokale Tagesgrenze); 🎉-Toast beim Abhaken; konditionaler Wochenfilm-Slide „🎯 ZIELE" |
| 366 | Streak-Gefahr-Hinweis abends | „⏰ Abend-Wecker (20:00)" opt-in → tägliche Erinnerung übers bestehende Modul |
| 369 | Ziel → Path/GPS sichtbar | `baueRoute`-Top-3 (home/lifegps, rein lesend) markiert Ziele mit „🧭 Life-GPS-Etappe". Annahme: RED Path liegt im Learning-Space (tabu) — Life GPS ist die Route-Ableitung im Revier |

### TA-W16 — Gamification (5 Posten) — 2026-07-10

| # | Posten | Umsetzung |
|---|---|---|
| 358 | XP-Aufschlüsselung | `xpAufschluesselung()` (Claims je Quelle) + „Woher kamen die Punkte"-Panel. Ehrlich: Anzahl statt XP — Einzelwerte nicht historisiert |
| 359 | Season-System (Quartal) | `quartalsBericht()` (XP/aktive Tage/Top-Quelle/endet am) + 📄 Bericht-als-Notiz |
| 361 | Missionen 3 aus 6 | ⭐-Tagesfokus (localStorage je Tag, max 3, gewählte zuerst) — Einsammeln bleibt für alle möglich (kein Nerf) |
| 365 | Belohnungs-Regal | Schema additiv `gamification.ausgegebenXp?/belohnungen?`; einlösen kostet Guthaben, Level bleibt auf Gesamt-XP |
| 368 | Jahres-Poster | `JahresPoster.tsx` (Canvas, 365 Punkte aus Gewohnheiten/Missionen/Notizen/Finanzen/Gesundheit → PNG-Download) in RED Erfolge |

#364 (Challenge-Team-Modus) übersprungen: Challenges liegen unter learning/ — Learning ist für dieses Team tabu.
Neue Datei `MissionenExtras.tsx` hält RedMissionen unter der 500-Zeilen-Grenze.

### TA-W17 — Kuratierter Qualitäts-Sweep im Revier (8 Verbesserungen) — 2026-07-10

| # | Verbesserung | Detail |
|---|---|---|
| 1 | 🐛 Mealplan-UTC-Bug | MealplanService definierte ein EIGENES UTC-`iso` (toISOString) — zwischen 00:00–02:00 CH-Zeit landeten Gerichte/Notizen am Vortag. Jetzt utils/date.iso (EINE Quelle) |
| 2 | 🐛 Inventar-UTC | Garantie-Wächter-Stichtag auf lokale Tagesgrenze umgestellt |
| 3 | 🐛 AutoFahrten-UTC | Fahrt-Datum auf iso() umgestellt |
| 4 | 🐛 Trading-Journal-UTC (2×) | Einstieg-/Ausstieg-Datum auf iso() umgestellt |
| 5 | 🐛 Gewohnheiten-Zähler | Kopf zeigte „done/ALLE" statt „done/heute aktive" — Zahl und Prozent widersprachen sich bei Mo–Fr-Routinen |
| 6 | ♻️ catName-Duplikat | KalenderView-lokales catName delegiert an die zentrale Quelle (REGEL 6) |
| 7 | ⚡ Finanz-Tabelle paginiert | Einträge rendern in 50er-Blöcken + „Mehr anzeigen" — vorher alle Buchungen auf einmal (mobil spürbar) |
| 8 | 🐛 weekday()-UTC (utils/date) | bereits in W10 mit parseIso behoben — hier verifiziert |

### TA-W18 — Kuratiert: Konsistenz & Komfort (6 Verbesserungen) — 2026-07-10

| # | Verbesserung | Detail |
|---|---|---|
| 1 | 🐛 Wasser-Ziel-Inkonsistenz | GesundheitView/LifeScore rechneten mit 2000 ml, HealthOs mit 3000 ml — jetzt EINE Quelle `WASSER_ZIEL_ML` (2000) in GesundheitService; Reha-Faktor überall identisch |
| 2 | 🛡 Lösch-Bestätigung Auto-Verlauf | ✕ löschte Tank-/Service-Einträge ohne Rückfrage |
| 3 | 🛡 Lösch-Bestätigung Baustelle-Verlauf | ✕ löschte Arbeitstage (Stunden!) ohne Rückfrage |
| 4 | ⚡ Enter-Submit Finanz-Formular | Betrag/Notiz-Feld buchen jetzt per Enter (mobil: „Enter" der Tastatur) |
| 5 | ⚡ Schnell-Ausgabe im Finance-Modul | 3-Tap-Erfassung war nur auf dem Dashboard — jetzt auch oben im Buchungen-Bereich |
| 6 | 📊 HealthOs-Score ehrlicher | Folge von #1: Wasser-Score misst am selben Ziel wie die Erfassungs-Ansicht |

### TA-W19 — Kuratiert: Gym Progressive Overload (1 Verbesserung) — 2026-07-10

| # | Verbesserung | Detail |
|---|---|---|
| 1 | 📈 Gym-Progressions-Vorschlag | `progressionsVorschlag()` aus dem letzten Log je Übung (ab 10 Wdh +2.5 kg/zurück auf 8, sonst +1 Wdh) + „übernehmen"-Chip im Log-Formular. Richtwert, ehrlich gelabelt |
