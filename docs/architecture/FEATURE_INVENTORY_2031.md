# Feature Inventory 2031

Der Bestand umfasst weiterhin alle 218 Module der `APP_MAP.md`. Für diesen Umbau wurde keine Feature-Datei gelöscht.

| Bestehende Domäne | Ziel-App | Status |
|---|---|---|
| home | Home | MERGE INTO; neue kompakte Startseite, Altmodule bleiben erreichbar |
| projects/kalender und Zeitmodule | Time | MERGE INTO |
| learning + brain | Knowledge | MERGE INTO |
| health | Health/Körper | KEEP + MERGE INTO |
| finance | Finance | KEEP |
| projects | Projects | KEEP |
| documents | Files | KEEP |
| universe | Universe | KEEP, schwere Module lazy |
| ai | AI | KEEP, neue Zugriffe über Gateway |
| tools + settings | System/Mehr | MERGE INTO |

Alle Module sind derzeit `KEEP` oder `MERGE INTO`. `REMOVE AFTER PROOF` ist leer. Erst wenn Importnachweis, Routingnachweis, Registryprüfung, Funktionsvergleich und Tests vorliegen, darf ein Legacy-Modul entfernt werden.
