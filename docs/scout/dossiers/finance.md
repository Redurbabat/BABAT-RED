# Scout-Dossier: Finance (S-089…S-108)

> Ist-Stand (docs/RED_FINANCE.md): eigener CSV-Import mit Dedup + BankFormate
> (PostFinance/Raiffeisen/UBS/ZKB), KategorieEngine (gelernt→Regeln→CH-Händler),
> Mehrkonten, Kredite, Nettovermögen, Sparpläne, Wochenbudget, Trading-Journal.
> Beträge als JS-`number` in CHF.

| ID | Kandidat | Version | Akt. | Lizenz | Urteil |
|---|---|---|---|---|---|
| S-089 | **papaparse** | 5.5.4 | 2026-06 | MIT | ⭐ robustester CSV-Parser (Anführungszeichen, Zeilenumbrüche in Feldern, Delimiter-Erkennung, Encoding). Empfehlung: als Parser-KERN UNTER den bestehenden BankFormaten — die CH-Format-Erkennung bleibt Eigenbau, nur das fehleranfällige Zeilen-Zerlegen wird ersetzt |
| S-090 | csv-parse | 7.0.1 | 2026-07 | MIT | ❌ Node-orientiert (Streams); für den Browser ist papaparse der Standard |
| S-091 | **swissqrbill** | 4.4.0 | 2026-07 | MIT | ⭐⭐ Schweizer QR-Rechnung erzeugen (Swico-konform, SVG/PDF): für RED Business (Angebote→Rechnung!) DER CH-spezifische Baustein, aktiv gepflegt, MIT. Kombiniert mit S-141 (QR-SCANNEN) wird der Kreis rund |
| S-092 | ibantools | 4.5.4 | 2026-04 | MIT/MPL-2.0 | ⭐ IBAN/BIC-Validierung (MIT-Option wählbar): kleine, echte Qualitätsverbesserung für Konten/Business-Formulare |
| S-093 | currency.js | 2.0.4 | 2025-08 | MIT | 👁 Cent-genaue Arithmetik; ABER die schlankste Lösung ist S-095 (Rappen als Integer) — Paket nur, falls der Eigenweg nicht gewählt wird |
| S-094 | dinero.js | 2.0.2 | 2026-03 | MIT | ❌ mächtig, aber API-schwer (immutable Money-Objekte überall) — Overkill für eine Ein-Währungs-Haushalts-App |
| S-095 | Rappen-als-Integer (Eigenweg) | — | — | — | ⭐ Architektur-Empfehlung OHNE Paket: Beträge intern in Rappen (Integer) statt Franken-Float → 0.1+0.2-Probleme verschwinden. Additiv migrierbar (neues Feld, Anzeige-Helfer in `utils/format.ts`) — der ehrlichste Fix |
| S-096 | decimal.js | 10.6.0 | 2025-07 | MIT | ❌ Arbiträr-Präzision ist für CHF-Buchungen Overkill (S-095 reicht) |
| S-097 | big.js | 7.0.1 | 2025-06 | MIT | ❌ wie S-096 |
| S-098 | exceljs | 4.4.0 | 2024-12 | MIT | 👁 .xlsx-Import/Export; schwer (~250 kB+) und seit 2024 ruhig. CSV deckt den Bank-Fall; xlsx erst bei konkretem Nutzer-Bedarf (z. B. Vermögens-Report für Treuhänder) |
| S-099 | SheetJS (xlsx) | — | — | Apache-2.0 ⚠️ | ❌ Vertriebsmodell seit 2023 CDN-only/eigenwillig (npm-Paket veraltet gehalten) — Wartungs-Warnsignal, exceljs wäre vorzuziehen |

**Prozess-/Wissens-Einträge:**

| ID | Eintrag | Inhalt |
|---|---|---|
| S-100 | camt.053 (ISO 20022) | CH-Banken liefern Kontoauszüge auch als camt.053-XML — REICHER als CSV (saubere Referenzen, Valuta). Kein etabliertes Browser-Paket → Empfehlung: kleiner eigener Parser (DOMParser, nur die 6 benötigten Felder) als BankFormate-Erweiterung. Ehrlich: erst Beispieldateien vom Nutzer nötig |
| S-101 | QR-Rechnung SCANNEN | Einzahlungsschein mit Kamera scannen → Betrag/IBAN/Referenz als vorausgefüllte Buchung: jsQR/@zxing (Dateien-Dossier S-141) + Swiss-QR-Code-Payload-Parser (simples eigenes Format-Parsing, Spec ist offen). Killer-Feature-Kandidat fürs Handy |
| S-102 | Wechselkurse offline-fair | SNB/EZB publizieren Tageskurse als offene Daten (Datenquellen S-297) — für Fremdwährungs-Buchungen OHNE kommerzielle API. Cache 1×/Tag, ehrliches „Stand"-Label |
| S-103 | Kategorisierung per ML? | Urteil NEIN: die dreistufige KategorieEngine (gelernt→Regeln→Händler) ist erklärbar und lokal; ein Bayes-Klassifikator brächte Fehlklassifikationen ohne Erklärbarkeit. Determinismus gewinnt |
| S-104 | PDF-Kontoauszug-Import | pdfjs-dist (S-130) kann Text aus PDF-Auszügen ziehen → Regex-Zeilen wie CSV behandeln. Aufwand M, Fehleranfälligkeit hoch — NUR wenn eine Bank partout kein CSV/camt liefert |
| S-105 | Budget/Analyse-Bibliotheken | Geprüft und verworfen: Recharts + kategorienAnalyse decken alles; „Finanz-Framework"-Pakete (accounting.js & Co.) sind tot oder trivial |
| S-106 | Live-Kurse Trading-Journal | Bewusst OHNE (dokumentiert W7–12); falls je: offene Quelle wählen (Datenquellen), nie API-Key-Zwang in die App |
| S-107 | Konzept-Vorbild Actual Budget | MIT-lizenziert → Code DARF studiert werden: deren Regel-Engine + Envelope-Budgeting als Vorlage für Budget-Ausbau (Details Konzept-Dossier S-255) |
| S-108 | **Dossier-Fazit** | CH-Trio zuerst: swissqrbill (S-091) + ibantools (S-092) + QR-Scan-Kette (S-101) macht Finance einzigartig „schweizerisch". Parallel S-095 (Rappen-Integer) als stille Qualitäts-Grundlage. papaparse beim nächsten Import-Bug |
