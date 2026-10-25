# RED CI – Jobs scheitern vor dem ersten Schritt

**Stand:** 25. Oktober 2026  
**Repository:** `Redurbabat/BABAT-RED`  
**Betroffen:** GitHub Actions auf `main` und mehrere Pull Requests.

## Verifizierte Fakten

- Beispiel: [CI-Lauf 40170835737](https://github.com/Redurbabat/BABAT-RED/actions/runs/40170835737), Commit `5f910d07accc345ce09642f91083d62a7820161b`.
- **Versuch 1 und Wiederholung (Attempt 2)** scheiterten.
- Beide Jobs (`tsc + unit + oxlint + build (app/)` und `Syntax-Check Grabstein-Worker (sw.js)`) melden `failure`, **ohne einen einzigen ausgeführten Step**.
- Beide Jobs endeten binnen weniger Sekunden. Selbst `actions/checkout` oder `node --check sw.js` wurde nicht ausgeführt.
- Check-Run-Metadaten zeigen je zwei **Annotations**, aber der verfügbare GitHub-Connector gibt deren Inhalte nicht frei.
- Der Abruf der Job-Logdatei liefert `BlobNotFound`. Es ist keine nachvollziehbare Compiler-, Test-, Worker- oder Lint-Fehlermeldung verfügbar.
- Eine unabhängige Cloudflare-Pages-Bereitstellung für denselben Commit meldete Erfolg; das bestätigt **nicht**, dass TypeScript-/Unit-/E2E-Tests erfolgreich waren.

Daraus folgt: Das derzeit rote CI-Ergebnis **beweist keinen Fehler in der App**.
Es beweist aber genauso wenig, dass die App fehlerfrei ist.

## Ergebnis des tatsächlichen Minimaltests

Auch der reine Diagnose-Workflow ist beim Pull Request **gescheitert**:

- [CI Runner Diagnose – Lauf 40171243649](https://github.com/Redurbabat/BABAT-RED/actions/runs/40171243649)
- `01 Runner startet ohne Actions`: `failure`, **0 ausgeführte Steps**.
- `02 Checkout initialisiert`: `failure`, **0 ausgeführte Steps**.
- `03 Node-Setup initialisiert`: `failure`, **0 ausgeführte Steps**.

Der erste Job benötigt **keine einzige Action, keinen Repository-Checkout und
keinen App-Code**. Dass er ebenso sofort scheitert, ist starke Evidenz, dass
aktuell **keine nutzbare GitHub-Hosted-Runner-Ausführung zustande kommt**.

Der konkrete Grund bleibt ohne die GitHub-Annotations im UI unbekannt:
möglich sind z. B. ein Actions-Abrechnungs-/Budget-Block, eine Konto- oder
Repository-Berechtigungssperre oder ein Runner-Provisioning-Problem.
Nicht voreilig die TypeScript-/SW-/Node-Dateien als Ursache verändern.

## Reproduzierbare Isolation: drei Minimaljobs

Die neue Datei `.github/workflows/ci-runner-probe.yml` enthält drei isolierte Prüfungen:

1. **Bare Runner**: Nur Bash/Node, kein Checkout, kein npm install, keine externen Actions.
2. **Checkout**: `actions/checkout@v7`, Prüfung auf `ci.yml` und `sw.js`.
3. **Node Setup**: Checkout + `actions/setup-node@v7` für Node 22.

Der Diagnosetest wird beim Pull Request mit Änderung seiner Workflow-Datei und über `workflow_dispatch` ausgelöst. Keine Secrets, keine Schreibberechtigungen, kein Deploy, kein Datenzugriff.

### Testergebnisse interpretieren

| Beobachtung | Interpretation |
| --- | --- |
| Alle drei Jobs vor dem ersten Step rot | Ursache bei Runner-Zuteilung, Account-/Repository-Policy, Actions-Abrechnung oder Workflow-Initialisierung vermuten; nicht App-Code ändern |
| Bare Runner grün, Checkout rot | Checkout-Action, Netz-/Token-Policy oder Action-Zugriff prüfen |
| Checkout grün, Node Setup rot | Node-Action, npm-Cache-/Lockfilepfad, Runner-/Action-Version überprüfen |
| Alle drei grün, Haupt-CI rot | Erst dann `npm ci`, TypeScript, Tests und Build einzeln diagnostizieren |

## Was der Repository-Inhaber in GitHub prüfen kann

1. **Actions → [Lauf 40170835737](https://github.com/Redurbabat/BABAT-RED/actions/runs/40170835737)** → fehlgeschlagenen Job öffnen und den **Annotations-/Fehlertext über dem Job** lesen. Dieser Hinweis fehlt in der verfügbaren Connector-Ausgabe.
2. **Settings → Billing & licensing / Billing and plans → Actions / Budgets**: Zahlungsmethode, fehlgeschlagene Zahlungen, Actions-Minuten, Guthaben und die Option, bei Budgetüberschreitung zu stoppen, prüfen. Besonders bei einem privaten Repository können Berechtigungs-/Abrechnungsprobleme die Runner-Zuteilung verhindern. **Das ist eine Hypothese, keine bestätigte Kontodiagnose.**
3. **Settings → Actions → General**: Actions ist aktiviert; Actions-/Workflow-Berechtigungen und eventuelle Sperren für verwendete Actions prüfen.
4. Bei weiterhin leerem Runner-Log einen [GitHub-Supportfall](https://support.github.com/) mit Lauf-ID, Commit, Versuchszahl und dem exakten Job-Annotationstext eröffnen.
5. Nach erfolgreichem Runner-Start den Hauptworkflow erneut ausführen; erst nach grünen `tsc`-/Unit-/Lint-/Build-/Browserchecks Pull Requests freigeben.

GitHub referenziert Actions-Abrechnung selbst als möglichen Grund für blockierte Runner: https://docs.github.com/en/actions/how-tos/troubleshoot-workflows

**Wichtig:** `actions/checkout@v7` und `actions/setup-node@v7` sind derzeit dokumentierte unterstützte Versionen. Ein blindes Downgrade wurde deshalb vermieden:
https://github.com/actions/checkout
https://github.com/actions/setup-node

## Unabhängige lokale Prüfung

Die folgenden Befehle können auf einem Rechner mit Node 22, npm und einem vollständigen Repository-Checkout ausgeführt werden, selbst wenn GitHub-Hosted-Runner nicht starten:

```sh
node --check sw.js
cd app
npm ci
npx tsc -b
npm run test:unit
npx oxlint src
npm run build
```

Anschließend im Repo-Stamm die vorhandenen Browser- und Strukturvalidatoren einzeln starten. Ein erfolgreicher Cloudflare-Deploy ersetzt diese Tests nicht.

## Nicht verändern

- Keine Deaktivierung/Entfernung der bestehenden CI-Quality-Gates.
- Keine pauschalen `continue-on-error: true` für Tests oder Builds.
- Keine Änderungen an Nutzerdaten, Sync, Datenbank oder Secrets.
- Nicht behaupten, GitHub-Billing sei definitiv die Ursache, bevor die Job-Annotation oder Support es bestätigt.
