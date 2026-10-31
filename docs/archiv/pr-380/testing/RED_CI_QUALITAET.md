> Historische Referenz aus PR #380, Stand `6e763e5c` (Juli 2026).
> Am 31.10.2026 erhalten, nicht als aktive Arbeitsanweisung übernommen.
> Bei Widersprüchen gelten die heutige Constitution, Roadmap und Architektur.

# RED CI & Qualitätssicherung — was wo läuft

> **Infrastruktur-Phase 3** (aus `docs/architecture/RED_INFRASTRUKTUR_PLATTFORM.md`).
> Ehrliche Landkarte der Qualitäts-Checks: welcher Check **lokal/in der Sandbox** läuft
> (heute die Wahrheit) und welcher über **GitHub Actions** greift, sobald der Betreiber
> Actions aktiviert. Grundsatz (Operating Manual Kap. 25): CI wird **vorbereitet**, nicht
> als „läuft" verkauft, bevor sie wirklich läuft.

## 1. Die harte Rahmen-Wahrheit

GitHub Actions **laufen in diesem Repo aktuell nicht** (0 Runs; `workflow_dispatch` →
`startup_failure`; Tag-Push per Proxy 403 — belegt in der Chronik & `docs/DEPS-REPORT.md`).
Das ist eine **Repo-/Betreiber-Einstellung**, kein Code-Problem. Die Workflow-Dateien sind
korrekt (YAML-validiert) und greifen automatisch, sobald Actions aktiviert sind.

## 2. Vorbereitete Workflows (`.github/workflows/`)

| Datei | Trigger | Prüft |
|---|---|---|
| `ci.yml` | PR + Push auf `main` | **react-app:** `tsc -b` · `oxlint` · `vite build` · `vitest run` · **struktur:** `check-structure.mjs` · **vanilla-syntax:** `node --check` über `js/*.js` + `sw.js` |
| `gitleaks.yml` | PR + Push auf `main` | Secret-Scan via `gitleaks/gitleaks-action@v2` (der npx-Weg existiert nicht — Go-Binary) |
| `release.yml` | Tag-Push `RED*` / manuell | GitHub-Release aus dem passenden `CHANGELOG.md`-Abschnitt (via vorinstalliertes `gh`) |

## 3. Lokale Kadenz (heute die Wahrheit — bis Actions an sind)

Dieselben Checks laufen lokal/in der Arbeits-Sandbox und sind die reale Absicherung:

```
cd app && npx tsc -b            # TypeScript
cd app && npx oxlint .          # Lint
cd app && npm run build         # Vite-Build (erzeugt react/)
cd app && npm run test:unit     # vitest (FSRS-Migration, utils, calcStreak …)
node tools/validators/check-structure.mjs   # Ordner-/Doku-Struktur
node tools/e2e/smoke.mjs        # E2E: Tabs + Kern-Flows (eigener Static-Server)
```

Zusätzlich je Feature-Welle ein **gezielter Playwright-E2E** des geänderten Flows
(Chromium `--no-sandbox`, eigener Static-Server). Dokumentation: `docs/testing/RED_E2E.md`.

**Warum E2E (noch) nicht in `ci.yml`:** die Smoke-Suite braucht einen gebauten `react/`-
Ordner **und** Chromium/`playwright-core`. Das ist in Actions machbar, aber schwerer/
flakiger als die schnellen Checks — und Actions laufen hier ohnehin nicht. Solange das so
ist, bleibt E2E **lokal Pflicht je Welle**; die CI-Einbindung ist ein sauberer nächster
Schritt, sobald Actions aktiv sind (dann: Build-Artefakt + Playwright-Browser-Cache-Step).

## 4. Aktivierung (Betreiber-Schritt, 1 Klick)

1. **GitHub → Repo → Settings → Actions → General → „Allow all actions"** (bzw. Actions
   aktivieren). Danach feuern `ci.yml` und `gitleaks.yml` bei jedem PR automatisch, und
   `release.yml` bei Tag-Push `RED*`.
2. Optional als PR-Pflicht: **Settings → Branches → Branch-Protection für `main`** → die
   CI-Checks als „required" markieren. Erst dann blockiert ein roter Check den Merge.
3. `gitleaks` braucht für **persönliche/öffentliche** Repos keine Lizenz; nur bei
   Organisations-Repos wäre `GITLEAKS_LICENSE` nötig.

## 5. Qualitätskriterium

Die Qualitätssicherung ist ehrlich, wenn **jeder behauptete grüne Check auch wirklich
gelaufen ist** — lokal, solange Actions aus sind; in CI, sobald der Betreiber sie
aktiviert. Kein „CI ist grün", bevor CI überhaupt läuft (Operating Manual Kap. 19/20/25).

