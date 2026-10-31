# Secret-Scan — gezielter Port aus PR #380

Status: auf dem Arbeitsbranch vorbereitet, nicht als grüne Main-Abnahme
freigegeben. Der lokale historische Vollscan ist rot; Details und die
Entscheidung, den alten Schlüssel unverändert zu lassen, stehen im
[Konsolidierungsbericht](../reports/PR-KONSOLIDIERUNG-2026-10-31.md).

Die vorhandene moderne CI bleibt bestehen. Ein eigener lesender Workflow
ergänzt den ursprünglich vorgesehenen Secret-Scan. Er lädt die offizielle
MIT-lizenzierte CLI Gitleaks 8.30.1 mit festem SHA-256-Hash und prüft die
Git-Historie auf dem GitHub-Runner. Kein zusätzlicher Scan-Dienst, kein neues
Konto, keine Lizenzgebühr, kein PR-Kommentar und kein Report-Upload.

Herkunft: [Gitleaks](https://github.com/gitleaks/gitleaks),
[Release v8.30.1](https://github.com/gitleaks/gitleaks/releases/tag/v8.30.1),
[MIT-Lizenz](https://github.com/gitleaks/gitleaks/blob/v8.30.1/LICENSE).
Linux-x64-Archiv: SHA-256
`551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb`.
Die ausführbare CLI wird nicht ins Repository eingecheckt.

`--redact=100` redigiert erkannte Geheimnisse in der Ausgabe. Bei einem echten
Fund nicht den Schlüssel in PR/Chat kopieren: zuerst verantwortliche Person
informieren und den Schlüssel beim Anbieter widerrufen/erneuern. Historie nicht
eigenmächtig umschreiben. Keine pauschalen Allowlist-Ausnahmen ergänzen, um einen
Scan grün zu machen. Ein grüner Scan ist keine Garantie gegen alle Geheimnisse.

Die alte Gitleaks-Action aus dem Juli-PR wird nicht unverändert eingebaut:
Laufzeit und Lizenz haben sich verändert. Die eigenständige CLI hält diese
Integration klein und ohne zusätzliche Konto-Anforderungen. Verfügbare
GitHub-Actions-Minuten/Abrechnung bleiben Voraussetzung; die aktuell gemeldete
Account-Sperre wird durch diesen Workflow nicht aufgehoben.

Die sechs alten Wissens-/Infrastruktur-Dokumente aus PR #380 sind unter
`docs/archiv/pr-380/` erhalten. Ihre Vorschläge überschreiben weder heutige
Architektur noch Datenschutzregeln und sind keine aktiven Agent-Anweisungen.
