# Touch Kit in BABAT RED

> Reparaturstand 2026-10-30: Der gepinnte Basisstand und die Skill-Dateien bleiben
> unverändert nachweisbar. Sechs explizite lokale Kompatibilitäts-/Korrekturpatches
> sind separat dokumentiert und rückwärts gegen die ursprünglichen Hashes geprüft:
> [TOUCH-KIT-PATCHES.md](TOUCH-KIT-PATCHES.md). Ältere Angaben „unverändert“ unten
> beschreiben den Basis-Snapshot, nicht den aktuell gepatchten Arbeitsbaum.

Stand: 2026-09-27. Nutzerauftrag: das vollständige UI-Kit und seine `SKILL.md`
für den BABAT-RED-Umbau verwenden.

## Herkunft und Umfang

Quelle: [Redurbabat/UI-Kit](https://github.com/Redurbabat/UI-Kit), festgehaltener
Commit `01d4c376c1985e24dc80a512855c45e9108551b0`.

| Lokaler Pfad | Inhalt |
| --- | --- |
| `app/src/touch/` | Vollständiger unveränderter Kit-Ordner: 138 Dateien inklusive Tests und Test-Helfern |
| `.claude/skills/touch-kit/` | Vollständige Skill-Anleitung und beide API-/Token-Referenzen: 3 Dateien |
| `docs/design/UI-KIT-HERKUNFT.md` | Unveränderter Snapshot von Upstream-`HERKUNFT.md` |
| `tools/validators/touch-kit-manifest.json` | Gepinnte Herkunft und SHA-256-Werte aller 142 Snapshot-Dateien |

Das Kit ist damit vollständig lokal verfügbar, **nicht bereits in jedem Modul
aktiviert**. Die erste Produktübernahme betrifft die Einstellungsübersicht und
die Bedienungs-/Einstellungsansicht. Alle vorhandenen Funktionen, Routen und
Speicherhandler bleiben massgeblich. Es entsteht weder eine zweite App noch
eine neue Datenhaltung. Katalogseite, Demo-Daten und die komplette Upstream-App
sind keine BABAT-Runtime-Abhängigkeit.

Vor weiterer UI-Arbeit zuerst `.claude/skills/touch-kit/SKILL.md` vollständig
lesen; die dort verlinkten API-/Token-Referenzen für die verwendeten Bauteile
heranziehen. Der Skill bestimmt Interaktionsqualität und Kit-Verwendung,
erweitert aber keine Berechtigung zum Löschen, Hochladen oder Umgehen von
Datenschutz. Seine beispielhaften Lösch-/Kopierbefehle sind ausdrücklich
**kein** ungeprüft auszuführender Update-Ablauf für dieses Repository.

## Produktanpassung ausserhalb des Kits

`app/src/components/standard/RedTouch.css` ist der BABAT-Adapter. Er ordnet
Kit-Flächen, Typografie und Radien den vorhandenen RED-Tokens zu und begrenzt
Regeln auf `.red-touch-scope.ui-touch-root`. Eine neue globale Designsprache
oder ein automatischer Umbau des geschützten Docks ist nicht Teil dieser Welle.
Kit-Mechanik bleibt im Snapshot; Produktdichte, Farben und Energiesparpolitik
bleiben ausserhalb davon.

Die tatsächliche Verwendung beginnt in
`app/src/apps/settings/overview/SettingsOverview.tsx` und
`app/src/apps/settings/control/RedSettings.tsx`. Die Kit-Komponenten steuern
dort echte vorhandene Funktionen. Weitere Bauteile – beispielsweise
Navigationsstapel, Drag-Sheets oder Liquid Glass – sind verfügbar, aber nicht
allein durch ihre Anwesenheit in BABAT bereits integriert oder abgenommen.

Es kommen keine zusätzlichen npm-Laufzeitabhängigkeiten hinzu: Das Kit nutzt
das vorhandene React 19, TypeScript und CSS. ES-Modul-Importe ermöglichen
Tree-Shaking unbenutzter JavaScript-Exporte durch den bestehenden Bundler.
CSS-Imports können unabhängig davon im Build verbleiben; vollständige
Verfügbarkeit im Quellbaum bedeutet weder vollständige Ausführung noch eine
garantierte Bundle-Grösse. Diese wird am wirklichen Build geprüft.

Für neue Übernahmen gelten zusätzlich zur Skill-Anleitung:

- nur relevante Controls verwenden; keine unbenutzten Demo-Aktionen zeigen;
- mindestens 44 × 44 px Trefffläche, zugängliche Namen, sichtbarer Fokus;
- Bewegung erklärt Auswahl, Druck und Wechsel; keine dauerhafte Dekoration;
- Reduced Motion sowie RED-Minimal-, Animations-Aus- und Energiesparmodus
  respektieren; CSS-Abschaltung allein genügt nicht für künftige JS-Gesten;
- bestehende Daten-, Routing-, Fokus- und Overlay-Verträge beibehalten;
- Light/Dark und reale mobile Breiten prüfen, nicht nur Quellcode lesen.

## Integrität und kontrolliertes Update

```sh
node tools/validators/check-touch-kit.mjs
```

Der Wächter ist rein lesend. Er erkennt geänderte, fehlende und zusätzliche
Dateien in den beiden Vendor-Wurzeln und prüft den Herkunftssnapshot. Für
plattformstabile Git-Checkouts wird ausschliesslich CRLF in LF umgewandelt,
bevor SHA-256 berechnet wird; andere Textänderungen bleiben erkennbar.
Symlinks sind in diesen Snapshots nicht erlaubt. Das Manifest ist ein
Review-/Driftschutz, keine kryptografisch signierte Herkunftsgarantie.

Ein Upgrade erfolgt bewusst:

1. Git-Zustand und Integritätswächter prüfen. Abweichungen zuerst sichern und
   verstehen; weder Vendor noch lokale Produktanpassungen blind überschreiben.
2. Gewünschten Upstream-Commit separat auschecken und Differenz zum bisherigen
   Commit prüfen: API, CSS, Tests, Lizenzen und neue Abhängigkeiten.
3. Kit, Skill und Herkunft gemeinsam aktualisieren. Allgemeine Kit-Fixes
   gehören ins UI-Kit-Repository; lokale Adapter bleiben ausserhalb des Kits.
   Ein Schreiben ins andere Repository braucht den entsprechenden Auftrag.
4. Manifest nur aus dem geprüften Upstream-Stand neu erzeugen, nicht aus einem
   unerklärlich abweichenden lokalen Ordner, um den Wächter wieder grün zu machen.
5. Betroffene Funktionen und Screenshots prüfen; Commit, Umfang und reale
   Testergebnisse hier beziehungsweise in `WOCHE.md` dokumentieren.

## Verifikationsstatus dieser Integration

Diese Dokumentation beschreibt den Integrationsumfang, nicht die Abnahme der
gesamten Anwendung. Build, TypeScript, Lint, Kit-/Produkt-Tests und die
Settings-Browserprüfungen sind bei Erstellung dieser Integrationsnotiz noch
im Abschlusslauf. Ein grüner Hash-Vergleich beweist nur die Unverändertheit
des Snapshots, nicht die korrekte Bedienbarkeit im Produkt. Endergebnisse
werden erst nach abgeschlossenem Lauf in `WOCHE.md` festgehalten.

## Ergänzender Lizenzhinweis: LiquidGlass

Der unveränderte Upstream-Herkunftssnapshot endet mit „keine Code-Übernahme“.
Diese Aussage ist für den hier gepinnten Stand unvollständig:
`app/src/touch/glass/filter.ts` nennt ausdrücklich eine Adaption von
`index.html` (`filterPad`, `filterMarkup`) aus
[ALEXalesha/LiquidGlass](https://github.com/ALEXalesha/LiquidGlass/tree/34d616f).
Der Dateikopf nennt MIT und Copyright 2026 ALEXalesha, verweist für den
Lizenzvolltext aber auf den dort noch nicht ergänzten Herkunftsanhang.

Der Herkunftssnapshot bleibt zur Nachvollziehbarkeit unverändert. Diese
Ergänzung korrigiert die Lücke für BABAT RED. Der Lizenztext wurde gegen die
Upstream-`LICENSE` bei Commit `34d616f` geprüft und gehört zu jeder Weitergabe
dieses übernommenen Codes. Es ist keine pauschale Aussage über sämtliche
Drittmaterialien des Quell-Repositories.

```text
MIT License

Copyright (c) 2026 ALEXalesha

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
