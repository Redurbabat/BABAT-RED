# Sync V2

Offline ist der Normalzustand. Jede lokale Änderung ist zuerst lokal vollständig. `SyncOutbox` speichert Operationen mit Geräte-ID, Entitätstyp/-ID, Aktion, Basisrevision, Änderungen, Zeitpunkt und Status `pending | syncing | synced | conflict | failed`.

Ein optionaler späterer Adapter verarbeitet die Outbox. Konflikte werden nicht still überschrieben, sondern als `conflict` markiert und auditierbar gemacht. Ohne Konto, Cloud oder Netzwerk funktionieren alle Kernbereiche weiter.
