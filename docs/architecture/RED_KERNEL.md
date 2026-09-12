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
| JARVIS | `jarvis/JarvisGateway.ts`, `toolRegistry.ts`, `risiko.ts` | der EINE Weg: Schema, Berechtigung, Rückfrage, Protokoll |
| Registry | `registry/domainRegistry.ts`, `featureRegistry.ts` | elf Apps, Sections, Feature-Metadaten, Privacy, Suche und Launcher |
| Diagnostics | `diagnostics/DiagnosticsService.ts` | Bericht ohne private Inhalte |
| Data Cutover | `database/cutover/DataCutoverRegistry.ts` | Autorität pro Datengruppe nur nach vollständigem Nachweis |

Fachbereiche importieren einander nicht für neue Integrationen. Sie schreiben über Repositories und kommunizieren über Kernel-Events. Legacy-Direktimporte bleiben nur bis zur geprüften Domänenmigration bestehen.

Die System-App rendert die Kernel-Diagnose mit DB-Version, Migration, strukturierten Datensatzmengen, Datei-Metadaten-Grösse, Backup, Sync-Outbox, Service Worker, lokalem Gerät und Notifications. Der exportierbare Bericht enthält weder Titel noch Dateinamen, Transaktionsinhalte oder andere private Nutzdaten.

## JARVIS — Werkzeuge statt Befehle (Stufe B)

JARVIS führt keinen beliebigen Code aus. Er kennt **Werkzeuge**, und jedes sagt
vorher, was es braucht und was es tut (`kernel/jarvis/toolRegistry.ts`):

```
id · Beschreibung · Eingabe-Schema · Ausgabe-Schema
Risikostufe · berührte Datenbereiche · Bestätigungsfrage
```

Ausgeführt wird ausschliesslich über `JarvisGateway` — in dieser Reihenfolge:

```
Absicht → Eingabe-Schema → Berechtigung → Rückfrage nach Risiko
        → Werkzeug → Ausgabe-Schema → Protokoll
```

**Vier Risikostufen** (`risiko.ts`, Master-Auftrag §15):

| Stufe | Bestätigung | Protokoll | Beispiel |
|---|---|---|---|
| niedrig | keine | nein | Suchen, eine Seite öffnen |
| mittel | je nach Einstellung | ja | Aufgabe, Notiz, Termin anlegen |
| hoch | **immer** | ja | Dateien löschen, Nachricht senden |
| kritisch | **immer** | ja | Zahlung, Passwort, Adminrechte |

**Zwei Dinge, die bewusst so entschieden sind:**

1. **Tresor, Intima und privates Tagebuch sind gesperrt — für jeden Auslöser,
   auch für den Nutzer selbst.** Dafür gibt es die Tresor-Oberfläche mit ihrem
   eigenen Passwort. Für alles andere gilt: tippt der Nutzer seinen Wunsch
   selbst, liest RED seine eigenen Daten auf seinem eigenen Gerät — dasselbe
   wie ein Klick. Entscheidet ein Modell oder eine Automation, greift die
   KI-Freigabe aus dem `PermissionService`.
2. **Das Protokoll hält fest, WAS getan wurde — nicht WOMIT.** Die Eingabe geht
   nie hinein: sie kann einen Notiztext, einen Suchbegriff oder einen Dateinamen
   enthalten, also genau das, was ein Protokoll nicht sammeln soll (§39).

Die Werkzeuge selbst schreiben nicht direkt. `erfassen.*` öffnet die bestehende
Schnellerfassung — das Formular ist die Bestätigung, und es bleibt bei genau
EINEM Schreibweg in die Daten.
