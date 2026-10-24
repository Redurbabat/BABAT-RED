# BABAT RED – Premium-Flächen für Gesundheit, Lernen und Wissen

Stand: 24.10.2026 · Redion-Designwelle nach dem gemergten Dock-/Plus-Redesign.

## Ziel

Das bestehende RED-Designsystem bekommt eine **optionale** hochwertige Seitenoberfläche, statt für jedes Modul eine neue visuelle Sprache zu erfinden. Farben stammen weiterhin vollständig aus den vom Benutzer gewählten Tokens (z. B. Rot, Blau, Türkis, eigene Farbe und Bereiche-Mix). iPhone und Web verwenden dieselbe React-Implementierung mit responsivem Layout.

### In dieser Welle

- **RED Page:** Neues Opt-in `appearance="premium"` mit einheitlicher Kopfzeile, ruhigen Karten und konsistenten Abständen. `appearance="standard"` bleibt Default für alle über 200 weiteren Ansichten.
- **Lernen:** Die normale Lernübersicht verwendet die neue Premium-Kopfzeile. Lernkarten, FSRS, Heatmap, Filter und der optional erreichbare räumliche Modus bleiben vorhanden.
- **Wissen/Brain:** Premium-Kopfzeile und Akzent-Tokens; Notizen, Wissensgraph, Erfassung, Verknüpfungen und Vault-Funktionen bleiben unverändert.
- **Gesundheit:** Alter dekorativer Aurora-Hintergrund entfernt. Sieben Gesundheitskarten verwenden keine hellgrauen Inline-Rahmen mehr, sondern Dark-/Light-Mode-fähige `red-health-panel`-Oberflächen. Die Ansichtswahl **Erfassen ↔ Tabelle**, Formulare, Medikamente, Gewichts-, Schlaf- und Blutdruckdaten bleiben erhalten.
- **Responsivität:** iPhone-Dock-Safe-Area, schmale Formularfelder, 44px+ Bedienelemente und `prefers-reduced-motion`.

### Dateiübersicht

| Datei | Zweck |
| --- | --- |
| `app/src/components/standard/RedPage.tsx` | Opt-in-Prop und semantische Seitenstruktur |
| `app/src/components/standard/RedPage.css` | gemeinsame Premium-Tokens und responsive Flächen |
| `app/src/apps/brain/overview/BrainOsOverview.tsx` | Premium in Wissen |
| `app/src/apps/learning/overview/LearningOsOverview.tsx` | Premium in Lernen |
| `app/src/apps/health/gesundheit/components/GesundheitView.tsx` | Aurora/Hardcoded-Hellrahmen entfernen |
| `app/src/apps/health/gesundheit/components/GesundheitPremium.css` | einheitliche Gesundheitsansicht |
| `app/src/components/standard/RedPage.test.tsx` | Standard vs. Premium serverseitig testen |
| `tools/e2e/redion-domain-surfaces.mjs` | Browser-/Layout-Smoke an 320/390/1440px |

## Daten und Datenschutz

Keine Schema-Migration. Keine Änderungen an bestehenden Gesundheits- oder Wissensdaten, Auswertungsformeln, Kernservices oder Cloud-Sync. Eigene Domain-Akzente bleiben von der bestehende Farbverwaltung gesteuert. „Premium“ ist nur Darstellung; kein neuer Modus, der in der Datenbank gespeichert werden muss.

## Vor Merge prüfen

```sh
cd app
npm ci
npx tsc -b
npm run lint
npm run test:unit
npm run build
cd ..
node tools/e2e/redion-domain-surfaces.mjs
node tools/e2e/redion-dock.mjs
node tools/validators/check-structure.mjs
node tools/validators/check-touch-kit.mjs
```

Abnahme auf echtem iPhone (Safari und später Capacitor-WebView), Desktop und Light/Dark/Farben-Mix:
- Kein horizontaler Überlauf oder überdecktes Formular bei 320px.
- Gleiche echten Werte, identische Speicheraktionen und History.
- Lern- und Wissensfunktionen sowie alle zehn Schnell-Erfassungsarten weiterhin erreichbar.
- Browser-/Tastaturfokus und VoiceOver-Beschriftungen erhalten.

**Stand:** Quellcode und Tests committed. Der vollständige Build, E2E-Lauf und die reale iOS-Prüfung wurden in dieser Sitzung nicht erfolgreich nachgewiesen. Vor Freigabe separat verifizieren.
