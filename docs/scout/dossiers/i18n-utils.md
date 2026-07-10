# Scout-Dossier: i18n, Intl & Utility-Schicht (S-229…S-244)

> Ist-Stand: eigener i18n-Kern `settings/i18n.ts` (`t(key,fallback)`, ~140 Begriffe
> Kurmancî, bewusst KEIN Framework, W18–19), Immersion Stufen 0–3.

| ID | Kandidat | Version | Akt. | Lizenz | Urteil |
|---|---|---|---|---|---|
| S-229 | i18next | 26.3.6 | 2026-07 | MIT | ❌ Framework-Wechsel unnötig: das dokumentierte Eigenbau-`t()` deckt 2 Sprachen/140 Begriffe. Wiedervorlage NUR wenn eine dritte Sprache + Plural-Komplexität real werden — dann ist i18next der Standard |
| S-230 | intl-messageformat | 11.2.10 | 2026-07 | BSD-3 | ❌ ICU-MessageFormat-Power ohne Bedarf — S-231 (native Intl) deckt Plural/Zahlen |
| S-231 | `Intl.PluralRules` (nativ) | Browser | — | — | ⭐ korrekte Pluralformen DE/KU ohne Paket („1 Karte / 2 Karten") — heute vermutlich per Hand-Ternary; EINE Helfer-Funktion in i18n.ts |
| S-232 | `Intl.RelativeTimeFormat` (nativ) | Browser | — | — | ⭐ „vor 3 Tagen / in 2 Wochen" lokalisiert gratis — Kandidat für Notiz-Zeitstempel, Backup-Alter, Verlauf |
| S-233 | `Intl.NumberFormat` (nativ) | Browser | — | — | ⭐ CHF-Formatierung (`currency:'CHF'`, 1'234.50 mit CH-Apostroph!) — prüfen, ob `utils/format.ts` das schon nutzt; wenn nicht: der 5-Zeilen-Gewinn fürs ganze Finance-Modul |
| S-234 | `Intl.ListFormat` (nativ) | Browser | — | — | 👁 „A, B und C"-Aufzählungen lokalisiert — Kosmetik, mitnehmen wenn i18n.ts sowieso offen ist |
| S-235 | **`Intl.Segmenter`** (nativ) | Browser | — | — | ⭐⭐ echte Wort-Segmentierung nach Sprachregeln: der WortScanner und die Reader-Wortklick-Logik splitten heute per Regex/Space — Segmenter macht das unicode-korrekt (Apostrophe, Bindestriche, kurdische Sonderzeichen). Seit 2024 in allen Browsern (Baseline) |
| S-236 | uuid | 14.0.1 | 2026-06 | MIT | ❌ `crypto.randomUUID()` ist nativ überall verfügbar — kein ID-Paket, nie |
| S-237 | nanoid | 5.1.16 | 2026-06 | MIT | ❌ wie S-236; kürzere IDs sind kein Bedarf |
| S-238 | es-toolkit | 1.49.0 | 2026-07 | MIT | 👁 der moderne lodash-Ersatz (klein, tree-shakebar): NUR falls sich wiederholte Hand-Utilities (groupBy/debounce/chunk) häufen — Inventur vor Einbau (S-241) |
| S-239 | remeda | 2.39.0 | 2026-06 | MIT | ❌ Entweder-oder mit S-238; es-toolkit ist schlanker und näher an lodash-Gewohnheiten |
| S-240 | `structuredClone` (nativ) | Browser | — | — | ⭐ Prüf-Notiz: `leseRedOs()` liefert eine Kopie — falls dort JSON.parse(JSON.stringify) arbeitet, ist structuredClone schneller und Date/Map-fest. 1-Zeilen-Verbesserung |

**Prozess-Einträge:**

| ID | Eintrag | Inhalt |
|---|---|---|
| S-241 | Utility-Inventur | VOR jedem Util-Paket: grep nach handgebauten debounce/groupBy/unique über app/src — erst wenn ≥3 Duplikate existieren, lohnt S-238; sonst gilt „EINE Quelle" in utils/ |
| S-242 | Kurmancî-Plural | Wissens-Notiz: KU-Plural ist im CLDR abgedeckt (`ku`) → Intl.PluralRules('ku') funktioniert — die Immersion-Stufen können korrektes KU-Plural gratis bekommen |
| S-243 | Sprachdatei-Format | Falls das t()-Wörterbuch wächst: JSON-Dateien je Sprache als Asset (Muster Lexikon) statt TS-Objekt — lazy, übersetzerfreundlich, kein Framework nötig |
| S-244 | **Dossier-Fazit** | Dieses Dossier braucht NULL Pakete. Die Intl-Familie (S-231…S-235, besonders Segmenter für den WortScanner!) ist der versteckte Schatz — natives Browser-Können, das die App noch nicht abholt |
