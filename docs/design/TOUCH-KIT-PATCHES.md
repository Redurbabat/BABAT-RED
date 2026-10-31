# Touch-Kit-Patches — geprüfte lokale Abweichungen

Stand: 2026-10-30. Fortsetzung des Reparaturauftrags nach der Strukturkonsolidierung.
Basis: `Redurbabat/UI-Kit`, Commit `01d4c376c1985e24dc80a512855c45e9108551b0`.

Der ursprüngliche Snapshot war bereits in drei Dateien verändert; zudem fehlten
seine drei Skill-Dateien im Git-Checkout. Auch der separat ausgecheckte Upstream
enthält die fünf zuvor fehlschlagenden Tests. Ein blindes Zurückkopieren hätte
Dock-Symbole und den beschreibenden Namen der Mehr-Schaltfläche entfernt und die
Testfehler dennoch nicht behoben.

Die Skill-Dateien sind bytegleich aus dem gepinnten Commit wiederhergestellt.
Die Gitignore-Ausnahme hält exakt diesen Skill im Repository. Der Original-
Skill, der Herkunftssnapshot und `touch-kit-manifest.json` wurden nicht geändert.

## Expliziter Patchsatz

Die sechs Unified-Diffs unter `tools/vendor-patches/touch-kit/` dokumentieren
jede lokale Abweichung vom gepinnten Basisstand:

| Datei | Änderung |
| --- | --- |
| `icons/Glyph.tsx` | Drei bereits vorhandene Dock-Symbole erhalten; zwölf eigene geometrische Symbole ergänzen, die die mitgelieferten Tests erwarten |
| `icons/Glyph.test.tsx` | Der SVG-Testleser zählt einen Move-to-Punkt einmal; vorhandene Erwartungen an Symbolbestand und Geometrie bleiben erhalten |
| `navigation/TabBar.tsx` | Bereits vorhandenes optionales `ariaLabel` für kompakte Dock-Beschriftungen erhalten |
| `navigation/TabBar.test.tsx` | Den bereits vorhandenen Test des beschreibenden Namens erhalten |
| `glass/Glass.css` | `mix-blend-mode: plus-lighter` entfernen: Die Glanzebene darf die Brechung nicht vom wirklichen Hintergrund isolieren |
| `glass/Glass.test.tsx` | Native `pointerout`-Sequenz testen, aus der React `onPointerLeave` ableitet; kein künstliches natives `pointerleave` erwarten |

Es werden keine Tests ausgelassen oder erwartete Symbolmengen reduziert. Neue
Zeichnungen sind eigene einfache Formen, keine kopierten Marken-/Systemsymbole.
Die kleinen allgemeinen Kit-Korrekturen sind damit für einen späteren Upstream-
Beitrag vorbereitet; in das andere Repository wird in diesem Auftrag nicht geschrieben.

## Herkunft prüfen statt Hashes passend machen

```sh
npm run test:touch-kit
```

`touch-kit-patches.json` nennt pro Datei ursprünglichen Hash, Ergebnis-Hash,
Patch-Hash und Begründung. Der Wächter akzeptiert eine Abweichung nur dann, wenn:

1. der Patch zum unveränderten Upstream-Manifest und Basiscommit gehört;
2. Patchdatei und Arbeitsdatei exakt ihren geprüften Hashes entsprechen;
3. die Patchdatei genau diesen Vendor-Pfad nennt und ohne unscharfe Suche
   rückwärts auf den Arbeitsstand anwendbar ist;
4. das im Speicher rekonstruierte Original wieder den ursprünglichen
   Upstream-Hash ergibt.

Die Prüfung schreibt keine Dateien. Zusätzliche/fehlende Dateien, doppelte
Patches, veränderte Kontexte, Pfadtraversal und Symlinks bleiben Fehler. Die
Node-Tests führen absichtlich solche Gegenproben aus. Das ist ein überprüfbarer
Versions-/Driftschutz, keine digital signierte Herkunftsgarantie.

Bei einem künftigen Update zuerst Baseline und jeden Patch vergleichen. In den
neuen Upstream übernommene Korrekturen aus dem Patchsatz entfernen, andere bewusst
neu prüfen. Keine automatische Regeneration der Manifest-Hashes aus einem
unerklärlich veränderten Arbeitsbaum und keine weiteren direkten Vendor-Edits.
Produktfarben, Dichte und neue Produktinteraktionen bleiben ausserhalb des Kits.
