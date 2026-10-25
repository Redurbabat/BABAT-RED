# BABAT RED – Redion-Dock: schnelle Hochziehgeste und Tastaturfokus

Stand: 25. Oktober 2026. Isolierte Nachbesserung nach dem gemergten Alltag-PR #547.

## Gefundener Fehler: animierte Trefferflächen

Das zweite Dock erscheint nur bei einer eindeutigen Hochziehbewegung.
Sein Einflug verwendet per CSS `transform: translateY(...) scale(.96)`.
Die bisherige Auswahl nutzte `getBoundingClientRect()` jedes Unterziels.
Während der ersten etwa 180 ms ist diese Rechteckgröße **animiert**.
Ein schneller Finger kann dadurch ein anderes Ziel als das unter seiner
gedachten, endgültigen Spalte liegende aktivieren.

**Behebung:** Die Klickzielerkennung liest nach dem Öffnen die stabilen
`offsetLeft`, `offsetTop`, `offsetWidth` und `offsetHeight` der
Unterziele relativ zum positionierten Dock-/Shelf-Container. Diese
Layoutwerte werden nicht von der CSS-Einflugtransformation verändert.
Wo keine echten Layoutmaße verfügbar sind (z. B. in einer virtuellen
Testumgebung), verwendet die Komponente weiterhin `getBoundingClientRect()`
als Fallback.

Die sichtbaren Schaltflächen und ihre Größe werden nicht verändert.
Eine freie Geste über die Leiste navigiert wie zuvor auf die darunter
liegende echte Zielroute – niemals auf einen kopierten Datenbestand.
Normales Tippen bleibt direkter Hauptbereichswechsel. Seitliches Ziehen
gehört weiterhin dem bestehenden Touch-Kit.

## Tastatur und Screenreader

Vor dem Öffnen per `Pfeil nach oben` merkt sich das Dock den **wirklich
fokussierten Reiter**. `Escape` schließt das Kontextmenü und fokussiert
diesen Reiter wieder; zuvor wurde ungeachtet des Ausgangs stets der
aktive Hauptreiter fokussiert.

Bei einer Auswahl per Enter/Space auf einer der Menütasten wird der
Fokus ebenfalls zum ursprünglichen Reiter zurückgeführt, nachdem
das Kontextmenü entfernt wurde. Dieser Schritt wird nur bei per
Tastatur geöffneten Menüs ausgeführt, nicht bei einer normalen
Fingerinteraktion.

## Tests

- `app/src/app/shell/RedionMobileDock.test.tsx`:
  - Ein schneller Hochziehvorgang, bei dem die animierten Rechtecke
    absichtlich **einen anderen** Menüeintrag treffen als das feste Layout.
    Erwartet wird genau **eine** Navigation zum festen Ziel.
  - `Escape` aus dem Menü fokussiert auch dann wieder den ursprünglich
    verwendeten Reiter, wenn dieser nicht aktiv war.
  - Die bestehenden Tests für Tap, Long-Press, seitliches Ziehen und
    die fünffache Navigation bleiben erhalten.

```bash
cd app
npm ci
npx tsc -b
npm run test:unit -- src/app/shell/RedionMobileDock.test.tsx
npm run lint
npm run build
cd ..
node tools/e2e/redion-dock.mjs
```

### iPhone-Abnahme

Auf Safari/iPhone und iOS-WebView testen:
1. Finger vom unteren Reiter schnell nach oben und über die obere
   Leiste bewegen; vor Ende der Einfluganimation loslassen.
2. Mehrmals aus jeder der fünf Hauptgruppen prüfen – exakt das
   berührte Ziel, keine Doppel-Navigation.
3. Gewöhnliches Tippen und seitliches Ziehen weiter prüfen.
4. Hardwaretastatur: unselektierten Reiter fokussieren, Pfeil hoch,
   Escape – Fokus kehrt dorthin zurück; Menüeintrag per Enter wählen.
5. Reduced Motion, VoiceOver, 320px und Safe Area kontrollieren.

**Status:** Code und Regressionstests sind geschrieben. Da der
GitHub-hosted Bare-Runner bereits ohne Checkout/Node-Setup keine
ausführbaren Steps bekommt (Dokumentation aus PR #545), wurde
hier **kein** erfolgreicher kompletter CI-/iPhone-Lauf nachgewiesen.
Den Pull Request vor technischer Abnahme nicht mergen.
