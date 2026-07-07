# Research Review: Alishahryar1/free-claude-code

Status: Research abgeschlossen, keine Integration
Datum: 2026-07-07
Quelle: https://github.com/Alishahryar1/free-claude-code
Analysierter Commit: `befa0ebb93817d48ccd2c8991b374e1d2f5d74dd`
Lizenz: MIT License

## Kurzentscheidung

Nicht direkt in BABAT RED integrieren.

RED Max kann aber mehrere Architekturideen uebernehmen:

- lokaler AI-Provider-Gateway
- manifestbasierte Provider-Konfiguration
- Modell-Routing nach Aufgabenklasse
- lokale Admin-UI fuer Providerstatus
- sichere Logging-Defaults
- Protokolladapter zwischen verschiedenen AI-APIs

Der Code selbst bleibt extern. RED sollte daraus eine eigene, kleinere,
RED-native Gateway-Architektur ableiten.

## Zweck des Projekts

`free-claude-code` ist ein lokaler Python/FastAPI-Proxy fuer Agent-Clients.
Er nimmt Anthropic-Messages-API-Verkehr und OpenAI-Responses-API-Verkehr an,
routet ihn an verschiedene Provider und versucht, die erwarteten Client-
Protokolle stabil zu halten.

Das Projekt bewirbt:

- Claude-Code-kompatible Endpunkte wie `/v1/messages` und `/v1/models`
- Codex-kompatible Responses-API unter `/v1/responses`
- lokale Admin-UI
- viele Provider-Backends
- CLI-Launcher fuer Claude/Codex
- optionale Discord-/Telegram-Bruecke
- optionale Voice-Transkription

## Architekturkarte

Wichtige Pakete:

- `api/`: FastAPI-App, Routen, Admin-UI, Handler, Runtime, Fehlerbehandlung
- `cli/`: Entry Points, Launcher, Session-/Prozessverwaltung
- `config/`: Settings, Provider-Katalog, Env-Dateien, Pfade, Logging
- `core/`: protokollneutrale Anthropic/OpenAI-Responses-Konvertierung
- `providers/`: Provider-Adapter, Runtime, Transports, Rate Limits
- `messaging/`: Discord/Telegram-Bruecken, Transkripte, Voice-Flows
- `tests/`: API-, Provider-, Contract-, Messaging- und CLI-Tests

Technologie:

- Python 3.14
- FastAPI / Uvicorn
- httpx
- Pydantic Settings
- Loguru
- OpenAI SDK
- Discord.py / python-telegram-bot
- pytest, ruff, ty

## Staerken

- Gute Paketgrenzen: API, CLI, Config, Core, Messaging und Provider sind getrennt.
- Provider-Katalog: neue Provider werden ueber ein zentrales Modell sichtbar.
- Admin-Konfiguration: lokale UI, Secret-Masking und Validierung sind gute Patterns.
- Modell-Routing: verschiedene Modellklassen koennen auf unterschiedliche Provider zeigen.
- Protokolladapter: Anthropic-Messages und OpenAI-Responses werden bewusst getrennt.
- Sichere Defaults: Raw Payload Logging ist standardmaessig aus.
- Lokales Admin-Gate: Admin-Endpunkte sind auf Loopback beschraenkt.
- Testkultur: viele Contract-, Provider- und Messaging-Tests sichern Verhalten ab.
- Launcher-Hygiene: Codex-Launcher entfernt offizielle `OPENAI_*` Umgebungsvariablen aus dem Child-Prozess.

## Schwaechen und Risiken

- Nicht fuer eine statische Vercel-Web-App geeignet: Es ist ein lokaler Python-Server.
- Python 3.14 ist sehr neu und erhoeht Installationsrisiko.
- Viele Provider bedeuten viel Wartungsflaeche.
- Messaging-Bots und Voice erweitern die Angriffsoberflaeche stark.
- Der Name und das Marketing "free" koennen rechtlich/ethisch missverstanden werden.
- Drittanbieterbedingungen bleiben relevant, auch wenn der Code MIT-lizenziert ist.
- API-Key-Verwaltung ist zentral und deshalb sensibel.
- Direkter Einbau wuerde BABAT RED schwerer, serverlastiger und weniger local-first machen.

## Lizenzbewertung

Die Repository-Lizenz ist MIT. Damit ist Nutzung, Modifikation und Weitergabe
grundsaetzlich moeglich, solange Copyright- und Lizenzhinweis erhalten bleiben.

