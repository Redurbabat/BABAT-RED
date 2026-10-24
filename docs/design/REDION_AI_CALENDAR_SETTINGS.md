# BABAT RED × Redion – KI/JARVIS, Kalender und Einstellungen

Stand: 24. Oktober 2026 · nächste Web-/iPhone-Designwelle.

## Leitidee

Eine gemeinsame React-Anwendung, zwei hochwertige Bedienoberflächen:
- **iPhone:** kompaktes Redion-Dock ohne mittigen schwebenden Plus-Button,
  große berührbare Bedienelemente, einspaltige Übersichten und Safe Areas.
- **Website:** dichte, mehrspaltige Arbeitsbereiche mit erhaltenen Detailansichten.
- **Farben:** ausschließlich die vorhandenen RED-Tokens; Benutzer können
  globale Akzentfarbe oder individuelle Bereichsfarben wählen.

Die Datenmodelle, Agenten-Konfiguration, Cloud-Einwilligungen, Kalendertermine
und persönlichen Einstellungen werden durch diese Designwelle **nicht** geändert.

## KI / JARVIS / Council

- Die bisherige `WowOverview` ist weiterhin über **Raumansicht** verfügbar.
- Die neue Standardansicht ist `RedPage appearance="premium"` mit Status der
  vorhandenen Agenten, wichtigen Hinweisen, bestehendem CEO-Briefing und
  Direktzugriff auf RED AI, Rat, MAX, Conductor und Trust.
- **Agenten konfigurieren** bleibt als ausklappbare Sektion enthalten.
- Dringliche Agentenhinweise navigieren zu den vorhandenen Zielmodulen,
  ohne im Hintergrund eigenständig Aufgaben zu ändern oder sensible Daten
  an zusätzliche Dienste zu senden.
- Der neue Stil benutzt `CouncilPremium.css` und die zentrale Farbwahl.

## Kalender

- Bestehender `KalenderView` und alle Event-Services bleiben die einzige
  Quelle für Terminbearbeitung, Wiederholungen, Imports und Exports.
- Eine zusätzliche Klasse `redion-calendar` lädt eine eigene CSS-Schicht:
  moderne Graphit-/Glasflächen, klarere Kopfzeilen, visuelle Signale,
  Farb-Tokens und gut zugängliche Bedienelemente in Werkzeugleiste und Übersicht.
- Weder Monatszellen noch Zeit-Drag-Elemente werden global auf 44px Mindesthöhe
  gezwungen: deren dichte Interaktion muss unverändert bleiben.
- Die kalenderinternen Termin-Hinzufügen-Buttons bleiben erhalten. Entfernt
  wurde der separate mittige **globale** Plus-Button im Dock.
- Light/Dark und reduzierter Bewegungsmodus werden berücksichtigt.

## Einstellungen

- Bestehende `SettingsOverview` verwendet nun dieselbe Premium-Kopfzeile wie
  Lernen, Wissen, Finanzen, Projekte und Dokumente.
- Profil, Sicherungsstatus, wichtige Einstellungen, Schutzbereich und
  Raumansicht bleiben erreichbar.
- Das bestehende Touch-Kit wird nicht verändert; die Oberflächen binden
  `--ui-color-accent` lokal an die zentrale BABAT-RED-Akzentfarbe.
- Sicherheitsrelevante Optionen, Cloud-Sync, Tresor und Backup-Mechanismen
  bleiben unangetastet.

## Dateien

- `app/src/apps/ai/overview/CouncilOverview.tsx`
- `app/src/apps/ai/overview/CouncilPremium.css`
- `app/src/apps/projects/kalender/components/KalenderView.tsx`
- `app/src/apps/projects/kalender/components/CalendarPremium.css`
- `app/src/apps/settings/overview/SettingsOverview.tsx`
- `app/src/apps/settings/overview/SettingsOverview.css`
- `tools/e2e/redion-ai-calendar-settings.mjs`

## Abnahme vor Merge

```sh
cd app
npm ci
npx tsc -b
npm run lint
npm run test:unit
npm run build
cd ..
node tools/e2e/redion-ai-calendar-settings.mjs
node tools/e2e/redion-premium-workspaces.mjs
node tools/e2e/redion-dock.mjs
node tools/validators/check-structure.mjs
node tools/validators/check-touch-kit.mjs
```

Auf echtem iPhone (Safari und später iOS-WebView) zusätzlich überprüfen:
Dock, Safe Area, Kalender-Zeitinteraktionen, Bildschirmtastatur, VoiceOver,
persönliche Akzentfarben, dunkles/helles Design und Fokus-Rückkehr.

**Status:** Die Änderungen und der Test sind committed. Kein erfolgreicher
vollständiger Build und keine Geräteabnahme wurden bislang in dieser Sitzung
nachgewiesen. Die GitHub-CI meldete schon vor dieser Designwelle Fehler;
deren technische Ursache sollte getrennt untersucht werden.
