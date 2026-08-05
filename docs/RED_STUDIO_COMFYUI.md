# 🎬 RED Media Studio — ComfyUI-Integration (Team Comfy)

> Session 2026-07-11, Branch `claude/comfyui-babat-red-integration-7ohjbt`.
> BABAT RED steuert ComfyUI vollständig im Hintergrund — der Nutzer arbeitet nur in RED.

## 1. Architektur-Entscheidung (bindend)

**RED wird keine „ComfyUI-App", sondern besitzt eine AI-Media-Engine-Abstraktion**
(Empfehlung aus dem Master-Prompt, bewusst übernommen):

```
RED Media Studio (UI, Tab "mediastudio", ai-Domäne)
        │
   MediaEngine (Interface: bereit/modelle/system/starte/status/abbrechen/bild/upload)
        │
   ComfyUiEngine  ← heute            Forge / A1111 / InvokeAI … ← später, UI bleibt gleich
        │  (offizielle HTTP/WS-API, über den Sidecar-Gateway)
   ComfyUI-Sidecar beim Nutzer (127.0.0.1:8188, GPL-3.0, KEIN Code im Repo)
```

Warum so — und nicht anders:

| Entscheidung | Begründung |
|---|---|
| ComfyUI als **Sidecar**, nicht eingebettet | RED ist eine Browser-App (local-first, kein Server). ComfyUI braucht Python+GPU → läuft als vom Nutzer gehosteter Dienst; RED dockt nur an (Muster Crawl4AI/Whisper/Stirling, `SidecarService`). |
| **Nur offizielle API**, kein Code kopiert | Master-Prompt-Regel + ComfyUI ist GPL-3.0 — Kopieren würde das Repo infizieren. Verwendete Endpunkte: `POST /prompt`, `GET /history/<id>`, `GET /queue`, `POST /interrupt`, `GET /view`, `GET /object_info/<Node>`, `GET /system_stats`, `POST /upload/image`, `GET /embeddings`, `WS /ws`. |
| **MediaEngine-Interface** dazwischen | Engine austauschbar/aktualisierbar ohne UI-Umbau (Master-Prompt-Regel „modular"). Neue Engines: nur `ENGINES[]` in `MediaEngine.ts` erweitern. |
| Installation/Start/Watchdog als **Repo-Skripte** | Browser können nichts installieren/starten — ehrlich gelöst statt vorgetäuscht: `tools/comfyui/install.sh|.ps1` + `supervisor.mjs` (siehe §3). |
| Bilder in **IndexedDB** (`redOsStudioMedia`) | localStorage-Budget (~5 MB) — nur Job-METADATEN liegen in `redOs.mediaStudio` (Jobs Cap 100, eigene Workflows Cap 20/60 KB). Muster spaceMedia. |
| **Eigene Workflows (API-JSON-Import)** statt 20 fest verdrahtete Video-Builder | Video/ControlNet/IP-Adapter/AnimateDiff hängen an Custom-Nodes+Modellen, die beim Nutzer erst existieren müssen. Der JSON-Import macht JEDEN ComfyUI-Workflow sofort in RED nutzbar (RED würfelt nur den Seed neu); dedizierte Builder folgen, wenn ein Standard-Setup feststeht. |
| `redOs.mediaStudio` → **Datenpaket-tabu** | Liegt unter `redOs` wie alle Sidecar-/Token-Daten. |

## 2. Was gebaut ist (Master-Prompt → Status, ehrlich)

| Master-Prompt-Punkt | Status |
|---|---|
| Installation automatisieren (git, venv, deps, CUDA/ROCm/CPU, Updates) | ✅ `tools/comfyui/install.sh` (Linux/macOS, erkennt CUDA→cu124, ROCm→rocm6.2, MPS, CPU-Fallback; idempotent = Update) + `install.ps1` (Windows, CUDA/CPU; ROCm gibt es unter Windows nicht → ehrlicher Hinweis). |
| Startup, Überwachung, Neustart, Logs, Health | ✅ `tools/comfyui/supervisor.mjs`: Start aus venv **mit `--enable-cors-header`** (sonst blockt der Browser!), Health-Poll `/system_stats` alle 10 s (3 Fehlschläge → Kill+Neustart), Crash-Backoff 5→60 s, Tageslogs in `<ziel>/red-logs/`, sauberes Ctrl+C. |
| Workflow-Engine Text→Bild, Bild→Bild, Upscaling, Inpainting, LoRA, **ControlNet** | ✅ eigene Graph-Builder (`data/comfyWorkflows.ts`, API-Format selbst gebaut). ControlNet über native Nodes (Canny→ControlNetApplyAdvanced). **Inpainting mit 🖌 Maskeneditor** (Maske direkt im Browser malen → RGBA-Composite → LoadImage-MASK), kein Alpha-Bild nötig. |
| Video, IP-Adapter, Depth/Pose/Segmentation, Animation, Face Restore, BG-Removal | 🔌 über **eigene Workflows** (API-JSON-Import, §1) sofort nutzbar; feste Builder = Zukunft (Depth/Pose brauchen `comfyui_controlnet_aux`-Nodes beim Nutzer). |
| Prompt-Wildcards | ✅ `{rot|grün|blau}` wird pro Job zu EINER zufälligen Option aufgelöst (`expandiereWildcards`) — echte Vielfalt mit „Variationen". |
| Dashboard / Übersicht | ✅ 📊 Übersicht-Tab (Landing): Engine-Kurzstatus, Kennzahlen (Bilder/Jobs/Favoriten/Prompts), letzte Bilder, ⚡ Schnell-Start. |
| Batch Rendering | ✅ `batch_size` 1–8 (ein Job) **+ Variationen** 1–8 (mehrere Jobs, je eigener Seed) **+ Multi-Bild-Batch** (mehrere Quellbilder → je ein img2img/upscale/ControlNet-Job). |
| Workflow-Bibliothek (Portrait/Anime/Realistisch/Produktfoto/Werbung/Thumbnail/Instagram/Poster/Storyboard/Logo/Wallpaper/Album-Cover) | ✅ 12 Stil-Presets (`data/stilPresets.ts`, modell-neutral, `{motiv}`-Platzhalter). TikTok-Video/Film = Video → siehe oben. |
| Model Manager (erkennen, Versionen, LoRA/ControlNet/VAE/Embeddings, Speicher) | ✅ lesend über `/object_info` + `/embeddings` (Checkpoints/LoRAs/VAEs/Upscaler/ControlNets/Embeddings) + VRAM/RAM-Anzeige. **Downloads macht RED bewusst nicht** (Browser kann nicht auf die Modell-Ordner schreiben) — Ordner-Anleitung in §4. |
| Job Queue (mehrere Jobs, Abbrechen, Retry, Historie) | ✅ Engine-Queue + RED-Verlauf (Cap 100), Abbrechen einzeln **+ 🛑 Alle abbrechen** (`/queue`-delete + `/interrupt`), 🔁 **Wiederholen** (Fehler/Abbruch → neu einreihen, `wiederholeJob`), ✏️ Bearbeiten (Formular-Prefill), Fortschritt (WS best-effort + Poll 1,5 s), verfolgt Jobs nach App-Neustart weiter. Prioritäten/Pause = Zukunft (ComfyUI-API kennt kein natives Pause/Prio). |
| Galerie / Bild-Verwaltung | ✅ 🖼 Galerie-Tab (Raster über alle fertigen Bilder) + ⭐ **Favoriten** (überleben die Verlaufs-Cap-Eviction) + Favoriten-Filter + 🔁 **Iterations-Schleife** je Bild: 🔍 upscalen und 🎨 als img2img-Ausgangsbild weiterentwickeln (Blob wird erneut zur Engine hochgeladen). |
| GPU-Manager (VRAM/RAM/Auslastung) | ✅ `/system_stats` (VRAM/RAM frei/total je Gerät, Version, Queue-Länge) **+ 🧹 VRAM freigeben** (`/free` — Modelle entladen). Temperatur/Takt liefert die API nicht → Zukunft (Sidecar-Erweiterung). |
| UI (Dashboard/Generator/Modelle/Queue/Verlauf/GPU/Einstellungen/Logs) | ✅ 4 Studio-Tabs: Generator · Warteschlange & Verlauf · Modelle & GPU · Prompts & Workflows. Logs liegen beim Supervisor (`red-logs/`) — RED zeigt Engine-Fehler je Job. |
| Dateiverwaltung (Prompts, Seeds, Workflow, Bilder, Metadaten) | ✅ jeder Job speichert Prompt/Negativ/Seed/Steps/CFG/Größe/Modell/LoRA/Sampler/Dauer; Bilder als PNG-Download. |
| Suche | ✅ Prompt-Bibliothek durchsuchbar; Verlauf zeigt alle Metadaten. |
| Prompt-Bibliothek (speichern, Favoriten, Tags) | ✅ `redOs.mediaStudio.prompts`. |
| AI Director (Workflow/Modell/Auflösung/CFG/Steps automatisch) | ✅ `StudioDirector.ts` über den EINEN `kiChat`-Choke-Point (Ops-Trace greift), JSON mit Reparatur-Runde; rein beratend — Start bleibt beim Nutzer. **✨ Prompt-Verbesserer** (`verbesserePrompt`) baut einen groben/deutschen Prompt zu einem dichten englischen SD-Prompt aus. |
| Automation (Ordner überwachen, Zeitpläne, Webhooks, API) | ✅ **Ordner-Watch** als ehrliches Node-Helferskript `tools/comfyui/watch-folder.mjs` (Browser kann keine Ordner überwachen): neues Bild im Eingang → hochladen → in alle LoadImage-Nodes eines API-Workflows setzen → Job starten → nach `verarbeitet/` verschieben. `--selftest` prüft die Kernlogik. Zeitpläne/Webhooks = Zukunft. |
| Dateiverwaltung / Portabilität | ✅ Config-**Export/Import** (Prompts + eigene Workflows als JSON, duplikatsicherer Merge) + 🏷 **Workflow aus ComfyUI-PNG lesen** (`pngMeta.ts` — der in jedes erzeugte Bild eingebettete Workflow wird aus den tEXt-Chunks reproduziert). |
| Creator Studio / Movie Studio | ✅ Bild-Seite: 🎬 **Storyboard/Serien-Batch** (eine Szene pro Zeile → je ein Job, gemeinsamer Stil/Preset/Zusatz — für Storyboards, Film-Frames, Produktserien, Social-Batches) + Format-Presets (Thumbnail/Instagram/Poster/Storyboard). Video-Pipeline = Zukunft (siehe Video). RED hat zusätzlich `ai/creator` für Content-Planung. |
| REST API / WebSocket / Streaming | Nicht nötig als Eigenbau: die ComfyUI-API **ist** die API; RED konsumiert sie inkl. WS-Live-Progress. RED selbst betreibt keine Server (Local-First-Boden). |
| Sicherheit (Sandbox, Keys, Rate Limits, Logs) | ✅ Sidecar-Gateway: Kill-Switch, optionales Token, Audit-Log (Cap 50), nur 127.0.0.1 gebunden; CORS auf Wunsch per `--origin` auf die RED-URL beschränkt. `redOs` = Datenpaket-tabu. |
| Performance (Caching, Lazy, Async, Multi-GPU-Vorbereitung) | ✅ Modul lazy geladen; ComfyUI cached Modelle selbst; Multi-GPU zeigt `/system_stats` bereits als Geräteliste. |
| Tests | ✅ `tools/e2e/test-mediastudio.mjs` (gemockter ComfyUI-Server: stats/object_info/prompt/history/view → echter Job-Durchlauf bis zum Bild) + Smoke-Tab `council/mediastudio`. |
| Zukunft Flux/SDXL/Wan/Hunyuan/LTX/CogVideo | ✅ architektonisch: alles, was ComfyUI kann, kommt über Checkpoints + eigene Workflows herein — ohne RED-Umbau. |

## 3. Setup (einmalig, 3 Schritte)

```bash
# 1) Installieren (erkennt GPU automatisch; nochmal ausführen = Update)
bash tools/comfyui/install.sh              # Windows: powershell -File tools\comfyui\install.ps1

# 2) Starten mit Watchdog (setzt --enable-cors-header, Logs in red-logs/)
node tools/comfyui/supervisor.mjs

# 3) In BABAT RED: 🔌 Sidecars → ComfyUI → URL http://127.0.0.1:8188 → Health-Test
#    Danach: AI Council → 🎬 Media Studio
```

## 4. Modelle einlegen (Model Manager liest sie automatisch)

| Datei | Ordner in `~/RED-ComfyUI/models/` |
|---|---|
| Checkpoints (SD1.5/SDXL/Flux `.safetensors`) | `checkpoints/` |
| LoRA | `loras/` |
| VAE | `vae/` |
| Upscaler (ESRGAN & Co.) | `upscale_models/` |
| ControlNet | `controlnet/` |
| Embeddings/Textual Inversion | `embeddings/` |

Quellen: Hugging Face, Civitai (Lizenz je Modell beachten). Nach dem Ablegen im
Studio-Tab „Modelle & GPU" → 🔄 Aktualisieren.

## 5. Dateien dieser Integration

- `app/src/apps/ai/mediastudio/` — Modul (UI + `services/` MediaEngine·ComfyUiEngine·StudioService·StudioDirector·studioMedia + `data/` comfyWorkflows·stilPresets)
- `app/src/database/schema.ts` — `MediaStudioState` (additiv, `redOs.mediaStudio`)
- `app/src/apps/tools/sidecars/services/SidecarService.ts` — Katalog-Eintrag `comfyui`
- `tools/comfyui/` — install.sh · install.ps1 · supervisor.mjs · watch-folder.mjs (Ordner-Automation, `--selftest`)
- `tools/e2e/test-mediastudio.mjs` — E2E gegen Mock-Engine
- Verdrahtung: TabId `mediastudio` (redOsSpaces), moduleRegistry (+ Gruppe „Denk-Werkzeuge"), navigationRegistry (ai-Domäne), redOsRouter, smoke-TABS

## 6. Harte Grenzen (auch künftig einhalten)

1. **Kein ComfyUI-Code ins Repo** (GPL-3.0) — nur API.
2. RED betreibt **keine Server** — Engine hostet der Nutzer.
3. Privates (Tresor/Tagebuch/Intima) geht **nie** an die Engine oder den Director.
4. Engine-Zugang (`redOs.sidecars.comfyui`, `redOs.mediaStudio`) bleibt **Datenpaket-tabu**.
5. Bilder nie in localStorage — IndexedDB only.
