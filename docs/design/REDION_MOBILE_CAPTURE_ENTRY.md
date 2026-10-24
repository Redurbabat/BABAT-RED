# BABAT RED – Mobile Plus entfernen, Erfassen bleibt erreichbar

Stand: 24. Oktober 2026 · Design-/Bedienwelle

## Gewünschte Änderung

Der bisher mittig über dem unteren iPhone-Dock schwebende runde **Plus-Button** wird vollständig aus dem React-Rendering entfernt. Er wird **nicht** nur per CSS ausgeblendet: Der Mobile-Trigger `trigger("floating")` und seine eigenen Styles sind entfernt.

**Die Schnellerfassung wird ausdrücklich nicht gelöscht.** Im mobilen Web und in der iOS-WebView führt der bestehende Redion-Dock-Reiter **Mehr → Erfassen** in dasselbe Bottom Sheet für Aufgabe, Notiz, Termin, Ausgabe, Wasser, Workout und die weiteren Erfassungsarten. Die sichtbare Schnellaktion nutzt das Stiftsymbol statt eines neuen schwebenden Plus-Buttons.

Auf Desktop bleibt der bisherige Auslöser in der Topbar. Globales Strg/⌘ K und interne Aktionen (JARVIS-/Shell-`openQuickCapture`-Event) rufen weiterhin denselben Capture-Service auf; Validierung, Speicherung, Berechtigungen und Datenmodell sind unverändert.

## Anbindung

- `app/src/app/shell/RedQuickCapture.tsx`: Nur den mobilen Floating-Auslöser entfernt.
- `app/src/app/shell/red-quick-capture.css`: Unbenutzte Floating-Styles entfernt, bestehendes Capture-Sheet an das Redion-Farbsystem angepasst.
- `app/src/app/shell/RedAppBibliothek.tsx`: Stift-Button „Erfassen“ als sechste Aktion der bisherigen fünf Schnellzugriffe; verwendet `openQuickCapture()` statt duplizierter Formularlogik.
- `app/src/app/shell/red-app-bibliothek.css`: sechs Spalten auf breiten Flächen, **3 × 2** auf kleinen iPhones.
- `app/src/app/shell/shellSlots.ts`: veralteten Kommentar zur mobilen Bedienung berichtigt.

Nach der Auswahl wird die Bibliothek geschlossen. Vor dem Öffnen des Capture-Sheets wird der Fokus auf den persistenten aktiven Redion-Reiter zurückgestellt, damit das bestehende Focus-Trap den Fokus nach dem Schließen nicht zu einem bereits ausgehängten Bibliotheksbutton zurückgeben muss.

## Abnahme

Betroffene Browser-/E2E-Tests wurden auf die neue Interaktion aktualisiert:

- `tools/e2e/mobile-2031.mjs`: kein mittiger Plus-Button, Erfassung über Mehr, alle 10 Aktionen und echte lokale Speicherung.
- `tools/e2e/ux-redesign.mjs`: auf Mobile kein Plus; Capture über die Bibliothek öffnet und schließt korrekt.
- `tools/e2e/quiet-command-capture.mjs`: Desktop weiterhin Topbar; Mobile über Mehr, Capture-Eingabeverhalten, animierte und ruhige Modi, Fokus-Rückkehr.
- `tools/e2e/redion-library-search.mjs`: sechs Quick Paths, Capture-Sheet, Suche und Navigation.

```sh
cd app
npx tsc -b
npm run lint
npm run test:unit
npm run build
cd ..
node tools/e2e/mobile-2031.mjs
node tools/e2e/quiet-command-capture.mjs
node tools/e2e/redion-library-search.mjs
node tools/e2e/ux-redesign.mjs
node tools/validators/check-structure.mjs
node tools/validators/check-touch-kit.mjs
```

**Status vor Merge:** Änderungen und aktualisierte Tests sind im Entwicklungsbranch; ein erfolgreicher kompletter Build sowie eine Prüfung auf echtem iPhone sind noch nicht nachgewiesen. Es wurde kein Nutzerkonto, keine Datenbank und keine Cloud-Funktion verändert. Nicht ohne erfolgreiche Verifikation mergen.
