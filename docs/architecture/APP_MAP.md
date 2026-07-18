# RED App-Map — Domänen & Module

Die React-App ist in **11 Haupt-Domänen** unter `app/src/apps/<domäne>/<modul>/`
gegliedert (Architektur-Neuordnung Phase 3). `app/src/features/` existiert nicht
mehr — jedes Modul lebt unter genau einer Domäne.

| Domäne | Module |
|--------|--------|
| **home** | nexus *(RED OS Mission Control)*, home, discover, neu, wrapped, erfolge, lifescore, missionen, pings, statistik, wochenfilm, zeitkapsel, atlas |
| **learning** | lexis, flashcards, lernen, lernlabor, recall, path, exam, tutor, puzzle, arena, kartenwerkstatt, autokarten, konjugation, sprachlabor, sprachreport, pruefungscoach, schule, elektriker |
| **brain** | wissen, wissensgraph, nexus, memory, suche, explorer |
| **projects** | baustelle, ziele, kalender, erinnerungen, auto, buecher, rezepte, einkaufsliste, kontakte, gewohnheiten, fokus, alltaghelfer, wochenplan, tagebuch *(privat)* |
| **finance** | finanzen, investai, budget |
| **health** | gesundheit, anatomy, intima *(privat)*, wohl, notfall, survival |
| **documents** | dokumente, datenkontrolle, datenschutz |
| **universe** | realm, space, earth, ocean, museum, galerie, city, metro, explorer3d, universe, verbunden, digitaltwin, singularity |
| **ai** | agenten, rat, autopilot, automationen, simulator, creator, persona, voice, adaptive |
| **tools** | werkzeug, garage, electric, engineer, robotics, drone, builder, lab, home3d |
| **settings** | einstellungen, palette, shortcuts, onboarding, ecosystem, cloud, passwort *(Tresor)* |

## Regeln
- **Neue Module** kommen unter die passende Domäne (`apps/<domäne>/<modul>/`) —
  **nie** ein neuer Top-Level-Ordner. Keine neue Haupt-Domäne ohne Architekturgrund.
- Jedes Modul rendert über die **Module-Registry** (`app/src/registry/moduleRegistry.tsx`).
- Space-Daten liegen in `app/src/registry/spaceRegistry.ts`, Typen/Helfer in
  `app/src/app/redOsSpaces.ts`.
- Privatsphäre unberührt: `tagebuch`, `intima`, `passwort` bleiben local-first;
  private Daten (`redOs.*`) nie an KI/Export.

## Shell und Startsystem

- `app/src/app/RedOsShell.tsx` stellt die globale Shell bereit; die V2-Tokens und
  responsiven Regeln liegen gekapselt in `components/red-os/RedOsShellV2.css`.
- `apps/home/nexus/NexusDashboard.tsx` ist das zentrale Home-Modul. Es liest nur
  über `NexusDashboardService` aus bestehenden lokalen Datenquellen und verändert
  beim Erstellen des Lagebilds keine Nutzerdaten.
- Die 3D-Karte ist ein lazy geladenes, optionales Navigationssystem. Reduced
  Motion, Performance-Modus und abgeschaltetes 3D müssen ohne Funktionsverlust
  unterstützt bleiben.
