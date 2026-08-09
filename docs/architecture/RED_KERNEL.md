# RED Kernel

Stand: 2026-08-09. Der Kernel unter `app/src/kernel/` ist die gemeinsame lokale Plattform von BABAT RED 2031.

| Dienst | Implementierung | Grenze |
|---|---|---|
| Database | `database/RedDatabase.ts` | Dexie/IndexedDB; UI greift über Repositories zu |
| Events | `events/eventBus.ts` | vollständig typisierte `KernelEventMap` |
| Search | `search/KernelSearchService.ts` | gruppierte lokale Suche über Aufgaben, Kalender, Projekte, Kontakte, Notizinhalte, Dokumente, Fitness, Finanzen, Lernen, Einstellungen und Registry-Tools; keine Tresor-, Intima- oder Journaldaten |
| Files | `files/FileStorageService.ts` | OPFS, IndexedDB-Fallback, SHA-256-Deduplizierung |
| Identity | `identity/IdentityService.ts` | lokale Geräteidentität, kein Konto nötig |
| Permissions | `permissions/PermissionService.ts` | standardmässig `ask`, private Scopes immer `deny` |
| Encryption | `encryption/LocalEncryptionService.ts` | AES-256-GCM, PBKDF2-SHA-256, kein Secret-Export |
| Notifications | `notifications/NotificationService.ts` | lokales Notification Center, Systemrechte optional |
| Automation | `automation/AutomationEngine.ts` | Event-Trigger; KI/Schreibaktionen als Vorschlag |
| AI | `ai/AiGateway.ts` | Provider-Abstraktion, Scope-Prüfung, bestätigte Writes |
| Backup | `backup/BackupV2.ts` | `.redbackup`, Manifest, NDJSON, atomarer Restore |
| Sync | `sync/SyncOutbox.ts` | lokale Outbox; Cloud bleibt optional |
| Registry | `registry/domainRegistry.ts`, `featureRegistry.ts` | elf Apps, Sections, Feature-Metadaten, Privacy, Suche und Launcher |
| Diagnostics | `diagnostics/DiagnosticsService.ts` | Bericht ohne private Inhalte |
| Data Cutover | `database/cutover/DataCutoverRegistry.ts` | Autorität pro Datengruppe nur nach vollständigem Nachweis |

Fachbereiche importieren einander nicht für neue Integrationen. Sie schreiben über Repositories und kommunizieren über Kernel-Events. Legacy-Direktimporte bleiben nur bis zur geprüften Domänenmigration bestehen.

Die System-App rendert die Kernel-Diagnose mit DB-Version, Migration, strukturierten Datensatzmengen, Datei-Metadaten-Grösse, Backup, Sync-Outbox, Service Worker, lokalem Gerät und Notifications. Der exportierbare Bericht enthält weder Titel noch Dateinamen, Transaktionsinhalte oder andere private Nutzdaten.
