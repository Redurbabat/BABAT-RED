# BABAT RED × Redion – Dock, Navigation und Designfarben

**Stand:** 24. Oktober 2026 · Draft-Implementierung in PR #536

## Ziel

**Eine React-Codebasis, zwei hochwertige Oberflächen:**
- iPhone / mobile Web: schwebendes Redion-ähnliches Glas-Dock mit genau fünf Hauptwegen, horizontaler Touch-Kit-Feder und einer kontextabhängigen Leiste beim **Hochziehen**.
- Desktop-Web: aus Einstellungen wählbare Sidebar, Mac-/Tesla-Dock oder App-Grid.
- Farben: ein persönlicher Akzent für die ganze App **oder** frei einstellbare Farben je bestehender Domäne.

Das ist ein eigenständiges BABAT-RED-Design, keine 1:1-Kopie von Redions JavaScript-Shell. Bestehende Routen, Daten und Module bleiben erhalten.

## Navigation

Die **einzige** Liste der Hauptwege und Unterziele ist `app/src/app/shell/quietAreas.ts`.
`redionDockModel.ts` kürzt je Weg auf fünf schnelle Ziele. Alle weiteren Inhalte sind weiterhin via Bereichs-Navigation, Suche, Bibliothek und Deep Links erreichbar.

| Dock | Erste Ziele im Hochziehmenü |
| --- | --- |
| Heute | Tagesübersicht, Kalender, Aufgaben, Plan, Rückblick |
| Lernen | Überblick, heute fällig, Schule, Elektriker, Sprachen |
| Wissen | Notizen, Brain, Dokumente, PDF, Projekte |
| Körper | Überblick, Fitness, Gym, Körperwerte, Ernährung |
| Mehr | Finanzen, Universe, KI, Werkzeuge, Einstellungen |

Die vollständige `QUIET_AREAS`-Registry entscheidet über die tatsächlich existierenden Routen. Änderungen an Tabs sollen nur dort erfolgen.

### Bedienregeln

1. **Tippen:** Ein Hauptbereich öffnet sofort, ohne die Schnellziele zu zeigen.
2. **Seitlich ziehen:** Das Touch-Kit lässt die Auswahlfeder dem Finger folgen und zum nächsten Reiter einrasten.
3. **Vertikal hochziehen:** Erst nach mehr als 20 px eindeutig vertikaler Bewegung öffnet die obere Glasleiste. Reines Gedrückthalten und seitliches Wischen öffnen sie nicht.
4. **Loslassen:** Steht der Finger auf einem oberen Ziel, wird dessen bestehende Route gewählt; sonst schliesst sich die Leiste.
5. **Tastatur:** Pfeil links/rechts bewegt den Fokus der Reiter; **Pfeil nach oben** zeigt die Ziele des fokussierten Reiters. In der Leiste bewegen Pfeile/Home/End den Fokus; Enter aktiviert, Escape schliesst.
6. **Screenreader:** Das Menü ist als Menü beschriftet. Der sichtbare kurze Reiter «Mehr» trägt die ausführliche Ansage «Mehr — alle Apps».
7. **Reduzierte Bewegung:** Feder und Einflug respektieren System-/App-Einstellungen.
8. **Einzel-App-/Fokusmodus:** Die globale Navigation bleibt verborgen. Der Inhalt besitzt seine eigene Navigation.
9. **Druck:** Dock und Schnellziele werden ausgeblendet.

## Farbe und Design

Einstieg: **Einstellungen → Dock & Farben**.
- Sechs Direkt-Presets und HTML-Farbwähler, sofort über `RedLook.setLook` und den bestehenden `PaletteService` gespeichert.
- Einfarbig oder gemischt; im gemischten Modus eigene Akzente pro Domäne im vorhandenen vollständigen Paletteneditor.
- `--accent-c` speist die Rollen `--red-brand`, `--red-brand-ink`, `--red-focus-ring`; CSS nutzt nie blind die Markenfarbe für Gefahr/Erfolg.
- Der sichtbare Desktop-Dock nutzt die globale Farbe im einfarbigen Modus, sonst Domänenfarben.
- Dark, Light und Systemeinstellung bleiben über die vorhandene Profildatenbank steuerbar.
- Desktop-Layout: Sidebar, Dock oder App-Grid im selben Schnellbereich umschaltbar.

