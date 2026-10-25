# BABAT RED × Redion – Werkzeuge und Universe

**Stand:** 25. Oktober 2026 · Designwelle nach PR #543.

## Ziel

BABAT RED ist eine React-Webanwendung, die auch im mobilen/iPhone-Kontext
funktioniert. Die Startseiten von **Werkzeuge** und **RED Universe** erhalten
dieselbe ruhige Premium-Sprache wie Lernen, Gesundheit, Projekte und Finanzen.
Die bereits existierenden räumlichen Ansichten werden nicht abgeschafft.

- **Standard:** `RedPage appearance="premium"`, schnelle Arbeitswege,
  lesbare Kennzahlen, Tokenfarben und Karten mit mindestens 44px Touchzielen.
- **Raumansicht:** Bestehendes `WowOverview` bleibt per Button erreichbar,
  mit einem direkten Rückweg zur Standardansicht.
- **Farben:** Globale oder bereichsspezifische Akzentfarbe kommt aus den
  vorhandenen `--red-*`-Designrollen; kein neues Theme-Subsystem.
- **iPhone/Website:** Eine Codebasis, mobile einspaltige / größere
  Desktop-Raster, Safe-Area für das Redion-Dock, reduzierter Bewegungsmodus.
  Der vorher entfernte mittige Plus-Button bleibt entfernt.

## Werkzeuge

Die neue Übersicht bietet Direktzugang zu Workshop, RED Code, Engineer,
Electric, Robotics, Home 3D, Sidecars und Web Agent. Alle Links navigieren
zu bestehenden Modulen; Sidecars, IDE-Berechtigungen und Dienste sind
unverändert.

### Wichtige Statuskorrektur

`window.isSecureContext` bedeutet **nur**, dass der Browser einen sicheren
Kontext (typischerweise HTTPS/localhost) verwendet. Das ist **kein** Nachweis,
dass der RED-Bridge-Server installiert, aktiv, autorisiert oder verbunden ist.
Deshalb heisst die Statusanzeige jetzt **Sicherer Browserkontext** bzw.
**Eingeschränkter Browserkontext**, und verweist zur eigentlichen
Bridge-Prüfung auf die Sidecars.

## RED Universe

Die neue Übersicht nutzt bereits vorhandene Daten:
- Nicht als Vorlage markierte RED-OS-Notizen,
- aktive Ziele,
- Summe aus Notizen, Dokumenten und Kontakten als lokale Datensätze.

Die Anzeige behauptet **nicht**, dass jeder Datensatz tatsächlich graphisch
verknüpft oder mit einem Dienst synchronisiert ist.

Acht echte Ziele bleiben erreichbar: Universe, Connected, Digital Twin,
Space, Earth, Ocean, Realm und RED City. Alle 3D-Szenen, Renderer,
Szenendaten und Editor-Funktionen bleiben unverändert.

## Dateien

- `app/src/app/RedOsSpaceDashboards.tsx` – beide Standardübersichten mit
  erhaltener räumlicher `WowOverview`.
- `app/src/app/shell/red-tools-universe-premium.css` – nur domänenspezifische
  Styles, keine globalen Theme- oder Touch-Kit-Overrides.
- `tools/e2e/redion-tools-universe.mjs` – visuelle Browser-Smokes für
  320/390/1440 px, Dark/Light, Safe-Area, wichtige Navigationsziele,
  Statusanzeige und Raumansicht.
- `docs/design/REDION_TOOLS_UNIVERSE.md` – Abnahme und Datenintegrität.

## Datenintegrität

Kein Löschen von Nutzerdateien, keine neue Datenbank oder Migration, keine
Änderung an KI-Freigaben oder Cloud-Sync. Keine neuen externen Libraries und
keine Änderungen am eingebauten `app/src/touch/`.

## Abnahmekriterien

```sh
cd app
npm ci
npx tsc -b
npm run lint
npm run test:unit
npm run build
cd ..
node tools/e2e/redion-tools-universe.mjs
node tools/e2e/redion-dock.mjs
node tools/validators/check-structure.mjs
node tools/validators/check-touch-kit.mjs
```

Zusätzlich manuell auf echtem iPhone (Safari und später iOS-WebView):
VoiceOver, Seitenwechsel, Fokus, Touch-Ziele, Light/Dark, benutzerdefinierte
Akzentfarbe, Realm/3D-Performance, Offline-Fallback und Safe-Area testen.

**Status:** Quellen, Styles und Browser-Smoke sind im Feature-Branch.
Ein erfolgreicher vollständiger Build und eine echte iPhone-Abnahme liegen
noch nicht vor. Die CI auf `main` meldete schon vor dieser Änderung Fehler;
ein fehlgeschlagener Status ohne vollständige Logs lässt die Ursache offen.
Vor Merge technische und visuelle Verifikation durchführen.
