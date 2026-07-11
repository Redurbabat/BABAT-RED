# 🔴 TEAM CORE — Verbesserungs-Log (Branch `team/core`)

> 4-Chats-Kolonne (2026-07-10): Team Core baut die 500er-Listen-Bereiche
> **A · Dashboard (1–25) · B · Shell (26–50) · P · KI (376–400) ·
> Q · RED MAX/Code (401–425) · R · Daten/Backup (426–450)** plus Repo-Hygiene.
> Zählweise: 1 Zeile = 1 Verbesserung. Je Welle: tsc + oxlint + Build +
> E2E-Smoke + gezielter Wellen-Test. Kein `react/`-Build auf diesem Branch
> (Build passiert beim finalen Merge). Merge-Reihenfolge: Core → Quality →
> Learning → Apps.

## ⏸ MERGE-STATUS (2026-07-10, Nutzer-Entscheid „Option C")

**Team Core ist GEPARKT** — kein Merge auf `main`, bis alle 4 Teams so weit
sind; dann koordiniert in der Reihenfolge Core → Quality → Learning → Apps.

**Divergenz-Warnung für den späteren Merge** (Stand `origin/main` = `033df2e0`):
- Eine Parallel-Linie („night-shift / TEAM FORGE", PRs #368–#371) hat direkt
  auf `main` gearbeitet: Wellen w22–w36 + **Dependency-Umstellung `ts-fsrs`
  ersetzt Eigenbau-FSRS + `vitest`** + `react/` bereits mitcommittet.
- `team/core` ist **kein Fast-Forward** mehr → NIEMALS `--force` auf main.
- **7 Posten sind auf main schon doppelt gebaut:** #4, #10, #18, #24
  (TC-W1/W2) und #379, #385, #399 (TC-W4/W8). Beim Merge diese Duplikate
  entschärfen (main-Version behalten, meine Dublette droppen).
- **Semantische Duplikate ohne git-Marker** (Achtung!): `DashboardHeute.tsx`
  (Fokus des Tages), `RedOsShell.tsx` (Go-Shortcuts), `WowDashboard.tsx`
  (Netz-Chip #18, ErrorBoundary #10: mein `FehlerRahmen` vs. main `WidgetSchutz`).
  → Beim Merge auf EINE Implementierung reduzieren, sonst Doppel-Render/-Handler.
- Empfohlener Merge-Weg: `team/core` von `origin/main` neu basen, die 7
  Duplikate weglassen, gegen `ts-fsrs` kompilieren, `react/` neu bauen +
  `sw.js` bumpen, voll verifizieren, dann PR → merge.

## Welle 1 (TC-W1) — Dashboard-Grundausbau

| # | Verbesserung | Listen-Posten |
|---|--------------|---------------|
| 1 | Widget-ErrorBoundary: kaputtes Widget zeigt Fehlerkarte + „Nochmal versuchen" statt leeres Dashboard (`components/FehlerRahmen.tsx`) | A-10 |
| 2 | Widget-Reihenfolge per echtem Drag&Drop im Bearbeiten-Modus (`ordneWidget`-Mutator, ☰-Griff, Zieh-Optik); ↑↓ bleibt für Mobile | A-3 |
| 3 | „Fokus des Tages" pinnen: 1 Aufgabe groß im Heute-Widget, pro Tag, localStorage `redOs.fokusTag` | A-4 |
| 4 | Dashboard-Dichte-Modus kompakt/komfortabel (Chip neben „Anpassen", `redOs.dashDichte`, CSS `.ist-dicht`) | A-5 |
| 5 | Hero-Datum per Klick Deutsch ↔ Kurmancî (`fmtDateKu` in `utils/date.ts`, Standard folgt i18n-Sprache, `redOs.datumKu`) | A-2 |
| 6 | Netzstatus-Chip im Dashboard-Kopf: 🟢 online / 🔴 offline („Daten bleiben lokal") + App-Version | A-18 |

**Verifikation W1:** `tsc -b` ✅ · `oxlint` ✅ (keine neuen Warnungen) ·
`npm run build` ✅ · E2E-Smoke 32 Tabs + 5 Flows ✅ · gezielter W1-Test 11/11 ✅.

## Welle 2 (TC-W2) — Shell & Navigation

| # | Verbesserung | Listen-Posten |
|---|--------------|---------------|
| 7 | Go-Shortcuts: `g`+`d/l/w/f/k/r/g/h/u/s` springt in den Bereich (1,5-s-Fenster, feuert nie beim Tippen in Inputs) | B-24 |
| 8 | Modul-Sektion je Domäne einklappbar (Titel = Toggle-Button mit Chevron, `redOs.sektionZu` gemerkt) | B-30 |
| 9 | „Neu hier?"-Punkt an nie geöffneten Modulen (`redOs.besuchteTabs`, Erststart mit Zuletzt-Tabs vorbefüllt) | B-33 |
| 10 | Alt+←/→ = Tab-Verlauf zurück/vor (über die Hash-Router-History) | B-36 |
| 11 | Favoriten-Reihe per Drag&Drop sortierbar (`ordneFavorit` in settings/favoriten.ts) | B-37 |

Kuratiert: B-22 ✅ existiert (ErsteSchritte-Onboarding) · B-38 ✅ existiert (is-collapsed = Icon-only).

**Verifikation W2:** `tsc -b` ✅ · `oxlint` ✅ · Build ✅ · E2E-Smoke 32 Tabs/5 Flows ✅ · W2-Test 11/11 ✅.

**Zähler: 11/400**

## Welle 3 (TC-W3) — Daten, Backup & Tresor

| # | Verbesserung | Listen-Posten |
|---|--------------|---------------|
| 12 | Backup-Erinnerung als Nav-Badge an „Einstellungen" (fehlt/≥7 Tage alt → Badge, navigationRegistry) | R-426 |
| 13 | 🧪 Restore-Probe „Backup testen" im Backup-Widget: liest die Datei, zeigt Schema/Export-Zeit + Zähler je Bereich — stellt NICHTS wieder her | R-427 |
| 14 | Speicher-Ampel 🟢/🟡/🔴 mit Füllstands-Balken (x von ~5 MB, %) prominent oben im Leistungs-Monitor | R-430 |
| 15 | Tresor-Suchfeld über Dienst/Benutzer/Notiz mit Treffer-Zähler + Leerzustand | R-438 |
| 16 | Zwischenablage-Autoclear 10 s nach Passwort-Kopie (leert nur, wenn noch das Passwort drin liegt; gilt auch für den Generator) + Hinweis im Toast | R-439 |

Kuratiert: R-437 ✅ existiert (PasswordGenerator mit Länge im Tresor).

**Verifikation W3:** `tsc -b` ✅ · `oxlint` ✅ · Build ✅ · E2E-Smoke ✅ · W3-Test 8/8 ✅
(#439-Timer per Code-Review — läuft hinter dem Tresor-Login).
⚠️ E2E-Merker: Settings-Routen heißen `#settings/<tab>`, NICHT `#einstellungen/<tab>`.

**Zähler: 16/400**

## Welle 4 (TC-W4) — KI & Agenten

| # | Verbesserung | Listen-Posten |
|---|--------------|---------------|
| 17 | Prompt-Bibliothek: Nutzungszähler beim Kopieren (`nutzungen?` additiv am Schema) + meistgenutzte rücken nach oben (nach Favoriten) | P-379 |
| 18 | Auto-Titel am Agenten-Kärtchen: erste Nutzer-Frage des Chats, rein abgeleitet (kein Schema-Feld) | P-384 |
| 19 | Reber/RED-Lexis-Schnellchips im Chat: 🐢 langsamer · 🧒 einfacher · 🔁 Beispiel · ❓ Frag mich ab (senden direkt) | P-385 |
| 20 | Chat-Fehlerkarte mit „🔁 Nochmal senden": Frage+Bild bleiben bei Fehlern erhalten (vorher verschluckt); dabei `onClick={senden}`-Event-Leck auf `() => senden()` gefixt | P-393 |

**Verifikation W4:** `tsc -b` ✅ · `oxlint` ✅ · Build ✅ · E2E-Smoke ✅ · W4-Test 6/6 ✅
(#393-Fehlerpfad per Code-Review — ohne KI-Server antwortet der Vorlagen-Modus statt zu werfen).

**Zähler: 20/400**

## Welle 5 (TC-W5) — RED Code, Backup-Browser & Conductor

| # | Verbesserung | Listen-Posten |
|---|--------------|---------------|
| 21 | RED Code: Projekt-Suchfilter überlebt Tab-Wechsel (`redCode.suche`, geräte-lokal) | Q-404 |
| 22 | RED Code: 🕘 „Zuletzt geöffnet"-Chipleiste (max 6 Dateien, `redCode.zuletzt`, aktive Datei fett) | Q-405 |
| 23 | Auto-Backup-Chips zeigen Größe je Snapshot (KB, aus `AutoSnapshot.bytes`) + Tooltip | Q-407 |
| 24 | Conductor: „⏭ Nächster Tick" sichtbar — ehrlich formuliert (App-Start-getrieben, kein Daemon) | Q-418 |

**Verifikation W5:** `tsc -b` ✅ · `oxlint` ✅ · Build ✅ · E2E-Smoke ✅ · W5-Test 5/5 ✅
(RED-Code-UI braucht echten FS-Ordner → localStorage-Vertrag per E2E, Chips-Logik per Review).

**Zähler: 24/400**

## Welle 6 (TC-W6) — Dashboard: Termin-Parser & Abend-Modus

| # | Verbesserung | Listen-Posten |
|---|--------------|---------------|
| 25 | 📅 Termin-Schnellerfassung mit deutschem Datum-Parser (`utils/terminParser.ts`: heute/morgen/übermorgen, Wochentage, 15.7., Uhrzeit nur mit „:"/„Uhr"; konservativ — Unverständliches → Beispiel-Hinweis statt Falsch-Anlage) | A-13 |
| 26 | 🌙 Morgen-Vorschau ab 18 Uhr im Termine-Widget: „So sieht morgen aus" mit Morgen-Terminen + bis morgen fälligen Karten | A-8 |
| 27 | 🌙 „Heute geschafft"-Zeile ab 18 Uhr im Heute-Widget (Lexis-Antworten + abgehakte Gewohnheiten, rein abgeleitet) | A-19 |

**Verifikation W6:** `tsc -b` ✅ · `oxlint` ✅ · Build ✅ · E2E-Smoke ✅ · W6-Test 7/7 ✅
(Abend-Zustand im Test per Date-Override auf 19 Uhr — Datum bleibt echt, Tages-Keys stimmen).

**Zähler: 27/400**

## Welle 7 (TC-W7) — Modul-Manager, Datenpaket & Backup

| # | Verbesserung | Listen-Posten |
|---|--------------|---------------|
| 28 | Modul-Manager: Öffnungen je Tab diese Woche als „n×/Wo"-Badge (Ausblende-Hilfe; `redOs.tabNutzung`, nur laufende Woche) | B-40 |
| 29 | Datenpaket-Export: aufklappbare Bereichs-Checkliste — jede Datei mit KB, Gesamtgröße, reagiert live auf die Sensibel-Haken | R-433 |
| 30 | Gerätename frei benennbar im Backup-Widget (fließt in Backup-Dateinamen; `redOs.geraetName` hatte bisher keine UI) | R-444 |
| 31 | Externe-Links-Audit: alle `target="_blank"` im Bestand haben `rel="noopener"` — geprüft, kein Fund | B-45 |

**Verifikation W7:** `tsc -b` ✅ · `oxlint` ✅ · Build ✅ · E2E-Smoke ✅ · W7-Test 8/8 ✅.

**Zähler: 31/400**

## Welle 8 (TC-W8) — KI-Feinschliff & Sidecars

| # | Verbesserung | Listen-Posten |
|---|--------------|---------------|
| 32 | Token-Schätzungs-Badge neben dem Senden-Knopf (Ops-Formel Zeichen÷4, wächst live beim Tippen) | P-382 |
| 33 | Agenten-Emoji frei wählbar (`agentenConfig.emoji` additiv, wirkt in Council/Chat/Karten; leer = Standard) | P-399 |
| 34 | RED MAX: letzte Run-Ziele als 🕘-Wieder-ausführen-Chips über dem Ziel-Feld | Q-402 |
| 35 | Sidecar-Audit-Log nach Dienst filterbar (Select erscheint ab 2 Diensten) | Q-411 |
| 36 | Whisper-Sprachwahl Auto/ku/de/tr (`&language=` an /asr, geräte-lokal gemerkt) | Q-413 |

**Verifikation W8:** `tsc -b` ✅ · `oxlint` ✅ · Build ✅ · E2E-Smoke ✅ · W8-Test 11/11 ✅.
⚠️ E2E-Merker: Tools-Tabs liegen im Space `workshop` (`#workshop/sidecars`); nach
localStorage-Fakes IMMER `page.reload()` (Hash-goto lädt nicht neu).

**Zähler: 36/400**

## Welle 9 (TC-W9) — RED MAX Transparenz & Datenschutz

| # | Verbesserung | Listen-Posten |
|---|--------------|---------------|
| 37 | ⏱ Dauer je RED-MAX-Schritt (`RedMaxSchritt.dauerMs` additiv, gemessen um `fuehreSchritt`, Anzeige „x.x s" in der Schritt-Liste) | Q-401 |
| 38 | 🔀 Sprechender Branch-Name aus dem Ziel-Text (`branchVorschlag`: Umlaut-Transliteration, Slug ≤32, `red-max/<slug>-<id>`) statt `red-max-<runid>` | Q-415 |
| 39 | 🛡 „Privates gesendet?"-Selbsttest am Datenpaket: simuliert den Export und sucht deterministisch nach Tresor/Tagebuch/Intima/Key-Feldern | P-397 |

Kuratiert: Q-408 ✅ existiert (Scan-Zeilen sind bereits Sprunglinks).

**Verifikation W9:** `tsc -b` ✅ · `oxlint` ✅ · Build ✅ · E2E-Smoke ✅ · W9-Test 5/5 ✅.
⚠️ E2E-Merker: RED-MAX-Bauen/Verify-Blöcke rendern nur mit `run.plan` — Fake-Runs brauchen einen Plan.

**Zähler: 39/400**