Aber:

- MIT gilt fuer den Repository-Code, nicht automatisch fuer Claude, Codex, OpenAI,
  Anthropic, NVIDIA, Google, Mistral oder andere Providerbedingungen.
- RED darf daraus keine Umgehung von Zahlungs-, Login-, Rate-Limit- oder
  Nutzungsregeln bauen.
- Bei spaeterer Codeuebernahme muss die Herkunft in `NOTICE` oder einer
  passenden Doku-Datei dokumentiert werden.

## Wiederverwendbare Ideen fuer RED Max

### 1. RED AI Gateway

Eine lokale Bridge fuer RED Desktop/Tauri oder einen optionalen lokalen Server.
Sie spricht intern eine RED-eigene AI-Request-Schnittstelle und kann externe
Provider oder lokale Modelle ansprechen.

Nicht im Browser erzwingen. Die Web-App bleibt leicht und local-first.

### 2. Provider Registry

RED sollte Provider als Daten definieren:

- id
- Anzeigename
- benoetigte Secrets
- Base URL
- Modellliste
- Faehigkeiten
- Datenschutzklasse
- Kostenklasse
- Local/Cloud-Marker
- Test-Endpoint

Das passt besser zu RED als verstreute Provider-Logik in UI-Komponenten.

### 3. Model Router

RED kann Aufgabenklassen definieren:

- schnell
- stark
- lokal
- privat
- coding
- vision
- reasoning
- teacher
- finance
- health

Der Router waehlt dann ein Modell nach Aufgabe, Datenschutz und Nutzerbudget.

### 4. Safe Logging

RED braucht systemweit:

- Secret-Redaction
- Raw-Logging default aus
- getrennte Debug-Modi
- keine Prompts aus Tagebuch, Tresor, Finance oder Health in Logs
- sichtbare "Was wird gesendet?"-Kontrolle fuer Nutzer

### 5. Local Admin Panel

In RED Settings kann spaeter ein "AI Gateway" Bereich entstehen:

- Provider aktivieren/deaktivieren
- API-Key lokal speichern oder Session-only halten
- Modell testen
- Datenschutzklasse sehen
- Kostenklasse sehen
- Healthcheck starten
- Logs ohne private Inhalte anzeigen

## Nicht uebernehmen

- Keine Installer, die externe Tools automatisch nachladen.
- Keine Bot-Bruecken fuer private Chats ohne explizite spaetere Freigabe.
- Keine direkte Claude/Codex-Proxy-Kompatibilitaet als Produktversprechen.
- Keine Kopie der gesamten Python-Architektur in BABAT RED.
- Keine "free model" Logik, die Nutzer ueber Providerbedingungen hinwegtaeuscht.

## RED-Max-Version

RED sollte daraus nicht "Free Claude Code in RED" machen.

Die bessere RED-Version waere:

1. `RED AI Gateway Contract`: ein kleines internes TypeScript-Interface fuer AI-Aufgaben.
2. `ProviderRegistry`: Provider werden datengetrieben beschrieben.
3. `PrivacyRouter`: entscheidet, ob eine Anfrage lokal bleiben muss.
4. `ModelRouter`: waehlt Modell nach Aufgabe, Kosten, Qualitaet und Datenschutz.
5. `GatewayStatusPanel`: zeigt Providerstatus und Risiken in den Einstellungen.
6. Optional spaeter: lokale Desktop-Bridge fuer Ollama, LM Studio oder eigene Server.

## Integrationsplan

Phase 1: Nur Dokumentation und Architekturentscheidung.

Phase 2: RED Provider Registry in `app/src/apps/ai` oder `app/src/apps/settings`
entwerfen, ohne externe Requests zu senden.

Phase 3: Bestehende RED-AI/Ollama/Groq-Konfigurationen auf Registry-Modell
vereinheitlichen.

Phase 4: Lokalen Gateway-Prototyp fuer Desktop/Tauri planen. Erst dann pruefen,
ob eine Python-, Node- oder Rust-Bridge sinnvoll ist.

Phase 5: Provider-Healthchecks und Safe-Logging testen.

## Finales Urteil

Fuer RED Max wertvoll als Architekturstudie.
Nicht geeignet als direkter Code-Import.

Empfehlung: Konzept uebernehmen, Architektur selbst bauen.

