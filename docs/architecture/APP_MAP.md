# RED App-Map — Domänen & Module

## Nutzerstruktur 2031

Die Oberfläche verwendet Apps und Sections anstelle aller Implementierungsmodule als globale Navigation. Die kanonische Hierarchie ist Home, Time, Knowledge, Health, Finance, Projects, Files, Universe, AI, Tools und System. `kernel/registry/domainRegistry.ts` ordnet diese elf Apps ihren Sections zu; `featureRegistry.ts` projiziert die navigierbaren Feature-IDs aus dem statischen `featureCatalog.ts`. Auf iPhone sind nur Home, Zeit, Wissen, Körper und Mehr global sichtbar. Die nachstehende Liste bleibt das physische Implementierungsinventar und verhindert Funktionsverlust.

Die React-App ist in **11 Haupt-Domänen** unter `app/src/apps/<domäne>/<modul>/`
gegliedert. Ein Ordner `features` unter `app/src/` existiert nicht — jedes Modul
lebt unter genau einer Domäne.

> **Diese Tabelle ist aus dem Code erzeugt (Stand 2026-10-30): 223 Module.**
> Sie war zuvor um 117 Module veraltet. `tools/validators/check-structure.mjs`
> prüft die Übereinstimmung, damit das nicht wieder passiert (Master-Audit Nr. 5).

| Domäne | Charakter | Module |
|--------|-----------|--------|
| **ai** (23) | Agenten & Reasoning | adaptive, agenten, automationen, autopilot, cockpit, conductor, creator, entscheidung, kernel, loop, mediastudio, ops, overview, persona, prompts, rat, redmax, simulator, skills, toolcall, trust, voice, wissensqa |
| **brain** (25) | Zweites Gehirn | chancen, dna, essenz, explorer, gedankenkette, handbuch, lesestoff, luecken, memory, memoryrank, mentor, muster, nexus, overview, reasoning, suche, twin, verbindungen, versionen, widerspruch, wiki, wissen, wissensgraph, zins, zweitgehirn |
| **documents** (6) | Dateien & Datenschutz | datenkontrolle, datenschutz, dokumente, litmap, papers, pdftools |
| **finance** (6) | Geld & Investment | budget, finanzen, investai, journal, overview, sparziel |
| **health** (13) | Körper & Wohl | anatomy, atem, ernaehrung, fitness, gesundheit, gym, intima *(privat)*, kraftrechner, notfall, promille, schlafrechner, survival, wohl |
| **home** (27) | Dein Start | atlas, countdowns, discover, energie, erfolge, feiertage, geschenke, home, kino, lesezeichen, lifegps, lifescore, missionen, mitarbeiter, music, neu, nexus, pings, radio, reisen, statistik, watchlist, wochenfilm, wrapped, zeitkapsel, zeitmaschine, zukunft |
| **learning** (30) | Lernen & Wissen | arena, autokarten, challenges, elektriker, exam, flashcards, fotovokabeln, gruppen, kartenwerkstatt, konjugation, lernen, lernlabor, lernstoff, lexis, lexisgraph, lexisstats, overview, path, pruefungscoach, puzzle, reader, recall, schaltsim, schule, sprachlabor, sprachpakete, sprachreport, tutor, voltarena, wordgalaxy |
| **projects** (23) | Alltag & Vorhaben | alltaghelfer, arbeitszeit, auto, baustelle, board, buecher, business, checklisten, creator, datenbank, einkaufsliste, erinnerungen, fokus, gewohnheiten, inventar, kalender, kontakte, mealplan, offerte, rezepte, tagebuch *(privat)*, wochenplan, ziele |
| **settings** (15) | System & Look | cloud, control, ecosystem, einstellungen, fehlerlog, geraete, leistung, module, onboarding, overview, palette, papierkorb, passwort *(privat)*, shortcuts, system |
| **tools** (38) | Werkzeug & Technik | bruch, buchstabieren, builder, codestudio, codierer, dart, datum, drone, electric, engineer, farben, garage, geometrie, home3d, iban, jass, koordinaten, kopfrechnen, lab, massstab, metronom, noten, passwortpruefer, rechner, redcode, robotics, sidecars, statrechner, teiler, text, textbausteine, timer, umrechner, werkzeug, werkzeugkasten, zahlen, zeitzonen, zufall |
| **universe** (17) | Erkundbare Welten | blackhole, city, digitaltwin, earth, explorer3d, galerie, metro, museum, ocean, opensea, realm, satelliten, singularity, space, universe, verbunden, weltkarte |

## Regeln
- **Neue Module** kommen unter die passende Domäne (`apps/<domäne>/<modul>/`) —
  **nie** ein neuer Top-Level-Ordner. Keine neue Haupt-Domäne ohne Architekturgrund.
- Jedes Modul rendert über die **Module-Registry** (`app/src/registry/moduleRegistry.tsx`).
- Produktnavigation, Suche und Module Manager verwenden **Registry V3** unter
  `app/src/kernel/registry/`; `featureCatalog.ts` ist der statische Bestand; `registry/navigationRegistry.ts`
  ergänzt als Kompatibilitätsadapter die Laufzeit-Badges.
- Space-Daten liegen in `app/src/registry/spaceRegistry.ts`, Typen/Helfer in
  `app/src/app/redOsSpaces.ts`.
- Privatsphäre unberührt: `tagebuch`, `intima`, `passwort` bleiben local-first;
  private Daten (`redOs.*`) nie an KI/Export.

## Shell und Startsystem

- `app/src/app/RedOsShell.tsx` stellt die globale Shell bereit; die V2-Tokens und
  responsiven Regeln liegen gekapselt in `components/red-os/RedOsShellV2.css`.
- `apps/home/home/components/RedHome2031.tsx` ist die mobile-first Startseite. Das
  frühere Nexus-Dashboard bleibt als Legacy-Implementierung im Code, wird aber nicht
  mehr als iPhone-Startseite geladen.
- Die 3D-Karte ist ein lazy geladenes, optionales Navigationssystem. Reduced
  Motion, Performance-Modus und abgeschaltetes 3D müssen ohne Funktionsverlust
  unterstützt bleiben.
