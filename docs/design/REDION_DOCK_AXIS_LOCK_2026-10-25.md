# Redion-Dock – Gestenrichtung und Bedienung nach schneller Fingerbewegung

Stand: 25. Oktober 2026. Nachbesserung der vorhandenen mobilen Dock-Implementierung.

## Gefundener Konflikt

Das Touch-Kit (`app/src/touch/navigation/TabBar.tsx`) sperrt eine
Bewegung mit `lockAxis(dx, dy, slopFor(pointerType))` auf **x** oder **y**,
sobald die anfängliche Fingerbewegung deutlich genug ist.

Das darüberliegende `RedionMobileDock` hatte zuvor lediglich den **aktuellen
Gesamtwinkel** von Fingerstart zu Fingerposition betrachtet. Dadurch konnte
eine ursprünglich seitlich begonnene TabBar-Bewegung nach einem späteren
Aufwärtsschwenk noch die Schnellziel-Leiste öffnen. Das widersprach der
Bedienregel »Hauptreiter seitlich, Schnellziele nach oben« und konnte zu
überlappenden Gesten führen.

## Korrektur

- Beide Ebenen verwenden die **gleiche bestehende Gestenfunktion**.
- Ein Finger, der zuerst als horizontale Bewegung erkannt wurde, darf das
  obere Schnellziel-Menü während desselben Zeigers nicht mehr öffnen.
- Eine zuerst vertikale Bewegung darf nach dem Mindestweg von 20px die
  Schnellziel-Leiste öffnen.
- Tippen, langes Halten und Tastatur-Pfeilbedienung bleiben unverändert.
- Bei `pointerup` muss Touch-Kits `usePress` den Loslass-Event erhalten,
  damit das gedrückte Material sichtbar zurückgesetzt wird.
- Der synthetische Touch-Klick unmittelbar nach einem Swipe wird weiterhin
  abgefangen. **Tastatur- und assistive Klicks mit `detail=0` dürfen dabei
  nicht blockiert werden.**
- Abbruch, Loslassen außerhalb eines Schnellziels und Vorwärtsnavigation
  sollen die obere Leiste schließen. Kein neuer `+`-Button.

## Testabdeckung

In `app/src/app/shell/RedionMobileDock.test.tsx` sind Regressionen für
folgende Szenarien ergänzt:

1. Seitenbewegung, danach starke Aufwärtsbewegung desselben Fingers;
   kein oberes Menü.
2. Aufwärtsgeste, dann `pointercancel`; kein Navigationsaufruf.
3. Aufwärtsgeste, Loslassen außerhalb der Menütrefferfläche; kein
   Navigationsaufruf, `data-pressed` wird zurückgesetzt.
4. Schnelle Tastatur-/Screenreader-Aktivierung nach einer Touch-Geste;
   die aktive Seite lässt sich weiter erreichen.

Die bestehenden Tests für Tippen, Touch-Kit-Horizontalbewegung,
vertikale Zielwahl und ArrowUp bleiben unverändert.

## GitHub-Actions-Status (getrennt von diesem Fix)

Der bereits in `main` vorhandene minimale Workflow `CI Runner Diagnose`
scheiterte in den Runs [40171320946](https://github.com/Redurbabat/BABAT-RED/actions/runs/40171320946)
und [40171243649](https://github.com/Redurbabat/BABAT-RED/actions/runs/40171243649)
**in allen drei Jobs vor der ersten dokumentierten Step-Ausführung**,
darunter ein Job mit nur `echo` und ohne `checkout`.

Das spricht stark für ein **Runner-/Kontoumgebungsproblem vor dem App-Build**.
Die genaue Ursache (Policy, Kontolimit, Scheduling usw.) ist ohne
zugängliche Check-Annotations nicht gesichert. Die Build- und Test-Gates
dürfen deshalb nicht abgeschaltet werden.

## Abnahme vor Merge

```bash
cd app
npm ci
npx tsc -b
npm run test:unit -- src/app/shell/RedionMobileDock.test.tsx src/app/shell/redionDockModel.test.ts
npm run lint
npm run build
cd ..
node tools/e2e/redion-dock.mjs
node tools/e2e/mobile-2031.mjs
```

Danach auf echtem iPhone / Safari prüfen:
- Seitlich → hoch → loslassen: nur Seitenbewegung, kein zweites Dock.
- Direkt hoch → oben seitlich → loslassen: ein Schnellziel, einmalige Navigation.
- Hoch → abbrechen: kein neues Ziel.
- Direktes Tippen und VoiceOver-Aktivierung auch nach einer gerade
  beendeten Geste; keine klebenden Press-Animationen.
- Safe-Area, Dark/Light, frei gewählte Akzentfarbe und reduzierte Bewegung.

**Status:** Quellcode und Regressionstests committed, aber weder ein
erfolgreicher vollständiger Build noch reale iPhone-Tests wurden hier
nachgewiesen. Merge erst nach Verifikation.
