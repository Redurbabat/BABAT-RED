# TEAM SCOUT — Offene Datenquellen (S-275…S-298)

> Daten machen BABAT RED oft klüger als Code (Beweis: Lexikon-Pipeline W36).
> Regeln: Lizenz je Quelle dokumentieren · Share-Alike (CC-BY-SA/ODbL) nur mit
> Attribution + als abgetrenntes Asset (Muster react/lexikon/LICENSE.md) ·
> NIE große Daten in die localStorage-DB (Zwei-Schichten-Regel!).

## Sprache & Lexis

| ID | Quelle | Lizenz | Nutzen für RED |
|---|---|---|---|
| S-275 | ku.wiktionary-Dumps (dumps.wikimedia.org) | CC-BY-SA ⚠️ | IN BETRIEB (W36, 17k Einträge). Ausbau-Reserve: Flexionstabellen + Beispielsätze aus denselben Dumps (Pipeline existiert) |
| S-276 | **Tatoeba** (tatoeba.org, CSV-Exporte) | CC-BY ✅ | Beispielsatz-Paare KU↔DE (mehrere tausend Kurmancî-Sätze!): echte Sätze für Training/Prüfung/Reader statt nur selbstverfasster — Attribution genügt, kein Share-Alike-Zwang. TOP-Fund |
| S-277 | FreeDict/Ferheng | GPL (Daten) ⚠️ | IN BETRIEB (attributiert). Merkregel: GPL-Daten bleiben als getrenntes Asset mit eigener LICENSE — nie in Code mischen |
| S-278 | **Mozilla CommonVoice** | CC0 ✅ | Kurmancî ist eine der aktiven CommonVoice-Sprachen: freie ECHTE Audio-Clips + Transkripte → Hörverstehen mit echten Stimmen statt nur TTS! CC0 = keinerlei Auflagen. TOP-Fund fürs Audio-Defizit. **⚠️ Verifiziert 2026-07-10:** Bulk-Download ist hinter einer Klick-Einwilligung auf commonvoice.mozilla.org (API antwortet 401) — aus der Sandbox NICHT automatisierbar. Ehrlicher Weg: Betreiber lädt das kmr-Dataset 1× manuell herunter; dann baut ein Pipeline-Script (Muster lade-beispiele-tatoeba.mjs) daraus ein Audio-Quiz-Asset. Als Folge-Runde vorbereitet, nicht vorgetäuscht |
| S-279 | OpenThesaurus (DE) | LGPL ⚠️ | Deutsche Synonyme (für DE-Lernrichtung + Schreibhilfe); LGPL bei reiner Datennutzung mit Quellenangabe handhabbar — vor Einbau Lizenztext prüfen |
| S-280 | Hunspell-Wörterbücher | variiert je Sprache ⚠️ | Rechtschreib-Listen DE (meist frei); kurdische Hunspell-Projekte existieren — je Datei Lizenz einzeln prüfen |
| S-281 | Universal Dependencies (KU: MG-Treebank) | CC-BY-SA ⚠️ | Kurmancî-Baumbank: POS-Daten zum Härten des Häufigkeits-/Niveau-Schätzers (S-057) |
| S-282 | kaikki.org (Wiktextract) | CC-BY-SA ⚠️ | Aus der Sandbox NICHT erreichbar (dokumentiert W-LEXIS) — Merkposten: über Dumps derselben Quelle (S-275) geht alles auch |

## Texte & Lesen

| ID | Quelle | Lizenz | Nutzen für RED |
|---|---|---|---|
| S-283 | Project Gutenberg | Public Domain ✅ | Deutsche Klassiker als Reader-Texte (TXT/EPUB — eigener EPUB-Leser liest sie!) — kuratierte Kurzliste statt Massenimport |
| S-284 | Wikisource DE | PD/CC-BY-SA | Deutsche Texte, sauber transkribiert; für kurze Lese-Einheiten geeigneter als ganze Romane |
| S-285 | LibriVox | Public Domain ✅ | Freie Hörbücher (DE vorhanden): Hörverstehen-DE mit echten Sprechern; Verlinkung/Download statt Einbettung (Dateigrößen!) |
| S-286 | Wikivoyage | CC-BY-SA ⚠️ | Reise-Infos für das Reisen-Modul (Packlisten-Kontext, Ziel-Wissen) — als Link-Out/Auszug mit Attribution |

## Gesundheit & Alltag

| ID | Quelle | Lizenz | Nutzen für RED |
|---|---|---|---|
| S-287 | **free-exercise-db** (github: yuhonas) | Public Domain ✅ | ~800 Übungen als JSON inkl. Muskelgruppen/Anleitungen (EN → einmalig übersetzen): Trainings-Katalog für den Health-Space ohne jede Auflage |
| S-288 | wger-Übungsdaten | CC-BY-SA ⚠️ | Alternative zu S-287 mit Bildern; Share-Alike beachten (Asset-Trennung) |
| S-289 | **USDA FoodData Central** | Public Domain ✅ | Nährwert-Referenz (für Mealplan-Kalorien): US-Daten, aber Grundnahrungsmittel universell; kuratierter Auszug als Asset |
| S-290 | OpenFoodFacts | ODbL ⚠️ | Barcode→Produkt (mit S-138-Scanner!): Share-Alike wie OSM — nur als getrennte Abfrage/Asset mit Attribution, Marble-Regel gilt |
| S-291 | Schweizer Nährwertdatenbank (naehrwertdaten.ch) | frei (Quellenangabe) ✅ | CH-spezifische Lebensmittel — die passendere Quelle für ein Schweizer Haushalts-OS; Nutzungsbedingungen vor Import lesen |

## Schweiz, Geo & Finanzen

| ID | Quelle | Lizenz | Nutzen für RED |
|---|---|---|---|
| S-292 | opentransportdata.swiss + transport.opendata.ch | offen ✅ | ÖV-Fahrplan/Abfahrten CH (Atlas S-154) — freie JSON-API ohne Key für Basisnutzung |
| S-293 | swisstopo OGD | offen ✅ | Landeskarten/Luftbilder frei seit 2021 (Atlas S-155) |
| S-294 | GeoNames | CC-BY ✅ | Ortsnamen/PLZ weltweit — Geocoding-Fallback offline (CH-Auszug klein) |
| S-295 | **SNB Datenportal (data.snb.ch)** | frei ✅ | Offizielle CHF-Wechselkurse als API/CSV — Fremdwährungs-Buchungen mit Zentralbank-Daten statt Kommerz-API (S-102) |
| S-296 | EZB-Referenzkurse | frei ✅ | EUR-Basis-Kurse als tägliches XML — Ergänzung/Fallback zu S-295 |
| S-297 | BFS Open Data (Bundesamt für Statistik) | offen ✅ | CH-Statistiken (Preise, Löhne) — Kontext-Daten für Finanz-Insights („dein Strompreis vs. CH-Schnitt") |
| S-298 | openholidaysapi.org | offen ✅ | Erst-Befüllung der statischen Feiertags-/Ferientabellen (S-223/S-224) — danach offline |

**Fazit Datenquellen:** Die drei TOP-Funde sind S-276 (Tatoeba-Beispielsätze CC-BY),
S-278 (CommonVoice-Kurmancî-Audio CC0 — echtes Audio, das größte ehrliche Defizit
von Lexis!) und S-295 (SNB-Kurse). Alle drei sind lizenz-einfach und passen in die
bewährte Pipeline-Arbeitsweise (tools/lexikon als Muster).
