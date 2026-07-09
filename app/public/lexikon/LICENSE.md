# Lizenz & Quellen — RED-Lexis-Basis-Lexikon

Die Dateien `kurmanci.json` und `deutsch.json` in diesem Ordner sind ein
abgeleitetes Werk aus den folgenden offenen Wörterbüchern und stehen unter der
**GNU General Public License v2.0 or later (GPL-2.0-or-later)**:

| Quelle | Inhalt | Lizenz |
|---|---|---|
| [FreeDict kur-deu](https://github.com/freedict/fd-dictionaries/tree/master/kur-deu) | Kurdisch→Deutsch (Ferheng.org, Erdal Ronahî) | GPL-2.0-or-later |
| [FreeDict deu-kur](https://github.com/freedict/fd-dictionaries/tree/master/deu-kur) | Deutsch→Kurdisch (Ferheng.org, Erdal Ronahî) | GPL-2.0-or-later |
| [FreeDict kur-eng](https://github.com/freedict/fd-dictionaries/tree/master/kur-eng) | Kurdisch→Englisch (Ferheng.org, Erdal Ronahî) | GPL-2.0-or-later |
| [ku.wiktionary.org](https://ku.wiktionary.org/) | Kurmancî-Lemmata mit deutschen Übersetzungen (Werger) + Niveau-Rangkarte | CC BY-SA 4.0 |

Dank an **Erdal Ronahî / Ferheng.org** und das **FreeDict-Projekt**
(https://freedict.org/) — ohne diese offene Arbeit gäbe es dieses Lexikon nicht.

Zusätzlich enthalten: die RED-eigene kuratierte Starter-Schicht
(303 Einträge mit Niveau/Thema/Beispielsätzen/Aussprache) als Anreicherung.

Erzeugt reproduzierbar mit `tools/lexikon/lade-quellen.mjs` +
`tools/lexikon/baue-lexikon.mjs` (Herkunft je Lauf: `tools/lexikon/quellen.lock.json`).
Wiktionary-Schicht (Welle 36): `tools/lexikon/wiktionary-ku.py` (offizieller
Wikimedia-Dump kuwiktionary) + `tools/lexikon/merge-wiktionary.py` — diese Einträge
tragen `q: ["wikiferheng"]`. Die **CEFR-Niveaus A1–C2 sind eine SCHÄTZUNG** aus der
Wiktionary-Verlinkungshäufigkeit (Rangregel: `kurmanci.json` → meta.niveauRegel),
keine offizielle Einstufung. © die Mitwirkenden von ku.wiktionary.org (CC BY-SA 4.0).
Die Daten werden OHNE JEDE GEWÄHR bereitgestellt (siehe GPL, Abschnitt 11/12).

## Beispielsätze (optional): Tatoeba

Die optionale Datei `beispiele.json` enthält Satzpaare aus **Tatoeba.org**
(Lizenz **CC-BY 2.0 FR**, © die jeweiligen Tatoeba-Mitwirkenden).
Erzeugt lokal mit `tools/lexikon/lade-beispiele-tatoeba.mjs`.
Attribution wird in der App direkt am Satz angezeigt.

## Türkisch: `tuerkisch.json` (Session 2026-07-09)

Abgeleitetes Werk (GPL-2.0-or-later) aus den FreeDict-Wörterbüchern
[tur-deu](https://github.com/freedict/fd-dictionaries/tree/master/tur-deu),
[deu-tur](https://github.com/freedict/fd-dictionaries/tree/master/deu-tur),
[tur-eng](https://github.com/freedict/fd-dictionaries/tree/master/tur-eng) und
[eng-tur](https://github.com/freedict/fd-dictionaries/tree/master/eng-tur)
(invertierte Einträge tragen `q: ["invers"]`). Erzeugt reproduzierbar mit
`tools/lexikon/baue-tuerkisch.mjs`.

## Häufigkeits-Ranking: FrequencyWords (deutsch.json + tuerkisch.json)

Die `rang`-Felder (und daraus geschätzte CEFR-Niveaus) stammen aus
[hermitdave/FrequencyWords](https://github.com/hermitdave/FrequencyWords)
(OpenSubtitles-2018-Korpus, **CC-BY**, © Hermit Dave). Pipeline:
`tools/lexikon/frequenz-de.mjs` bzw. `baue-tuerkisch.mjs`. Die Niveaus sind
eine **SCHÄTZUNG** aus dem Häufigkeitsrang, keine offizielle Einstufung.

## Etymologie: `etymologie.json`

Herkunfts-Notizen aus [ku.wiktionary.org](https://ku.wiktionary.org/)
(**CC BY-SA 4.0**, © die Mitwirkenden), extrahiert mit
`tools/lexikon/etymologie-ku.mjs` aus den `Etîmolojî`-Abschnitten.
