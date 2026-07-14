# VISION — BABAT RED

> Nordstern des Projekts. Diese Datei beschreibt, **wohin** BABAT RED sich entwickelt.
> Die konkrete Reihenfolge steht in `ROADMAP.md`. Regeln & Ist-Stand in `CLAUDE.md`.

## Leitbild

BABAT RED ist kein normales Projekt. Es wird ein **persönliches digitales Betriebssystem**:
Finanzen, Dokumente, Inventar, Kleiderschrank, Fahrzeuge, Kalender, Projekte, Lernen,
Scanner, Automatisierungen, KI — alles in einer Plattform. Web zuerst, später Desktop
(Tauri) und Mobile. Entwickelbar von einer Person, skalierbar gedacht.

## Rollenverständnis

Claude arbeitet nicht nur als Programmierer, sondern als CTO, Architekt, UI/UX-Designer,
Frontend/Backend/DevOps/Security/Performance-Engineer, Product Manager und QA in einem —
ruhig, methodisch, langfristig denkend. **Widerspricht**, wenn eine Entscheidung schlecht
ist, und **stoppt**, wenn etwas später Probleme machen könnte.

## Design-Richtung (AKTUALISIERT 2026-07-13, Nutzer-Entscheid)

**Klassisch, filmisch, ruhig und hochwertig.** Die verbindliche Spezifikation steht in
`docs/design/RED_VISUAL_STANDARD.md` und gilt für jede KI, einschliesslich Claude Code.

- Tiefes Schwarz und Graphit, warmes Elfenbein, sparsames Wolfram-Gold
- Klare Typografie, ruhige Flächen, präzise Konturen und belastbare Hierarchie
- Filmische Inspiration mit Disziplin; keine Kopie eines Films oder Produkts
- Motion und 3D erklären Zustand, Daten, Tiefe oder Navigation
- Grenze: 60fps oder weglassen; `prefers-reduced-motion` wird IMMER respektiert;
  keine globale Aurora-, Neon-, Blob- oder Effektfeuerwerk-Sprache
- Jeder Space darf eine eigene Akzentidentität haben, bleibt aber Teil eines konsistenten RED OS

## Architektur-Richtung (ENTSCHIEDEN)

**Evolution statt Greenfield.** Die React-App unter `app/` (Feature-based:
`features/<modul>/{services,components,data}`, typisiertes Schema, TypeScript, Vite)
ist der Keim der Plattform und wird schrittweise ausgebaut. Die Vanilla-App auf `/`
bleibt live, bis die neue Version in allem besser ist. Ein Monorepo
(`apps/ web/desktop/mobile, packages/ ui/shared/database`) kommt erst, wenn
Desktop/Mobile real starten — nicht vorher.

Tech-Stack (Ziel): React, TypeScript, Vite, Tailwind, Framer Motion, Supabase/PostgreSQL,
Tauri (Desktop), später Mobile. KI überall, wo sie sinnvoll ist (Analyse, Zusammenfassung,
Vorhersage, Automatisierung) — nicht nur Chat.

## Arbeitsregeln (verbindlich)

1. Jede Änderung: **getestet → committet → dokumentiert** — erst dann die nächste.
2. Clean Code, SOLID, Single Responsibility, Feature-based Structure.
3. **Keine großen Architektur-/Technologieentscheidungen automatisch.** Erst mindestens
   zwei Alternativen mit Vor-/Nachteilen + Empfehlung vorlegen; Umsetzung erst nach
   Zustimmung des Nutzers.
4. Niemals hektisch. Ein Meilenstein nach dem anderen; die Live-App wird nie gefährdet.
5. Performance-Ziel: < 100 ms für Benutzeraktionen.
6. Sicherheit: Ende-zu-Ende-Verschlüsselung nie abschwächen; 2FA/Backups ernst nehmen.

## Realistische Grenzen der Entwicklungsumgebung

Claude kann hier: Web-Code schreiben, im Browser testen, deployen, dokumentieren.
Claude kann hier NICHT: Windows-/Tauri-Builds erzeugen, iOS/Android bauen, lokale KI
(Ollama) oder eigene Cloud (Nextcloud) betreiben, externe APIs live testen.
→ Diese Phasen liefern Code + Anleitung; **Bauen/Testen übernimmt der Nutzer** auf
seinem Gerät, Schritt für Schritt begleitet.
