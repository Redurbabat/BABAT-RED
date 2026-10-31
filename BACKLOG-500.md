# BACKLOG-500 — Dauerlauf-Warteschlange

> Aktuelle Prioritäten ausschliesslich in [ROADMAP](docs/roadmap/ROADMAP.md).
> Die folgenden älteren Einträge bleiben als Verlauf erhalten; Branch- und
> Reihenfolgeangaben gelten nur für den damaligen Auftrag.

> Quelle der Aufgaben: docs/fitness/TASKS-FITNESS.md (Phasen 9–10 + offene Punkte),
> docs/fitness/IMPLEMENTATION-PLAN.md, Nutzer-Auftrag „Sub-Apps verbessern" (2026-07-25).
> Regeln: Wellen von oben abarbeiten, ein Commit je Welle, nur Branch `team-codec-ultra`,
> KEIN Merge nach `main` ohne Nutzer-Ansage. Neue Ideen ans Ende, nicht sofort bauen.

## Welle 1 — Extern-Suite Feinschliff (Sub-Apps verbessern)
Bereich: components/standard + apps/tools | Status: FERTIG (Welle 1)
- [x] 1.1 ExternFrame: Vollbild-Knopf (requestFullscreen auf den Frame-Container, Fallback ausblenden)
- [x] 1.2 ExternFrame: Offline-Hinweis (navigator.onLine + online/offline-Events) statt stillem Leerlauf
- [x] 1.3 Werkzeugkasten-Katalog: Code Studio als Kachel aufnehmen (data/werkzeuge.ts)
- [x] 1.4 Dauerhafter E2E-Test `tools/e2e/test-extern.mjs` (7 Sub-Apps, aus dem Scratchpad ins Repo)
- [x] 1.5 Verifikation (tsc/oxlint/vitest/build/E2E/Playwright) + SW-Bump

## Welle 2 — Fitness Phase 9a: Dashboard-Widget
Bereich: apps/home (NexusDashboard) | Status: FERTIG
- [x] 2.1 `FitnessWidget` in DashboardWidgets50: Makros heute (Ist/Ziel) + nächster Prep-Tag, self-hiding
- [x] 2.2 In die „Dein Tag im Blick"-Sektion einhängen, Klick → fitness
- [x] 2.3 Verifikation + SW-Bump

## Welle 3 — Fitness Phase 9b: RED-Memory-Suche
Bereich: brain/memory | Status: FERTIG
- [x] 3.1 MemTyp "fitness" + MEM_LABEL; Rezepte (redOs.fitness.recipes) durchsuchbar, zielTab fitness
- [x] 3.2 Wächter-Test (Privat-Ausschluss unberührt) + Verifikation

## Welle 4 — Fitness Phase 9c: Befehlspalette
Bereich: app/RedOsCommandPalette | Status: FERTIG
- [x] 4.1 Schnellaktionen: 🍽 Heute-Ansicht, 🧑‍🍳 Meal Prep, 📈 Fortschritt (writeRoute + fitnessViewPfad, lazy)
- [x] 4.2 Verifikation (Palette findet + navigiert)

## Welle 5 — Fitness Phase 9d: Erinnerungen
Bereich: fitness/views Settings | Status: FERTIG
- [x] 5.1 Ein-Klick-Reminder: Prep (So+Mi), Wiegen (täglich) über addErinnerung — klick-getrieben
- [x] 5.2 Verifikation

## Welle 6 — Fitness Phase 9e: Finanz-Brücke (optional, klick-getrieben)
Bereich: fitness/Einkauf | Status: FERTIG
- [x] 6.1 „Einkauf als Ausgabe buchen" (Betrag-Eingabe → addEintrag typ:"aus", kat Fitness), nie automatisch
- [x] 6.2 Verifikation

