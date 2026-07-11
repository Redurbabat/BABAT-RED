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
| Tertiärtext `muted-2` auf `bg` | 5.36:1 | ✅ AA |
| Tertiärtext `muted-2` auf `panel` | 5.00:1 | ✅ AA |
| Tertiärtext `muted-2` auf `panel-2` | 4.60:1 | ✅ AA |
| Akzent `accent-c` als **kleiner** Text auf `bg` | 4.16:1 | ⚠️ nur große Schrift |

Der Wächter erzwingt die Pflicht-Paare (Primär/Sekundär/Tertiär auf allen drei
Flächen) und meldet das Akzent-Paar nur als Hinweis — Akzentfarbe wird fast
ausschließlich großflächig oder auf Buttons mit eigener Fläche eingesetzt, nicht
als kleiner Fließtext.

## Neu: `--muted-2` — accessible Tertiär-Stufe (Adoptionspfad)

`--muted-2: #82868e` (+ Utility-Klasse `.muted-2`) ist jetzt in `:root`. Sie ist
**dimmer als `muted-c`, bleibt aber auf allen drei Standard-Flächen AA** (bg 5.4 ·
panel 5.0 · panel-2 4.6) — der Wächter garantiert das. Damit gibt es endlich die
richtige Stufe für „tertiären", bewusst zurückgenommenen Text.

**Adoption (schrittweise, wo Text sonst per `opacity` gedimmt würde):**
```
- <span style={{ opacity: 0.6 }}>…</span>        // fällt auf ~2.8:1
+ <span className="muted-2">…</span>              // 4.6–5.4:1, sichtbar dim
```
Bewusst NICHT als Massen-Sweep umgesetzt (Hunderte Inline-`opacity`, viele auf
Deko/Icons wo Kontrast irrelevant ist) — die Migration echter Textstellen ist eine
Design-Owner-Entscheidung. Das Token + der Wächter stellen die accessible Grundlage
bereit; die Umstellung kann inkrementell und geprüft erfolgen.

## Watch-Items (bewusst NICHT blanket-gefixt)

1. **`opacity` auf ohnehin muted Text.** Viele Sekundär-/Hinweistexte sind inline
   mit `opacity: 0.5…0.6` gedimmt. Das drückt `muted-c` von ~6:1 auf **~2.3–2.8:1**
   (unter AA). Ein pauschales Anheben aller Inline-`opacity`-Stellen (Hunderte,
   quer durch alle Domänen, teils auf Deko/Icons wo Kontrast irrelevant ist) würde
   die bewusst „ruhige, minimale" Design-Hierarchie verändern — das ist eine
   Design-Owner-Entscheidung, kein stiller Umbau. Der saubere Weg steht jetzt
   bereit: die AA-geprüfte Stufe **`--muted-2`** (siehe unten) statt `opacity`
   verwenden. Migration echter Textstellen schrittweise/geprüft.
2. **`accent-c` als kleiner Text (4.16:1).** Wo Akzentfarbe doch als kleiner
   Fließtext/Link auftaucht, knapp unter AA. Punktuell prüfen; Token nicht global
   ändern (Markenfarbe).

## Was der Wächter NICHT prüft

Nur die Basis-Token-Paare (statisch, deterministisch). Inline-Styles,
`color-mix()`-Ableitungen und `opacity`-Stapelung sind statisch nicht zuverlässig
erfassbar — dafür bräuchte es ein gerendertes Audit (axe/Playwright), bewusst als
Zukunft offen gelassen, um keine schwere Test-Abhängigkeit einzuführen.
