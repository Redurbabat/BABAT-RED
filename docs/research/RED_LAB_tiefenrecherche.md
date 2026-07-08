# RED Research Lab — Tiefenrecherche (10 Projekte) → RED Sidecar-Gateway

> CRO-Analyse (Chief-Research-Officer-Blick) auf Basis der Nutzer-Tiefenrecherche „für BABAT RED
> und RED Max" (17 S.). Ziel: nur übernehmen, was RED objektiv verbessert — lizenzkonform,
> local-first, ohne den Boden zu verletzen.

## Kernthese des Reports

RED = **Browser-UI + persönliche Logik**. Schwere Fremdprojekte laufen als **isolierte Sidecars**
(vom Nutzer selbst gehostet), an die RED über ein **internes Gateway** andockt: Healthchecks,
Audit-Logging, Token-Scopes, Kill-Switches. Der eigentliche Mehrwert ist nicht „10 UIs
nebeneinander", sondern **die Fremdwerkzeuge in einen gemeinsamen Datenfluss zu zwingen**
(Recherche → RED Research, PDFs → RED Docs, Modelle → RED AI, Deploys → RED Deploy).

## Ehrlicher Boden (bindend — auch mit `RED REDUR`)

BABAT RED ist **Browser-only, local-first, kein Server**. RED kann Sidecars **nicht selbst
betreiben** (kein Docker, kein Node-Server im Auslieferungsartefakt). Umgesetzt wird deshalb die
**RED-seitige Gateway-/Adapter-Schicht**: RED ruft nur konfigurierte Endpunkte selbst gehosteter
Dienste (Muster wie Ollama-Bridge / Anthropic-Adapter). URLs/Token liegen unter `redOs` →
**Datenpaket-tabu**. Nichts läuft in RED; RED **dockt an**.

## Klassifizierung & Entscheidung

| Projekt | Lizenz | Klasse | Entscheidung | Best-Fit in RED |
|---------|--------|--------|--------------|-----------------|
| **Crawl4AI** | Apache-2.0 | Engine | ✅ direkt integrieren | RED Research — Web→Markdown (clean ingest) |
| **Stirling-PDF** | MIT | Engine | ✅ direkt integrieren | RED Docs — Merge/Split/OCR/Konvertieren |
| **Browser Use** | MIT | Engine | ✅ direkt integrieren | RED Browser — Web-Aktions-Agent |
| **Open WebUI** | Open-WebUI (Branding) | Plattform | 🔌 andocken (schon via OpenAI-Adapter) | RED AI Backbone |
| **Langflow** | MIT | Plattform | 🔌 andocken | RED Workflow — Pipelines |
| **Coolify** | Apache-2.0 | Plattform | 🔌 andocken | RED Deploy / RED Ops |
| **OpenHands** | MIT (außer enterprise/) | Plattform | 🔌 andocken | RED Developer / RED Lab |
| **Supabase** | Apache-2.0 | Plattform | 🔌 andocken (nur Sync!) | RED Auth/Sync/Realtime |
| **Dify** | Dify OSS (Zusatz) | Plattform | 🔌 andocken, mit Vorsicht | RED Workflow / AI Apps |
| **Maxun** | **AGPL-3.0** | Plattform | 🔌 andocken, KEIN Code kopieren | RED Data Ingest — Robots |

## Lizenz-Warnungen (im Panel sichtbar)

- **Maxun (AGPL-3.0):** bei modifiziertem Netzwerkdienst greifen Quellcode-Pflichten — nur sauber
  getrennt andocken, **keinen Code kopieren**.
- **Open WebUI:** Branding-Pflicht für Teile — nur andocken, nicht 1:1 rebranden.
- **Dify:** Zusatzbedingungen zu Multi-Tenant & Frontend-Branding — nie blind rebranden.
- **Supabase:** Default-Config ist NICHT produktionssicher — nie Default-Secrets deployen; bleibt
  Sync/Collab-Layer, nie die kanonische Wissensbasis.

## Umgesetzt (dieser PR-Strang)

**RED Sidecar-Gateway** (`app/src/apps/tools/sidecars/`):
- `SidecarService.ts`: `RedSidecar<TReq,TRes>` (Report-Vertrag `health()`/`execute()`),
  `sidecarFetch` (Token, Timeout, einheitliche „nicht verbunden/CORS"-Fehler), **Audit-Log**
  (rollierend `redOs.sidecarLog`, Cap 50), **Kill-Switch** (`enabled===false`), `sidecarHealth`.
- Katalog `SIDECARS` (alle 10, mit Rolle/Setup/Lizenz/Warnung) — Reihenfolge = Report-Priorität.
- Bereich **🔌 RED Sidecars** (Tools-Domäne, Tab `sidecars`): pro Dienst URL+Token+Kill-Switch,
  „Health testen", Setup-Kurzanleitung, Lizenz-Warnhinweis, Audit-Log.
- Schema `redOs.sidecars` / `redOs.sidecarLog` → **Datenpaket-tabu**.

**Capability-Engines als echte Features** (alle live):
- 🕸 **Crawl4AI → RED Research** (`tools/crawl`, `CrawlService`): `POST /crawl` → Markdown/Links/
  Metadaten → „Als Notiz speichern" (Quelle+Zeit) in RED.
- 📄 **Stirling-PDF → RED Docs** (`documents/pdftools`, `StirlingService`): multipart-Ops
  (OCR/Komprimieren/PDF→Bilder/Passwort entfernen) → Blob-Download.
- 🌐 **Browser Use → RED Web-Agent** (`tools/webagent`, `BrowserUseService`): `POST /run`
  {task, allowInternet, maxSteps} → Ergebnis/Schritte → „Als Notiz speichern".

Jeder Adapter läuft über `sidecarFetch` (Token/Timeout/Audit/Kill-Switch) und hat einen
„nicht verbunden → richte den Sidecar ein"-Fallback. Alle 7 Plattformen bleiben im Panel
andockbar (Open WebUI zusätzlich schon als OpenAI-kompatibler RED-AI-Provider).

## Bewusste Nicht-Ziele

Server/Docker in RED bündeln oder betreiben; Open WebUI/Dify-Frontend rebranden; Maxun-Code
kopieren (AGPL); Supabase als kanonische Basis. RED **dockt an, betreibt nichts**. Vor einem echten
Produktlaunch mit Multi-Tenant/Branding-Bezug (Maxun/Open WebUI/Dify): juristisches Review.

## Quelle

Nutzer-PDF „Tiefenrecherche für BABAT RED und RED Max" (17 S.), gestützt auf offizielle Repos,
Dokus, Lizenzdateien und Release-/Issue-Hinweise der jeweiligen Projekte.
