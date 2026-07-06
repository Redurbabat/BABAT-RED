# RED Learning Space — Next (ehrliche Roadmap)

> Antwort auf das PDF „Ultimate Learning Space für BABAT RED". Dieses Dokument
> hält fest, **was wir wirklich bauen** — und **warum wir den vorgeschlagenen
> Tech-Rewrite bewusst NICHT machen**. Es gilt zusammen mit `RED_LEXIS.md`,
> `RED_CONSTITUTION.md` und `VISION.md`.

## Warum kein Server-Rewrite (CTO-Entscheid)

Das PDF skizziert eine Neuarchitektur mit **Next.js + Expo + Postgres/RLS +
React Three Fiber + Yjs**. So verlockend das klingt — für BABAT RED wäre es der
falsche Schritt, und zwar aus harten Gründen:

- **BABAT RED ist bewusst local-first ohne Server.** Alle Daten liegen
  E2E-verschlüsselt lokal (`localStorage` + optionales verschlüsseltes Backup).
  Postgres/RLS bedeutet Server, Accounts, laufende Kosten, Migrationen,
  Datenschutz-Fläche — ein *anderes Produkt*, kein Ausbau des jetzigen.
- **Die Bau-/Testumgebung kann einen solchen Rewrite nicht verantworten:**
  kein neues Repo, keine Postgres-Infra, keine nativen Expo-Builds, kein
  Deploy/Verify. Ein ungetesteter Wochen-Rewrite würde die **Live-App
  gefährden** — direkter Verstoß gegen die Verfassung („Live-App nie kaputt
  machen", „additiv statt Umbau am Hauptstrang").
- **Das PDF selbst rät dazu**, nicht am Hauptstrang umzubauen, sondern eine
  parallele Architektur schrittweise wachsen zu lassen.

Konsequenz: Wir nehmen den **inhaltlichen** Kern des PDFs (moderner Scheduler,
Progress-Transparenz, ein echter Review-Bereich) und bauen ihn **additiv** in
die bestehende, funktionierende React-App.

## Was gebaut ist: RED Recall (P0 „größter Lernhebel")

`features/recall/` — der Review-Kern des Learning Space.

- **FSRS-4.5-light-Scheduler** (`services/FsrsService.ts`): echtes
  Gedächtnismodell mit Stabilität `S`, Difficulty `D`, Retrievability-Kurve
  `R(t) = (1 + FACTOR·t/S)^DECAY`, Ziel-Retention 90 %. Standard-Gewichte
  `w[0..18]`, deterministisch, offline, ohne externe Abhängigkeit.
- **Additiv, parallel zu SM-2:** RED Recall schreibt nur in neue Flashcard-Felder
  `fsrsS / fsrsD / fsrsFaellig / fsrsWdh`. Die EINE bestehende `sm2()`-Engine
  (`LernenService`, genutzt von Lernen **und** LEXIS) bleibt unangetastet —
  kein Doppel-Scheduler-Umbau, kein Risiko für bestehende Lernstände.
- **RED Recall Bereich** (`RedRecall.tsx`, Learning-Tab `recall`):
  Progress-Core (heute fällig, gefestigt %, Ø Recall-Stärke, Streak),
  fächerübergreifende Fällig-Queue über **alle** `db.flashcards` mit Fach-Filter,
  Review-Loop mit 4 Bewertungen, und je Karte ein transparentes
  **„Warum jetzt?"-Label** („Recall 62 % · seit 3 Tagen fällig").

### Wiederverwendet (keine Doppelung)
`lernStatistik` / `srsFaelligeKarten`-Muster (LernenService), `berechneGami`
(GamificationService), `Flashcard` / `db.flashcards`, das `Wiederholen`-UI-Muster
aus `LernenView`, der Wow-Baukasten (`AuroraBackground`, `GlowRing`, `wow-card`).

## Gebaut: RED Path (geführte Tages-Session)

`features/path/` — der adaptive Lernpfad. `services/PathService.ts` →
`baueTagesplan(db)` leitet **rein** aus den vorhandenen Daten eine priorisierte
„Heute"-Liste ab (kein neuer Speicher): nahe Prüfung (`anstehendePruefungen`),
fällige Recall-Karten (`fsrsFaellige`), schwächstes Fach (`noteSechsFortschritt`),
LEXIS-Tagesziel (`heutePlan`) — je Schritt mit Begründung und Sprung in den
passenden Bereich. `RedPath.tsx` (Learning-Tab `path`) rendert das mit Wow-Look.
Wiederverwendung pur, keine Doppelung.

## Nächste additive Bausteine (nach Nutzer-Freigabe)

Alle in derselben lokal-first-Architektur, je ein kleiner PR:

1. **RED Exam** — Prüfungssimulation aus eigenen Karten/Notizen (baut auf dem
   bestehenden `pruefungscoach` + `baueQuiz`/`baueNotizQuiz` auf).
2. **Lesson-Renderer** — strukturierte Lektionen (Markdown + eingebettete
   Karten) im bestehenden Wissen-/Notiz-Renderer, ohne neues Datenmodell.
3. **District-IA** — Learning als klar gegliederter Space (Recall / Path / Exam /
   Karten / Lexis), Feinschliff über RED Studio (Sichtbarkeit/Reihenfolge).

## Nicht-Ziele (bewusst)
Kein Server, keine Accounts, keine native App in diesem Schritt, keine
Echtzeit-Kollaboration (Yjs). Wenn Desktop/Mobile real starten, wird das separat
und geplant entschieden (siehe `VISION.md`/`ROADMAP.md`) — nie beiläufig.
