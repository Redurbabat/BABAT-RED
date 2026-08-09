# Backup V2

`BackupV2.ts` erzeugt einen komprimierten `.redbackup`-Container:

```text
manifest.json
data/<table>.ndjson
files/<file-id>
checksums.json
```

Das Manifest enthält Format-, Datenbank- und App-Version, Zeitstempel sowie erwartete Datensatz-/Dateizahlen. `checksums.json` enthält SHA-256 für Manifest, jede NDJSON-Tabelle und jede Datei. Der Import entpackt zuerst in den Speicher, validiert Prüfsummen, Manifest und Mengen, zeigt über `inspectBackupV2` eine Vorschau und verlangt `confirmed: true`. Erst danach werden alle Tabellen in einer Dexie-Transaktion umgeschaltet. Vorher entsteht ein Recovery-Backup. Ein Fehler bricht die Transaktion ab; es gibt keinen halben Import.
