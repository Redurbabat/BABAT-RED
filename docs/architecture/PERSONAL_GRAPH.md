# Personal Graph

Der Personal Graph besteht aus normalen IndexedDB-Datensätzen, nicht aus einer zusätzlichen Graph-Datenbank.

- `entities`: stabile ID, Typ, Titel, Metadaten, Privacy Class, Revision, Soft Delete.
- `relations`: `fromId`, fachliche Relation als `type`, `toId`, Revision, Soft Delete.
- `PersonalGraphRepository`: idempotentes Verbinden und Nachbarschaftsabfragen.

Beispiele: Projekt `hasTask` Aufgabe, Notiz `mentions` Projekt, Dokument `belongsTo` Projekt, Workout `usesExercise` Übung. Private Entitäten dürfen nicht automatisch indexiert oder an KI gegeben werden.
