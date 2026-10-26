# REDION – Native Touch- und Tastatur-Smoketest

**Stand:** 26. Oktober 2026 · isolierter Test-Fix für BABAT RED.
**Konsolidierung:** Die laufenden Dock-Fix-PRs #548 und #549 bleiben unberührt.
Dieses PR ändert weder Navigation noch Touch-Kit und kann unabhängig davon
bewertet werden.

## Problem der bisherigen Browserprüfung

`tools/e2e/redion-dock.mjs` rief bislang
`locator.dispatchEvent("pointerdown" | "pointermove" | "pointerup")` auf.
Das löst lediglich künstliche DOM-Ereignisse aus und testet **nicht**
zuverlässig den nativen Touch-Event-Pfad:

- implizite Pointer-Capture eines tatsächlichen Touch-Geräts,
- Erzeugung von Pointer- und möglichen Click-Ereignissen durch den Browser,
- Übergabe an Touch-Kit und Redion-Wrapper,
- Fingerfreigabe oberhalb der permanenten unteren Leiste.

Der Testtext behauptete bereits „real screen coordinates“, obwohl die
Eingabe vollständig synthetisch war.

## Umsetzung

Der bestehende Chromium/Playwright-Smoke verwendet jetzt eine DevTools-
Sitzung und `Input.dispatchTouchEvent` für `touchStart`, `touchMove`
und `touchEnd`, mit echten Layout-Koordinaten des Tabs.

Die folgende Interaktionsfolge wird geprüft:

1. Mobiles Dock hat weiterhin **genau fünf** Reiter
   „Heute · Lernen · Wissen · Körper · Mehr“.
2. **Einfacher nativer Tap** auf Wissen öffnet keine Schnellziel-Leiste.
3. **Langes Halten** öffnet keine Schnellziel-Leiste.
4. **Nach-oben-Ziehen** öffnet die passende Leiste des Reiters Wissen.
5. Unterziele sind echte Navigationsziele; es werden höchstens fünf gezeigt.
6. **Freigabe außerhalb eines Zieles** schließt die Leiste.
7. Der gelöschte **mittige Plus-Button** ist weiter nicht vorhanden.
8. Tastatur: fokussierter Wissen-Reiter → Pfeil hoch → Leiste sichtbar;
   Escape schließt. Ein zweites Öffnen → Pfeil rechts → Enter navigiert zum
   Brain/Wissensgraph und verlässt die Leiste.
9. Die Desktop-Palette und die benutzerdefinierte Akzentfarbe werden wie
   bisher im selben Browser-Test überprüft.

Die native Touch-Eingabe ist **Chromium-nativ**, nicht iOS Safari.
Auch ein bestandener Test ersetzt niemals die Freigabe mit
echtem iPhone/VoiceOver/iOS-WebView.

## Ausführen

```sh
cd app
npm ci
npm run build
cd ..
node tools/e2e/redion-dock.mjs
```

Ein Chromium muss auf der Testmaschine installiert sein, entweder unter
einem der vom Projekt erkannten Pfade oder per `CHROME_PATH`.

## Freigabestatus

**Noch kein erfolgreicher Testlauf belegt.** GitHub Actions in diesem Repo
meldet teils Jobs ohne Schrittlogs. Der jüngste grüne Lauf auf `main`
(Run 40349074259) war **Dependabot**, nicht der App-/TypeScript-CI-Job.
PR #548/#549 zu Gestenkollision und Fokus bitte getrennt testen;
dieser Smoke allein repariert keine Produktionsgeste.