### Bestehende Speicherung erhalten

- `redOs.redLook` in LocalStorage – Modus, Akzent, Dockstil und Animation.
- `redOs.paletteMix` – `"1"` nur wenn Domänen-Mix an ist.
- `redOs.domainMixColors` – eigene Farben je Bereich.
- `redOs.palette` im vorhandenen RedOS-Store.
- Keine neue Datenbank, Migration oder Cloud-Verbindung.

## Technische Dateien

- `app/src/app/shell/RedionMobileDock.tsx` + `.css` – React-/Touch-Oberfläche, pointer, keyboard, shelf.
- `app/src/app/shell/redionDockModel.ts` – reine, getestete Ziel- und Gestenlogik.
- `app/src/touch/navigation/TabBar.tsx` – bestehendes bewegliches Material; neues optionales `ariaLabel`.
- `app/src/touch/icons/Glyph.tsx` – passende Bereichssymbole.
- `app/src/app/RedOsShell.tsx` – Einbindung und konsistente Akzentrolle.
- `app/src/app/shell/redion-accent.css` – globale Designrollen, Desktop-Akzent.
- `app/src/apps/settings/einstellungen/components/RedionAppearanceControls.tsx` + `.css` – direkt bedienbare Einstellungen.
- `app/src/settings/redLook.ts` und `app/src/apps/settings/palette/PaletteService.ts` – harmonisierte Mixed-Mode-Anwendung.

## Prüfbefehle

```bash
cd app
npm ci
npx tsc -b
npm run lint
npm run test:unit -- src/app/shell/redionDockModel.test.ts src/app/shell/RedionMobileDock.test.tsx src/touch/navigation/TabBar.test.tsx
npm run build
cd ..
node tools/e2e/redion-dock.mjs
node tools/e2e/mobile-2031.mjs
```

Voraussetzungen für Browserprüfungen: Chromium sowie die vorhandenen `redesign-browser-helpers.mjs`. Der Browser-Smoketest verwendet **Testdaten im neuen Browser-Kontext** und macht optionale Screenshots in einem temporären Verzeichnis.

**Status:** Die Dateien und Tests wurden geschrieben, sind aber in dieser Bearbeitung **nicht** erfolgreich gegen den gesamten Build ausgeführt. GitHub Actions meldete Fehler; die abgefragten Job-Details enthielten keine Schritte und das Abrufen der Logs scheiterte. Die Fehlerursache wurde deshalb nicht verifiziert. Daraus kann weder ein Kompilierergebnis noch eine allgemeine Produktfreigabe abgeleitet werden. Nicht mergen, bevor CI und echte Geräteprüfungen bestanden sind.

## Abnahmekriterien für Web + iOS

- 320 / 360 / 390 / 428 / 768 px: Dock ohne Überlauf und mit erreichbaren Touch-Zielen.
- Mindestens 44×44 px Klick-/Touchflächen; Screenreader-Namen korrekt.
- Tippen öffnet direkt; Aufwärtsgeste öffnet **nur** das passende Kurzmenü; Seitenziehen bleibt Touch Kit.
- Hochzieh-Auswahl navigiert ein einziges Mal; Cancel/Escape hinterlässt keine Leiste.
- Desktop-Sidebar und Desktop-Dock funktionieren unabhängig von iPhone-Safe-Area.
- Akzentwechsel wirkt sofort, bleibt nach Reload bestehen und wird im Mix-Modus vom Bereich überschrieben.
- Light/Dark/System, wenig Animation, Glas aus, Fokusmodus und Einzel-App-Modus geprüft.
- Nutzer-Datenbank, Deep Links und bestehende Cloud-Logik unverändert.
- iOS WebView: Touch, Gesten und Safe Area separat prüfen; eine erfolgreiche Website-Prüfung ist **kein** Nachweis für signierte iOS-Auslieferung.