## Welle 7 — Fitness Phase 10: Offline/Performance/Polish
Bereich: fitness | Status: FERTIG (Phase 10 ✅)
- [x] 7.1 (Audit statt Zerlegung: Kriterien waren wellenweise schon erfüllt — 13/13-Beleg) IMPLEMENTATION-PLAN Phase 10 lesen und in Einzelwellen zerlegen (ans Backlog-Ende)

## Welle 8 — Vorrat-Ausbau (offene Phase-5-Punkte)
Bereich: fitness/Vorrat | Status: FERTIG
- [x] 8.1 Verpackungsrundung: PantryItem.packungsGroesse (additiv) + Formularfeld + „→ N Pack à X“ im Einkauf (nutzt bestehendes packungen())
- [x] 8.2 pantryReservations: reserviere/gibFrei/verfuegbarInEinheit; 🔒-Aktion im Vorrat; Einkauf rechnet mit dem UNreservierten Vorrat

## Welle 9 — Fortschritt-Ausbau (offene Phase-7-Punkte)
Bereich: fitness/Fortschritt | Status: FERTIG — BACKLOG-500 v1 KOMPLETT
- [x] 9.1 dailyCheckins: setzeCheckin/checkinFuer/checkinTrend + Check-in-Karte im Fortschritt (Emoji 1–5, Upsert/Tag, 7-Tage-Trend)
- [x] 9.2 progressPhotos: FitnessFotoService (IDB redFitnessFotos, 10-MB-Guard) + Foto-Karte im Fortschritt (Upload/Thumbnails/Löschen/Speicher-Warnung)

## Welle G1+G2 — Gym-Bereich verbessern (Nutzer-Auftrag 2026-07-25)
Bereich: apps/health/gym | Status: FERTIG
- [x] G1 Bestwert-Fix (Körpergewicht = max Wdh) + GymService.test.ts (5 Tests); driftfreie Timer mit Erfolgston/Vibration + Stopp; Queue-Reset; „Training läuft“-Banner
- [x] G2 Verlaufs-Filter + Mehr-laden + Chart im Log-Tab; Log-Vorbefüllung aus dem Übungs-Detail; Sätze-Kennzahl im Dashboard; Kosmetik

## Welle 11+12 — Kern-Kalender-Befunde (aus dem Ideen-Puffer, 2026-07-26)
Bereich: apps/projects/kalender | Status: FERTIG
- [x] 11 expandEvents parst "YYYY-MM-DD" lokal statt UTC (lokalesDatum-Helper; wiederkehrende
      Termine rutschen westlich von UTC nicht mehr 1 Tag) + expandEvents.tz.test.ts (4 Tests
      unter TZ America/New_York) — commit 730d2f1a3
- [x] 12 Kategorie-Filter: neues Modul kategorieFilter.ts persistiert {aktiv, bekannt};
      frisch angelegte Kategorien (Fitness-Brücken!) werden automatisch sichtbar; Alt-Format
      wird via legacy-Flag schonend migriert (Teilfilter bleibt). 5 Tests + Playwright-Beleg
      — commit 03ed9c52f

## Welle L1–L3 — Lern-Bereich-Ausbau (Nutzer-Auftrag 2026-07-26)
Bereich: apps/learning | Status: FERTIG
- [x] L1 📸 Foto-Vokabeln: neues Modul (Tab fotovokabeln, Sprachen-Gruppe) — 183 Wörter/11
      Kategorien mit ECHTEN Fotos (public/lernbilder/, Wikipedia/Commons, Lizenz je Bild),
      Kurmancî/EN/FR, Galerie + Quiz Bild→Wort + Wort→Bild, Fortschritt in
      db.redOs.fotoVokabeln — commit 595727a37
- [x] L2 Karten-Bibliothek +3 Pakete/74 Karten (Kurmancî Alltag · Schweizerdeutsch ·
      Werkzeug & Baustellen-Praxis) → 59 Pakete/1'892 Karten — commit aae348883
