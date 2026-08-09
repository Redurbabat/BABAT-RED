# Stale Pull Request Review

Stand: 2026-08-09
Referenz: `main` bei `0226d5f3a` nach Merge von PR #510

Dieser Bericht ist eine read-only Bestandsaufnahme. Er schließt und merged keine Pull Requests. Bei alten, konfliktbehafteten Branches muss vor einer Übernahme immer der reine Quellcode gegen den aktuellen Registry-, Daten- und Shell-Stand geprüft werden; generierte `react/assets` sind kein Integrationsgrund.

## Entscheidungen

| PR | Thema | Status am 2026-08-09 | Einordnung | Nächster sicherer Schritt |
| --- | --- | --- | --- | --- |
| #494 | `web-vitals` 6.0.1 | offen, mergeable, Checks instabil | **REBASE NEEDED / UNIQUE WORK** | Major-Upgrade separat gegen aktuelle Telemetrie-API testen; nicht ungeprüft mit dem Architektur-PR koppeln. |
| #398 | Synapse/Brain | 295 Dateien, konflikthaft | **UNIQUE WORK / REBASE NEEDED** | Nur die Brain-Quelländerungen selektiv neu anwenden; alte Build-Artefakte und Registry-Konflikte auslassen. |
| #397 | Team Control Setup | konflikthaft | **SUPERSEDED (?) / CLOSE CANDIDATE** | Gegen die heutige System-/Diagnose-App prüfen. Nur noch fehlende Einzelfunktionen übernehmen. |
| #396 | Musik Mega | konflikthaft | **UNIQUE WORK (?) / REBASE NEEDED** | Musik-Funktionen inventarisieren und domänenkonform unter Tools/Universe integrieren; keinen Komplett-Merge versuchen. |
| #391 | Team Settings | konflikthaft | **SUPERSEDED (?) / CLOSE CANDIDATE** | Mit heutiger System-App und Module Manager 2031 vergleichen; nur nachweislich fehlende Funktionen retten. |
| #386 | Quality Improvements | konflikthaft | **SUPERSEDED (?) / CLOSE CANDIDATE** | Einzelne Qualitätsfixes gegen aktuelle Tests verifizieren; Branch nicht als Ganzes übernehmen. |
| #385 | Learning | konflikthaft | **UNIQUE WORK (?) / REBASE NEEDED** | Lernfunktionen anhand `RED_OS_NEXT_EXPANSION_PLAN.md` selektiv portieren und eigene Datenmigration prüfen. |
| #380 | `haupt/main` | konflikthaft, alter Main-Abzweig | **SUPERSEDED / CLOSE CANDIDATE** | Nicht mergen. Nur mit Dateivergleich nach noch einzigartigen Commits suchen. |
| #379 | Atlas/ÖV/3D | konflikthaft | **UNIQUE WORK / REBASE NEEDED** | Quellmodule selektiv gegen heutige Universe-App portieren; große 3D-Bundles lazy halten. |
| #366 | RED Voice | Zielbranch ist nicht `main`, konflikthaft | **REBASE NEEDED / UNIQUE WORK** | Neue PR gegen `main` erstellen; Voice-Privacy, Browser-Fallback und aktuelle Learning-/Brain-Pfade prüfen. |
| #338 | Lexis-Erweiterungen | 13 Dateien, konflikthaft | **UNIQUE WORK / REBASE NEEDED** | Die fünf Lexis-Bausteine selektiv auf aktuelle Learning-Struktur übertragen und mit aktuellen Schemas migrieren. |

## Priorität

1. #494 als isoliertes Dependency-Upgrade prüfen.
2. #338 und #366 wegen kleiner, klarer Quellumfänge zuerst retten.
3. #398, #379, #385 und #396 featureweise inventarisieren; keine historischen Build-Artefakte übernehmen.
4. #397, #391, #386 und #380 nach einem abschließenden Quellvergleich schließen, wenn kein einzigartiger Funktionswert verbleibt.

## Integrationsregel

Ein alter PR darf erst übernommen werden, wenn seine Funktion im aktuellen `featureRegistry`, in einer der elf Produkt-Apps, in Tests und gegebenenfalls in der Datenmigration abgebildet ist. Konfliktfreie Git-Mergbarkeit allein ist kein Freigabekriterium.
