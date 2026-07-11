# Scout-Dossier: Qualität, Testing & Werkzeugkette (S-197…S-216)

> Ist-Stand: starke E2E-Schiene (tools/e2e/smoke.mjs, 27 Tabs + Flows, playwright-core),
> tsc + oxlint, Struktur-Validator, Fehler-Log-Modul. Bekannte Lücke (RED_AI_PHASE_PLAN):
> NULL Unit-Tests für 100+ Services. GitHub Actions laufen im Repo nicht.

| ID | Kandidat | Version | Akt. | Lizenz | Urteil |
|---|---|---|---|---|---|
| S-197 | **vitest** | 4.1.10 | 2026-07 | MIT | ⭐⭐ DIE fehlende Test-Ebene: Unit-Tests für die ~100 deterministischen Services (FSRS, KategorieEngine, BM25, Tilgungsplan, calcStreak, editDistance …) — genau die Logik, die E2E nur indirekt prüft. Vite-nativ (Config wird geteilt), dev-only. Die im AI-Phasen-Plan offene „Vitest-Rückfrage" bekommt hiermit die formale Scout-Empfehlung: JA |
| S-198 | @testing-library/react | 16.3.2 | 2026-01 | MIT | 👁 Komponenten-Tests; ZWEITER Schritt nach S-197 — Services zuerst (mehr Logik pro Testzeile), Komponenten deckt die E2E-Suite bereits grob |
| S-199 | happy-dom | 20.10.6 | 2026-06 | MIT | ⭐ schneller DOM für vitest (nur nötig, sobald Tests DOM berühren); leichter als jsdom |
| S-200 | **fake-indexeddb** | 6.2.5 | 2025-11 | Apache-2.0 | ⭐ IndexedDB-Services (autoBackup, Dokumente, redCodeFs) endlich unit-testbar — in-memory, kein Browser nötig |
| S-201 | msw (Mock Service Worker) | 2.15.0 | 2026-07 | MIT | 👁 API-Mocks auf Netzwerk-Ebene für kiChat/Sidecar-Tests; die E2E-Suite mockt bereits per Playwright-Routing — msw erst, wenn Unit-Tests fetch-Pfade brauchen |
| S-202 | @axe-core/playwright | 4.12.1 | 2026-07 | MPL-2.0 (dev) | ⭐ konkretisiert aus Runde 1: in smoke.mjs je Tab `AxeBuilder.analyze()`, Verstöße erst nur loggen — A11y-Radar ohne Build-Bruch |
| S-203 | knip / size-limit / visualizer | — | — | — | → bereits S-002/S-003/S-004 (Build-Dossier); hier als Teil der Qualitäts-Kette verlinkt |
| S-204 | ESLint(+jsx-a11y) | — | — | MIT | ❌ oxlint ist der bewusste Projekt-Standard (schnell, zero-config) — kein Zweit-Linter; oxlint deckt inzwischen viele a11y/react-Regeln |
| S-205 | Stryker (Mutation-Testing) | — | — | Apache-2.0 | ❌ Overkill für dieses Projektstadium — erst wenn Unit-Coverage überhaupt existiert |

**Prozess-Einträge:**

| ID | Eintrag | Inhalt |
|---|---|---|
| S-206 | Test-Pyramide-Diagnose | Ehrlicher Befund: E2E stark · Integration mittel (Playwright-Mocks) · Unit NULL. Die teuersten Bugs der Chronik (UTC-Mix, stale Memos, Dedupe-Fehler) wären UNIT-Fälle gewesen — S-197 adressiert die echte Lücke |
| S-207 | Erste 10 Testziele | Priorisierte Liste: sm2 · FsrsService · calcStreak · KategorieEngine · zeilenDiff · editDistance/normAntwort · BM25 · Tilgungsplan · zitatIndexHeute · heileListen — alle pur-deterministisch, kein Mock nötig |
| S-208 | Golden-Master für Engines | Canvas-Engines: deterministische Layouts (hash-basiert!) als JSON-Snapshots einfrieren → Layout-Regressionen werden diff-bar, ohne Pixel-Vergleiche |
| S-209 | Pre-Push-Hook lokal | Da Actions blockiert sind: schlichter `.git/hooks/pre-push` (tsc+oxlint+vitest, 0 Dependencies — kein husky/lefthook nötig) als lokale CI |
| S-210 | Test-Daten-Fabrik | kleine `tools/test/fixtures.ts` (Demo-DB mit allen Bereichen) — von Unit UND E2E teilbar; verhindert 50 handgebaute Halb-DBs |
| S-211 | Flaky-Schutz E2E | Selektoren-Regeln sind dokumentiert (Emoji-Präfix) — Ergänzung: data-testid für neue kritische Flows als Pflicht in den RED-Standard |
| S-212 | Coverage-Ziel | Vorschlag: Services 50 % in 90 Tagen, gemessen via `vitest --coverage` (c8 eingebaut) — ehrgeizig, machbar, messbar |
| S-213 | npm audit-Routine | Bei JEDEM Paket-Einbau-PR Pflicht (steht in den Leitplanken); zusätzlich Quartals-`npm audit` als Scout-Wiedervorlage, weil Dependabot nur bei bekannten CVEs anschlägt |
| S-214 | oxlint-Regelpflege | Prüfen, welche seit 1.x hinzugekommenen oxlint-Regeln (react-hooks-Vollständigkeit!) noch deaktiviert sind — die stale-Memo-Bugklasse der Chronik ist genau deren Revier |
| S-215 | Fehler-Log→Test-Schleife | Prozess: jeder Eintrag im Fehler-Log-Modul, der auf einen Code-Bug zeigt, bekommt einen Regressions-Unit-Test — das Modul wird vom Anzeiger zum Qualitäts-Motor |
| S-216 | **Dossier-Fazit** | Ein einziges neues Paket-Trio (vitest + happy-dom + fake-indexeddb, alles dev-only) schließt die größte Qualitätslücke des Projekts. Alles andere ist Prozess |
