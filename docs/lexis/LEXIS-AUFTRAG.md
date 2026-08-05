# LEXIS-AUFTRAG — Sprachlern-Bereich zum kohärenten System umbauen

> Nutzer-Auftrag vom 2026-07-27 (vollständiger Plan in der Session-Historie).
> Kernsatz: „Aus vielen guten Einzelwerkzeugen ein einziges kohärentes
> Sprachlernsystem machen." — KEINE neuen isolierten Sprachmodule mehr;
> RED Lexis wird die einzige sichtbare Sprachlern-App, alles andere wird
> Funktion darin (technisch bleiben die Module erhalten und verlinkt).

## Zielbild: 5 Hauptbereiche

| Bereich | Zweck | Inhalt (Zuordnung) |
|---|---|---|
| 🌅 Heute | automatische Tagessitzung | Tagesplan + Training |
| 🪜 Kurs | strukturierter Lernweg | Lernpfad, Grammatik, Kampagnen/Dialoge |
| 🎯 Üben | gezielte Fertigkeiten | Karten, Foto-Vokabeln (Bilder), Hören, Aussprache, Schreiben, Alphabet, Verben |
| 🔎 Entdecken | Nachschlagen & Input | Wörterbuch, Tabelle, Karte, Reader, Kultur, Kollokationen, Wortnetz, Word-Galaxy |
| 📊 Fortschritt | Können & Historie | Statistik, Ziele, Wortschatz-Check (Tests) |

Mobil: Bottom-Navigation, max. 5 Einträge; Desktop: schmale Leiste.
Sitzungslängen als ZEIT (Kurz ~5 · Standard ~10 · Intensiv ~20 Min), nicht Wortzahl.

## Stand der Umsetzung

