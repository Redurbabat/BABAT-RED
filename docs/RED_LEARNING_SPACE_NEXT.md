# RED Learning Space - Next (ehrliche Roadmap)

> Antwort auf das PDF "Ultimate Learning Space fuer BABAT RED". Dieses Dokument
> haelt fest, **was wir wirklich bauen** - und **warum wir den vorgeschlagenen
> Tech-Rewrite bewusst NICHT machen**. Es gilt zusammen mit `RED_LEXIS.md`,
> `RED_CONSTITUTION.md` und `VISION.md`.

## Warum kein Server-Rewrite (CTO-Entscheid)

Das PDF skizziert eine Neuarchitektur mit **Next.js + Expo + Postgres/RLS +
React Three Fiber + Yjs**. So verlockend das klingt - fuer BABAT RED waere es der
falsche Schritt, und zwar aus harten Gruenden:

- **BABAT RED ist bewusst local-first ohne Server.** Alle Daten liegen
  E2E-verschluesselt lokal (`localStorage` + optionales verschluesseltes Backup).
  Postgres/RLS bedeutet Server, Accounts, laufende Kosten, Migrationen,
  Datenschutz-Flaeche - ein *anderes Produkt*, kein Ausbau des jetzigen.
- **Die Bau-/Testumgebung kann einen solchen Rewrite nicht verantworten:**
  kein neues Repo, keine Postgres-Infra, keine nativen Expo-Builds, kein
  Deploy/Verify. Ein ungetesteter Wochen-Rewrite wuerde die **Live-App
  gefaehrden** - direkter Verstoss gegen die Verfassung ("Live-App nie kaputt
  machen", "additiv statt Umbau am Hauptstrang").
- **Das PDF selbst raet dazu**, nicht am Hauptstrang umzubauen, sondern eine
  parallele Architektur schrittweise wachsen zu lassen.

Konsequenz: Wir nehmen den **inhaltlichen** Kern des PDFs (moderner Scheduler,
Progress-Transparenz, ein echter Review-Bereich) und bauen ihn **additiv** in
die bestehende, funktionierende React-App.

## Was gebaut ist: RED Recall (P0 groesster Lernhebel)

`features/recall/` - der Review-Kern des Learning Space.

- **FSRS-4.5-light-Scheduler** (`services/FsrsService.ts`): echtes
  Gedaechtnismodell mit Stabilitaet `S`, Difficulty `D`, Retrievability-Kurve
  `R(t) = (1 + FACTOR*t/S)^DECAY`, Ziel-Retention 90 %. Standard-Gewichte
  `w[0..18]`, deterministisch, offline, ohne externe Abhaengigkeit.
- **Additiv, parallel zu SM-2:** RED Recall schreibt nur in neue Flashcard-Felder
  `fsrsS / fsrsD / fsrsFaellig / fsrsWdh`. Die EINE bestehende `sm2()`-Engine
  (`LernenService`, genutzt von Lernen **und** LEXIS) bleibt unangetastet -
  kein Doppel-Scheduler-Umbau, kein Risiko fuer bestehende Lernstaende.
- **RED Recall Bereich** (`RedRecall.tsx`, Learning-Tab `recall`):
  Progress-Core (heute faellig, gefestigt %, durchschnittliche Recall-Staerke,
  Streak), faecheruebergreifende Faellig-Queue ueber **alle** `db.flashcards`
  mit Fach-Filter, Review-Loop mit 4 Bewertungen, und je Karte ein transparentes
  **"Warum jetzt?"-Label** ("Recall 62 % - seit 3 Tagen faellig").

### Wiederverwendet (keine Doppelung)

`lernStatistik` / `srsFaelligeKarten`-Muster (LernenService), `berechneGami`
(GamificationService), `Flashcard` / `db.flashcards`, das `Wiederholen`-UI-Muster
aus `LernenView`, der Wow-Baukasten (`AuroraBackground`, `GlowRing`, `wow-card`).

## Gebaut: RED Path (gefuehrte Tages-Session)

`features/path/` - der adaptive Lernpfad. `services/PathService.ts` ->
`baueTagesplan(db)` leitet **rein** aus den vorhandenen Daten eine priorisierte
"Heute"-Liste ab (kein neuer Speicher): nahe Pruefung (`anstehendePruefungen`),
faellige Recall-Karten (`fsrsFaellige`), schwaechstes Fach (`noteSechsFortschritt`),
LEXIS-Tagesziel (`heutePlan`) - je Schritt mit Begruendung und Sprung in den
passenden Bereich. `RedPath.tsx` (Learning-Tab `path`) rendert das mit Wow-Look.
Wiederverwendung pur, keine Doppelung.

## Gebaut: RED Exam (P1 Assessment)

`features/exam/` - die erste Pruefungssimulation fuer den Learning Space.

- **ExamService** baut aus vorhandenen Karteikarten und strukturierten Wissensnotizen
  ein lokales Mock Exam. Es erfindet keinen Stoff und nutzt keine externe KI.
- **Offene Antworten statt nur Multiple Choice:** Nutzer formulieren wie in einer
  echten Pruefung; RED bewertet regelbasiert ueber Kernbegriffe, Treffer und Luecken.
- **Speicherung ohne neues Datenmodell:** abgeschlossene Versuche landen als
  Quiz-Ergebnis im bestehenden RED-OS-Verlauf (`speichereQuizErgebnis`), damit
  Gamification und Statistik weiterverwendet werden.
- **Additiv in der Learning-Navigation:** eigener Tab `exam`, keine Aenderung an
  RED Recall, RED Path, SM-2 oder FSRS.

## Naechste additive Bausteine (nach Nutzer-Freigabe)

Alle in derselben lokal-first-Architektur, je ein kleiner PR:

1. **Lesson-Renderer** - strukturierte Lektionen (Markdown + eingebettete
   Karten) im bestehenden Wissen-/Notiz-Renderer, ohne neues Datenmodell.
2. **District-IA** - Learning als klar gegliederter Space (Recall / Path / Exam /
   Karten / Lexis), Feinschliff ueber RED Studio (Sichtbarkeit/Reihenfolge).

## Nicht-Ziele (bewusst)

Kein Server, keine Accounts, keine native App in diesem Schritt, keine
Echtzeit-Kollaboration (Yjs). Wenn Desktop/Mobile real starten, wird das separat
und geplant entschieden (siehe `VISION.md`/`ROADMAP.md`) - nie beilaeufig.
