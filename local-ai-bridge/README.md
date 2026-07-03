# 🌉 RED Local AI Bridge

Damit die **RED-Webseite** (`babat-red.vercel.app`, HTTPS) mit deinem **lokalen Ollama**
sprechen kann, ohne dass die Vercel-Seite direkt `localhost` ansprechen muss.

Die Bridge ist ein winziger Server, der **auf deinem Laptop** läuft. Er:
- nimmt Anfragen der RED-Webseite entgegen (nur von erlaubten Adressen — **CORS-Schutz**),
- prüft ein **geheimes Zugangswort** (Secret),
- und leitet sie an Ollama unter `http://localhost:11434` weiter.

Alles bleibt lokal. Für Ollama ist **kein API-Key** nötig.

---

## 1. Ollama starten

Falls noch nicht installiert: [ollama.com](https://ollama.com) → installieren.

```bash
# ein Modell holen (Beispiel)
ollama pull qwen3:8b

# Ollama läuft danach automatisch im Hintergrund unter http://localhost:11434
# (Windows/Mac: als App; Linux: `ollama serve`)
```

> Mit der Bridge musst du **kein** `OLLAMA_ORIGINS` setzen — die Bridge kümmert
> sich um CORS. Ollama nur „normal" laufen lassen.

## 2. Bridge einrichten & starten

```bash
cd local-ai-bridge
npm install           # installiert express (einmalig)

cp .env.example .env  # dann .env öffnen und RED_BRIDGE_SECRET setzen
npm start
```

Du solltest sehen:

```
🌉 RED Local AI Bridge läuft auf http://localhost:8787
   → leitet weiter an Ollama: http://localhost:11434
   → Secret aktiv
```

Schnelltest im Browser oder Terminal:

```bash
curl http://localhost:8787/health
# {"ok":true,"bridge":"red-local-ai","ollama":"http://localhost:11434","secretRequired":true}
```

## 3. RED mit der Bridge verbinden

In der Webseite: **🤖 RED AI → 🧠 KI-Anbieter → 🦙 Lokal (Ollama)**:

- **Server-Adresse:** `http://localhost:8787`  ← die Bridge, nicht 11434
- **Bridge-Secret:** genau die Zeichenkette aus deiner `.env` (`RED_BRIDGE_SECRET`)
- **Modell:** z. B. `qwen3:8b`
- **„Verbindung testen"** → 🟢 verbunden. Fertig.

Danach denken RED CEO, alle Agenten, das Gedächtnis und der Karten-Teacher
über dein lokales Modell — privat, kostenlos, auf deinem Gerät.

---

## Endpunkte

| Methode | Pfad | Zweck |
|---|---|---|
| `GET`  | `/health`   | Statuscheck (ohne Secret) |
| `GET`  | `/api/tags` | Modell-Liste (Ollama-Format) |
| `POST` | `/api/chat` | Chat, auch streamend (Ollama-Format: `{ model, messages, stream }`) |

## Konfiguration (`.env`)

| Variable | Standard | Bedeutung |
|---|---|---|
| `PORT` | `8787` | Port der Bridge |
| `OLLAMA_URL` | `http://localhost:11434` | Adresse deines Ollama |
| `ALLOWED_ORIGIN` | `https://babat-red.vercel.app,http://localhost:5173` | erlaubte Webseiten (Komma-getrennt) |
| `RED_BRIDGE_SECRET` | *(leer)* | Zugangswort; leer = Schutz aus |

## Sicherheit

- Die Bridge nimmt nur Anfragen von den in `ALLOWED_ORIGIN` genannten Seiten an.
- Ohne passendes `x-red-secret` gibt es **401**.
- Sie hört nur lokal — solange du keinen Port nach außen freigibst, ist sie aus
  dem Internet nicht erreichbar.
- Das Secret ist kein Passwort für sensible Daten, sondern verhindert, dass eine
  andere lokale App versehentlich dein Ollama benutzt.

## Voraussetzungen

Node.js **18+** (nutzt das eingebaute `fetch`). Prüfen: `node -v`.
