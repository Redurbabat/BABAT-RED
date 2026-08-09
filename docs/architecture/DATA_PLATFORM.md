# RED Data Platform

Die bestehende Quelle `meinOrganizer_v4` wird nicht gelöscht. Beim Start warten wir auf die bereits vorhandenen Bereichsmigrationen und führen danach die idempotente Migration `legacy-localstorage-v4-to-kernel-v1` aus.

## Sicherheitsablauf

1. Legacy-Stand vollständig lesen und serialisieren.
2. SHA-256-gesichertes Pre-Migration-Backup in `legacyBackups` speichern.
3. Daten validiert und mit deterministischen Legacy-IDs auf strukturierte Tabellen abbilden.
4. Datensätze per `put` schreiben; Wiederholung erzeugt keine Duplikate.
5. Mengen und kritische Inhalte vergleichen.
6. Erst danach `completed` und `legacyMigrationReady` markieren.
7. Legacy-Speicher pro Datengruppe bis zum expliziten Umschalt-Gate autoritativ behalten.

Fehler lassen keinen stillen Source-of-Truth-Wechsel zu. Die Shell zeigt Wiederholen, Diagnose und Sicherungsexport.

## Tabellen

Produktivität: `tasks`, `calendarEvents`, `projects`, `contacts`, `reminders`. Wissen: `notes`, `noteBlocks`, `learningCards`, `learningReviews`, `learningSessions`, `entities`, `relations`. Gesundheit: `healthMetrics`, `workouts`, `workoutExercises`, `workoutSets`, `foods`, `meals`, `mealEntries`. Finanzen: `financeAccounts`, `transactions`, `budgets`. Dateien: `documents`, `fileMetadata`, `fileBlobs`. Plattform: `meta`, `settings`, `events`, `aiThreads`, `aiMessages`, `automationRules`, `automationRuns`, `notifications`, `operations`, `syncState`, `auditEntries`, `migrations`, `legacyBackups`. Hochprivate Bereiche bleiben getrennt in `vaultEntries`, `journalEntries`, `intimaRecords` und tragen `neverAi`.

Neue UI liest gezielt über Repositories. `useDB()` bleibt während der Migration für nicht migrierte Altmodule bestehen; es ist nicht mehr die Zielarchitektur.

Der formale Source-of-Truth-Wechsel wird in `database/cutover/DataCutoverRegistry.ts` pro Datengruppe verwaltet. Details und aktueller ehrlicher Stand stehen in `DATA_CUTOVER_MATRIX.md`. Ein erfolgreicher Kopierlauf allein aktiviert keinen Cutover.

## Reaktive Abfragen

`kernel/database/hooks/useKernelQueries.ts` verbindet `dexie-react-hooks` mit den Domänen-Repositories. Komponenten abonnieren nur benötigte Datensätze, unter anderem offene Aufgaben, heutige Termine, Health-Snapshot, aktive Projekte, letzte Transaktionen, Notizen, Profil und ungelesene Benachrichtigungen. Die 2031-Startseite verwendet diese Hooks und hängt nicht mehr am Mega-`useDB()`.
