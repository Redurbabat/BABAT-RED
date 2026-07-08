# RED Data Classification

| Klasse | Beispiele | KI/Tools | Cloud-Backup | Datenpaket-Export |
|---|---|---|---|---|
| **GEHEIM** | Tresor-Einträge, API-Keys, Master-Passwort | NIE | nur E2E-Chiffrat | NIE |
| **PRIVAT** | Tagebuch, Intima, Reflexionen | NIE | nur E2E-Chiffrat | NIE |
| **PERSÖNLICH** | Finanzen, Gesundheit, Notizen, Kontakte | nur mit Freigabe (Aggregat) | E2E | nur mit Freigabe |
| **ABGELEITET** | LifeScore, Insights, Statistik | ja | ja | ja |
| **ÖFFENTLICH** | Lexikon, App-Struktur, Doku | ja | ja | ja |

Die Scopes `tresor/tagebuch/intima/keys` sind im Capability-Manifest hart als
`blockedDataScopes` gesetzt — es gibt keinen Codepfad, der sie an Tools/Modelle gibt.
