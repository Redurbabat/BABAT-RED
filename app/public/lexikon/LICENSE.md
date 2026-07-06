# Lizenz & Quellen — RED-Lexis-Basis-Lexikon

Die Dateien `kurmanci.json` und `deutsch.json` in diesem Ordner sind ein
abgeleitetes Werk aus den folgenden offenen Wörterbüchern und stehen unter der
**GNU General Public License v2.0 or later (GPL-2.0-or-later)**:

| Quelle | Inhalt | Lizenz |
|---|---|---|
| [FreeDict kur-deu](https://github.com/freedict/fd-dictionaries/tree/master/kur-deu) | Kurdisch→Deutsch (Ferheng.org, Erdal Ronahî) | GPL-2.0-or-later |
| [FreeDict deu-kur](https://github.com/freedict/fd-dictionaries/tree/master/deu-kur) | Deutsch→Kurdisch (Ferheng.org, Erdal Ronahî) | GPL-2.0-or-later |
| [FreeDict kur-eng](https://github.com/freedict/fd-dictionaries/tree/master/kur-eng) | Kurdisch→Englisch (Ferheng.org, Erdal Ronahî) | GPL-2.0-or-later |

Dank an **Erdal Ronahî / Ferheng.org** und das **FreeDict-Projekt**
(https://freedict.org/) — ohne diese offene Arbeit gäbe es dieses Lexikon nicht.

Zusätzlich enthalten: die RED-eigene kuratierte Starter-Schicht
(303 Einträge mit Niveau/Thema/Beispielsätzen/Aussprache) als Anreicherung.

Erzeugt reproduzierbar mit `tools/lexikon/lade-quellen.mjs` +
`tools/lexikon/baue-lexikon.mjs` (Herkunft je Lauf: `tools/lexikon/quellen.lock.json`).
Die Daten werden OHNE JEDE GEWÄHR bereitgestellt (siehe GPL, Abschnitt 11/12).

## Beispielsätze (optional): Tatoeba

Die optionale Datei `beispiele.json` enthält Satzpaare aus **Tatoeba.org**
(Lizenz **CC-BY 2.0 FR**, © die jeweiligen Tatoeba-Mitwirkenden).
Erzeugt lokal mit `tools/lexikon/lade-beispiele-tatoeba.mjs`.
Attribution wird in der App direkt am Satz angezeigt.
