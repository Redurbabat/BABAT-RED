# RED Health OS Blueprint

Motto:
> Dein Koerper als Betriebssystem.

Diese Datei beschreibt die Health-Vision fuer BABAT RED. Sie ist eine Produkt- und Architekturidee, keine medizinische Beratung.

## Sicherheitsgrenze

RED Health darf:
- Gewohnheiten, Schlaf, Wasser, Gewicht, Training und Ernaehrung organisieren.
- Trends und einfache Hinweise anzeigen.
- Den Nutzer motivieren und strukturieren.

RED Health darf nicht:
- Diagnosen stellen.
- Medikamente empfehlen.
- Medizinische Entscheidungen ersetzen.
- Gefaehrliche Trainings- oder Ernaehrungsempfehlungen ohne Warnung geben.

Unklare Gesundheitsdaten immer mit `(?)` markieren.

## Spaces im RED Health OS

- Dashboard
- Daily Briefing
- Activity
- Gym
- Nutrition
- Hydration
- Sleep
- Recovery
- Health
- Performance
- Analytics
- Goals
- Challenges
- Biometrics
- AI Coach
- Knowledge
- Settings

Diese Unterbereiche sollen innerhalb des bestehenden `Health` Space wachsen, nicht als neue globale Hauptnavigation.

## Dashboard

Oben:
- Profil
- Gewicht
- Today's Score
- Today's Mission
- AI Coach

Mitte:
- Ringe fuer Training
- Ernaehrung
- Schlaf
- Hydration
- Schritte
- Recovery

Unten:
- Kalorien
- Protein
- Workout
- Gewicht
- Wasser
- Stimmung
- Stress

## Daily Briefing

Beispiel:

```text
Guten Morgen.
Heute:
- Schlaf: 7h 43min (gut)
- Stress: niedrig (?)
- Gewicht: 74.6 kg (?)
- Protein gestern: 143 g (?)

Empfehlung:
- Training: Push oder leichtes Ganzkoerpertraining (?)
- Wasser: 3 Liter
- Schritte: 9000
- Schlafziel: vor 23:00
```

Private echte Werte nur anzeigen, wenn sie in RED erfasst wurden.

## Activity

Ziel: Strava-artig, aber ruhiger und persoenlicher.

Datenfelder:
- Name
- Foto
- GPS (?)
- Wetter (?)
- Distanz
- Zeit
- Pace
- Geschwindigkeit
- Kalorien
- Herzfrequenz (?)
- Hoehenmeter (?)
- Leistung (?)
- Notizen

Spaeter:
- Karte
- Heatmap
- Aktivitaetsvergleich
- AI-Analyse nach Training

## Gym

Ziel: Krafttraining wie Hevy/Strong, aber mit RED Coach.

Uebung:
- Name
- Muskelgruppen
- Technik
- typische Fehler
- Schwierigkeit
- Animation / Video spaeter (?)

Workout:
- Uebungen
- Saetze
- Gewicht
- Wiederholungen
- RPE
- Timer
- Notizen

Analyse:
- Volumen
- Intensitaet
- Progression
- PRs
- Muskelgruppen-Balance

## Nutrition

Ziel: Ernaehrung erfassen ohne Reibung.

Eingabearten:
- manuell
- Text
- Sprache (?)
- Foto (?)
- Barcode (?)
- Rezept
- Restaurant (?)

Makros:
- Kalorien
- Protein
- Fett
- Kohlenhydrate
- Ballaststoffe
- Zucker
- Salz

Spaeter:
- AI-Fotoanalyse
- Barcode-Scanner
- Meal Planner
- Einkaufsliste
- Budgetbezug

## Goals

Moegliche Ziele:
- Muskelaufbau
- Fett verlieren
- Gewicht halten
- Kraft
- Ausdauer
- Gesundheit
- Bodybuilding
- Powerlifting
- Marathon
- Hyrox

RED darf Ziele als Plan strukturieren, aber nicht als medizinische Pflicht darstellen.

## Recovery

Daten:
- Schlaf
- Muskelkater
- Stress
- Ruhepuls (?)
- HRV (?)
- Energie

Recovery-Level:
- Pause
- Leicht
- Normal
- Intensiv

Die Berechnung soll transparent sein:
> Score basiert auf erfassten Daten und einfachen Regeln, nicht auf medizinischer Diagnose.

## Analytics

Charts:
- Gewicht
- Kalorien
- Protein
- Schritte
- Schlaf
- Workouts
- Kraftwerte
- Wasser
- Recovery

Reports:
- Tagesbericht
- Wochenbericht
- Monatsbericht
- Jahresbericht

## RED Coach

Der Health Coach soll mit anderen RED-Agenten zusammenarbeiten:
- CEO RED: realistische Tagesprioritaet
- Teacher RED: Schule nicht durch Training ueberladen
- Finance RED: Budget fuer Ernaehrung
- Security RED: Datenschutz und sensible Health-Daten

Beispiele:
- Wenn morgen Schule frueh ist, empfiehlt RED ein kuerzeres Training.
- Wenn Schlaf schlecht ist, empfiehlt RED leichtere Belastung.
- Wenn viel Arbeit eingetragen ist, priorisiert RED Recovery.

## MVP-Reihenfolge

1. Health Dashboard erweitern
2. Daily Briefing
3. Hydration + Sleep + Weight sauber anzeigen
4. Gym-Datenmodell
5. Nutrition-Datenmodell
6. Recovery Score
7. AI Coach Mockup
8. echte AI-Analyse nur mit klarer Zustimmung

## Datenschutz

Health-Daten sind sensibel.

Regeln:
- Keine automatische Veroeffentlichung.
- Kein Upload ohne Zustimmung.
- Keine Health-Daten in Logs.
- Keine Weitergabe an KI-APIs ohne ausdrueckliche Zustimmung.
- Export/Import spaeter nur bewusst und erklaert.
