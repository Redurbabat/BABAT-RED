# CI-Triage – GitHub Actions startet keine auswertbaren Schritte

**Stand:** 25. Oktober 2026. Dieser Befund ist **kein** erfolgreicher Build und
keine bestätigte Ursache für die CI-Fehler.

## Verifizierter Zustand

Beim GitHub-Commit `5f910d07accc345ce09642f91083d62a7820161b`
(PR #544 bereits gemergt) schlug die GitHub-Action `CI` fehl:

- Run: https://github.com/Redurbabat/BABAT-RED/actions/runs/40170835737
- Beide Jobs: `tsc + unit + oxlint + build (app/)` und
  `Syntax-Check Grabstein-Worker (sw.js)` → `failure`.
- Beide Job-Abfragen liefern **keine Schritt-Liste**.
- Commit-Check-Runs enthalten je **zwei Annotationen**, aber deren Inhalt
  konnte über die hier verfügbare GitHub-Integration nicht gelesen werden.
- Der Abruf der einzelnen Workflow-Job-Logs lieferte beim vorherigen Run
  `BlobNotFound`. Daher lässt sich nicht nachweisen, welcher Build-Schritt
  ausgeführt wurde – oder ob ein Runner überhaupt eingerichtet wurde.
- Für denselben Commit meldete der getrennte **Cloudflare-Pages-Check**
  `success`. Das verifiziert nicht automatisch den gesamten GitHub-CI-Lauf.
- `actions/checkout@v7` und `actions/setup-node@v7` sind veröffentlichte
  Action-Versionen. Sie sind nicht allein aufgrund ihrer Major-Version
  ungültig.

Da **auch der eigenständige `sw.js`-Check** fehlschlägt, obwohl dessen
Skript keinerlei Abhängigkeit vom React-Quellcode hat, sollten zuerst
GitHub-Actions-Runner, Workflow-Freigaben, Konto-/Billing-Limits, Policy und
Annotations geprüft werden. Das ist eine Hypothesenliste, **keine** bestätigte
Diagnose.

## Nächste Schritte für die Repo-Administration

1. In GitHub **Actions → CI → Run 40170835737** öffnen und auf die beiden
   fehlgeschlagenen Check-Runs klicken. Die **Annotationen** und Banner
   oberhalb der Jobs lesen; Fehlermeldungen wortgetreu sichern.
2. Unter **Settings → Actions → General** prüfen, ob Ausführung von
   GitHub-hosted Runnern und den verwendeten Actions erlaubt ist.
3. Bei privatem Repository Nutzungsminuten, Zahlungs-/Abrechnungseinstellungen
   und eventuelle organisatorische Runner-Richtlinien überprüfen.
4. Ein isoliertes Minimal-Workflow-Job mit `runs-on: ubuntu-latest` und
   `run: echo runner-ready` ausführen. **Wenn schon das fehlschlägt,
   bevor Schritte beginnen**, liegt die Ursache wahrscheinlich außerhalb
   des BABAT-RED-TypeScript-Codes.
5. Falls der Minimal-Runner erfolgreich startet, CI-Schritte
   (`npm ci`, `npx tsc -b`, Unit-Tests, oxlint, Vite-Build,
   `node --check sw.js`) einzeln wieder aufnehmen und den ersten
   echten Fehler auswerten. CI-Gates **nicht** dauerhaft entfernen.

## Verifikation für die Design-PR

Bis der GitHub-Runner korrekt startet, kann Code separat auf einer
vertrauenswürdigen Entwicklungsmaschine mit Node und den Projekt-Dependencies
geprüft werden. **Das ersetzt nicht** die finale GitHub-CI-Freigabe.

```bash
cd app
npm ci
npx tsc -b
npm run test:unit
npm run lint
npm run build
cd ..
node --check sw.js
node tools/e2e/redion-alltag.mjs
```

Nicht behaupten, dass die neuen Tests erfolgreich waren, nur weil ihre
Testdateien im Repository committed wurden.