### P0 — sofort (Status siehe Checkliste)
- [x] P0.1 Keine neuen separaten Sprachmodule (bindende Regel ab jetzt)
- [x] P0.2 Fünf Hauptbereiche in LexisView (Zwei-Ebenen-Nav, Bereich vom Tab abgeleitet)
- [x] P0.3 Standardseite „Heute" statt Wörterbuch (+ Begrüssungs-Kopf mit Tagesplan)
- [x] P0.4 Foto-Vokabeln/Lern-Netz/Word-Galaxy/Statistik-Studio aus Lexis verlinkt
- [x] P0.5 Alte Zugänge bleiben funktionsfähig (Tabs/Module unverändert erreichbar)
- [x] P0.6 Session-Fortsetzung (redOs.lexisSession, nur heutige Sitzung derselben Sprache)
- [x] P0.7 „Prüfungssimulation" → „Wortschatz-Check" (+ Doku-Fix deterministisch→zufällig)
- [x] P0.8 Doku: RED_LEXIS.md-Pfad features/→apps/learning/ korrigiert
- [x] P0.9 Inhaltsvalidator Foto-Vokabeln (lernbilderIntegritaet.test.ts — fand sofort
      das schwarze SVG-„tisch"-Bild; Paar-Checks Bild↔Datensatz, Lizenzen, Magic-Bytes)
- [x] P0.10 Inventar + Duplikate (siehe unten)

### P1 — Lernkern (Welle LX-P1, 2026-07-27 — Fundament FERTIG)
- [x] LexisLernItem pro Fertigkeit+Richtung (schema additiv; recognition/recall/listening/
      spelling aktiv, speaking/usage/reading reserviert) + LernItemService
- [x] Verlustfreie Migration: Items werden beim ersten Kontakt aus den alten srs*-Feldern
      GESÄT (halbes Intervall, legacyMixed) — Wort-Felder bleiben unangetastet
- [x] EINE führende Scheduler-Schnittstelle (ReviewScheduler, SM2_SCHEDULER wrappt sm2();
      FSRS bleibt reine Parallel-Statistik ohne Fälligkeits-Entscheid)
- [x] Gemeinsamer Versuchs-Datensatz LexisVersuch (gekappt auf 500, localStorage-Schutz)
- [x] Zeitbasierter Session-Planer (Kurz ~5 / Standard ~10 / Intensiv ~20 Min; 50-65 %
      Wiederholungen, ~20 % neu, ~20 % schwache aus dem Fehler-Log, verzahnt statt Block)
- [x] Rückstandsmodus (überfälligste zuerst, neue auf max 2 reduziert, ehrlicher Hinweis)
- [x] Karten-Training führt Items (KU→DE=recognition, DE→KU=recall)
- [x] Foto-Quiz führt Items (Bild→Wort=recognition, Wort→Bild=recall; Match über KU-Lemma)
      + Fisher-Yates + Kategorie-Distraktoren (seedbar)
- [x] Diktat führt listening+spelling-Items (statt nur XP)
- [x] skillStaerken(db): Fertigkeits-Prozente aus echten Versuchen (Basis für P3-Fortschritt)
OFFEN in P1 (bewusst verschoben): LanguageProfile (kommt mit Onboarding/P2), Vereinheitlichung
ALLER 10 Übungsformen auf die Exercise-Engine (PR 4 — Quiz/Memory/Satzbau/Zahlen folgen).

#### Ursprünglicher P1-Plan
LanguageProfile · LearningItem pro Fertigkeit+Richtung (recognition/recall/listening/
spelling/speaking/usage/reading) · verlustfreie SRS-Migration (legacy-mixed-Zustand,
srs*-Felder NIE löschen) · EINE führende Scheduler-Schnittstelle (SM-2 führt, FSRS nur
Adapter — nie beide über Fälligkeit entscheiden lassen) · gemeinsamer Attempt-Datensatz ·
Session-Planer (Zeitbudget, 50-65% Wiederholungen, Rückstandsmodus, max 3 gleichartige
Aufgaben in Folge) · Lexis-Karten + Foto- + Hör-Antworten in die Exercise-Engine.

### P2 — echter Kurs
Kursmanifest (Kurs→Niveau→Einheit→Lektion→Lernschritt), Kurmancî-Grundkurs (15 Einheiten:
Alphabet, Begrüssung, Vorstellen, Familie, Zahlen, Uhrzeit, Zuhause, Essen, Einkaufen,
Stadt, Arbeit, Körper, Reisen, Alltag, Abschluss), Einheiten-Aufbau in 10 Schritten,
Fortschritt = Können (Kernwortschatz + Hörübung + aktiver Abruf + Test + spätere
Wiederholung), KEINE harten Sperren (Empfehlungen), Onboarding (7 Schritte: Zielsprache,
Ausgangssprache, Dialekt, Kenntnisstand/Einstufung, Lernziel, tägliche Zeit, Schwerpunkte).

### P3 — Fertigkeiten
Hörtraining (kuratierte Audios, Toleranz-Prüfung, differenziertes Feedback), Shadowing
(ohne falschen KI-Score — Selbstbewertung), Schreibstufen 1-4, Grammatik kontextuell,
Reader graded texts + Lesbarkeitsanalyse + Satz-Pagination, Fortschritt = Fertigkeiten/
Retention statt XP.

### P4 — Inhaltsqualität
Lexeme/Sense-Modell (Bedeutungen trennen!), ContentReviewStatus (generated/imported/
machine-matched/review-needed/reviewed/verified), Build-Checks, linguistischer Review,
Bild↔Bedeutungs-Zuordnung, Quellen/Lizenzen zentral.

### P5 — erst danach
Weitere Sprachen, KI-Konversation, Server-Aussprache (nur Opt-in), Soziales, 3D.

## PR-Reihenfolge (Auftrag §32)
1 Navigation ✅ (bc92421f7) · 2 Lernmodell V2 · 3 Session-Planner · 4 Exercise-Engine ·
5 Foto/Audio-Integration · 6 Kursfundament · 7 Onboarding · 8 Fortschritt ·
9 Reader/Schreiben · 10 Content-QA.

## P0.10 Inventar: Duplikate & Überschneidungen (Lösch-/Merge-Kandidaten — Regel 4: nur auf Nutzer-Ansage)

| Doppelung | Variante A | Variante B | Empfehlung |
|---|---|---|---|
| Buch-Reader | `lexis/components/LexisReader` (EPUB!) | Modul `reader/RedReader` (ohne EPUB) | in Entdecken→Lesen zusammenführen (P3) |
| Statistik | `lexis` Untertab „statistik" | Modul `lexisstats` | Modul wird Fortschritt-Quelle, Untertab bleibt Kurzansicht |
| Konjugation | `lexis/VerbKonjugator` | Modul `konjugation` | in Üben→Verben zusammenführen |
| Spiele | `LexisSpiele` · `SprachSpiele` (sprachpakete) · `arena` · `voltarena` | — | Übungsformen in Exercise-Engine (P1), Arenen bleiben Spiel-Ecke |
| Starter-Formate | `lexikonKurmanci.ts` (sauber gemappt) | `vokabular.ts` (Alt-Format) | Alt-Format nach Migration stilllegen |
| Trainings-Logiken | Lexis-Training, Foto-Quiz, Hörtraining, Diktat, Memory, Schreiben, Wortschatz-Check, Grammatik, Zahlen, Satzbau | — | alle auf EINE Exercise-Engine (P1/PR4) |

## Wichtige technische Befunde aus dem Auftrag (für die Umsetzung)
- `wortAntwort()` vermischt Richtungen/Fertigkeiten in EINEM SRS-Zustand → P1-Kernfix.
- SM-2 und FSRS laufen parallel; SM-2 terminiert real → eine führende Engine.
- Tagesplan nimmt ALLE fälligen + neue bis Tagesziel → Rückstand bläht Sitzungen auf.
- Foto-Distraktoren via `sort(() => Math.random()-0.5)` → Fisher-Yates + semantisch (P1).
- Foto-„gelernt" ist ein manueller Boolean → durch echte Lernzustände ersetzen (P1).
- Audio-Training vergibt XP, aktualisiert aber keinen Listening-SRS-Zustand (P1).