- [x] L3 Bug-Audit (8 Finder-Hypothesen, je 1 adversarialer Verifizierer, 7 bestätigt+gefixt):
      4× UTC-iso-Drift (LexisStatistik/LexisTrend/Exam/Ziele), dispensierte Noten
      (noteSechsFortschritt/Gamification), Quiz-Streak-UTC-Parse, importiereTopBasis-Top-N,
      NotenAnalyseKarte-Deps-Härtung — commit 60c1fce23

## Lösch-Kandidaten (NUR auf Nutzer-Ansage — Regel 4, alles funktioniert)
- Doppelter Buch-Reader: lexis/components/LexisReader (kann EPUB) vs. Modul reader/RedReader
  (bewusst ohne EPUB) — zwei parallele Speicher
- Doppelte Statistik: lexis-Untertab „statistik" vs. Modul lexisstats
- Doppelte Konjugation: lexis/VerbKonjugator vs. Modul konjugation
- Zwei Starter-Formate in lexis/data (lexikonKurmanci vs. vokabular.ts — nur ersteres sauber gemappt)

## LEXIS-AUFTRAG (Nutzer 2026-07-27, docs/lexis/LEXIS-AUFTRAG.md) — laufende Warteschlange
Regel ab jetzt: KEINE neuen isolierten Sprachmodule — alles wird Funktion in Lexis.
- [x] LX-P0.1 Fünf Hauptbereiche + Heute-Start + Links + Session-Resume + Wortschatz-Check — commit bc92421f7
- [x] LX-P0.2 Foto-Validator (fand schwarzes tisch.jpg → ersetzt) + Inventar + Doku + diese Warteschlange
- [x] LX-P1 Lernkern-Fundament: LernItem je Fertigkeit/Richtung + Legacy-Saat ·
      ReviewScheduler (SM-2 führt) · Versuchs-Log (Kappe 500) · Zeit-Session-Planer +
      Rückstandsmodus · Karten/Foto/Diktat angebunden · Fisher-Yates + Kategorie-
      Distraktoren — Rest (LanguageProfile→P2, alle 10 Übungsformen→PR4)
- [ ] LX-P2 Kurs: Manifest (Kurs→Einheit→Lektion→Schritt) · Kurmancî-Grundkurs 15 Einheiten ·
      Einheitstests · Onboarding 7 Schritte + Einstufung · Kursfortschritt auf Heute
- [ ] LX-P3 Fertigkeiten: Hörtraining-Ausbau · Shadowing · Schreibstufen 1-4 ·
      Grammatik im Kurs · Reader graded texts · Fortschritt = Können statt XP
- [ ] LX-P4 Inhaltsqualität: Lexeme/Sense-Modell · ContentReviewStatus · Build-Checks ·
      Review-Workflow · Bild↔Bedeutung
- [ ] LX-P5 (erst danach): weitere Sprachen, KI-Dialog, Server-Aussprache (Opt-in), Soziales

## Ideen-Puffer (nicht sofort bauen)
- Foto-Vokabeln: Wortschatz-Ausbau (weitere 100+ Wörter), Fotos in Lexis-Wortkarten einblenden
  (bildId additiv), SRS-Anbindung (gelernte Foto-Wörter als Lexis-Wörter übernehmen)
- Gym G10.4: Trainingsplan-Export für Garmin — geprüft 2026-07-26: kein bestehender
  Exportweg in tools/, Garmin importiert Workouts nur als binäres .FIT (eigener
  Encoder nötig) → nicht "ohne Aufwand", bewusst hierher statt in die Gym-Wellen.
  Die Rotation nennt die Garmin-Übungsnamen (EN/DE) bereits in den Plan-Daten.
- Papers/Litmap ↔ RED Brain: Paper als Notiz übernehmen
- Gym: Session-Persistenz über Reload; Zirkel in die DB statt localStorage (Sätze/Wdh-Vorgaben je Plan kamen via PR #491)

- (Notiz Welle 2) Prep-Tag-Zeile im Widget bewusst weggelassen: MealPrepService zöge den grossen Ernährungsplan-Datenblock in den Dashboard-Chunk. Bei Bedarf via lazy import nachrüsten.
