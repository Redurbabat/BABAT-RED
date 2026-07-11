# ♿ RED A11y — Farbkontrast

> Wächter: `npm run test:a11y` (`tools/a11y/contrast-check.mjs`) — liest die
> Farbtoken direkt aus `app/src/index.css` (Quelle der Wahrheit), braucht keinen
> Build. Fängt ab, wenn ein Pflicht-Textpaar unter WCAG AA (4.5:1) rutscht.

## Audit-Ergebnis (Basis-Palette)

Die zentrale Design-Palette ist **WCAG-2.1-AA-konform**:

| Paar | Kontrast | Status |
|------|----------|--------|
| Primärtext `text-c` auf `bg` | 15.83:1 | ✅ AAA |
| Sekundärtext `muted-c` auf `bg` | 6.02:1 | ✅ AA |
| Sekundärtext `muted-c` auf `panel` | 5.61:1 | ✅ AA |
| Sekundärtext `muted-c` auf `panel-2` | 5.17:1 | ✅ AA |
| Akzent `accent-c` als **kleiner** Text auf `bg` | 4.16:1 | ⚠️ nur große Schrift |

Der Wächter erzwingt die ersten vier (Pflicht) und meldet das Akzent-Paar nur als
Hinweis — Akzentfarbe wird fast ausschließlich großflächig oder auf Buttons mit
eigener Fläche eingesetzt, nicht als kleiner Fließtext.

## Watch-Items (bewusst NICHT blanket-gefixt)

1. **`opacity` auf ohnehin muted Text.** Viele Sekundär-/Hinweistexte sind inline
   mit `opacity: 0.5…0.6` gedimmt. Das drückt `muted-c` von ~6:1 auf **~2.3–2.8:1**
   (unter AA). Ein pauschales Anheben aller Inline-`opacity`-Stellen (Hunderte,
   quer durch alle Domänen, teils auf Deko/Icons wo Kontrast irrelevant ist) würde
   die bewusst „ruhige, minimale" Design-Hierarchie verändern — das ist eine
   Design-Owner-Entscheidung, kein stiller Umbau. Empfohlene saubere Richtung:
   für echten Text nicht per `opacity` dimmen, sondern eine dedizierte, AA-geprüfte
   Token-Stufe (z. B. `--muted-2`) einführen und schrittweise migrieren.
2. **`accent-c` als kleiner Text (4.16:1).** Wo Akzentfarbe doch als kleiner
   Fließtext/Link auftaucht, knapp unter AA. Punktuell prüfen; Token nicht global
   ändern (Markenfarbe).

## Was der Wächter NICHT prüft

Nur die Basis-Token-Paare (statisch, deterministisch). Inline-Styles,
`color-mix()`-Ableitungen und `opacity`-Stapelung sind statisch nicht zuverlässig
erfassbar — dafür bräuchte es ein gerendertes Audit (axe/Playwright), bewusst als
Zukunft offen gelassen, um keine schwere Test-Abhängigkeit einzuführen.
