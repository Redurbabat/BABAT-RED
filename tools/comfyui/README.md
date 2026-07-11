# 🎬 RED Media Studio — ComfyUI-Setup & Betrieb

Kurzanleitung für die Skripte in diesem Ordner. Architektur & Feature-Status:
[`docs/RED_STUDIO_COMFYUI.md`](../../docs/RED_STUDIO_COMFYUI.md).

BABAT RED steuert ComfyUI **komplett im Hintergrund** — du arbeitest nur in RED
(AI Council → 🎬 Media Studio). ComfyUI läuft als eigener Dienst auf deinem
Rechner; RED dockt über die offizielle API an (kein ComfyUI-Code im Repo).

## Voraussetzungen

- **Git** und **Python 3.10+**
- Für Tempo: eine GPU (NVIDIA/CUDA oder AMD/ROCm). Ohne GPU läuft alles per
  CPU-Fallback — korrekt, aber langsam.
- **Node.js** (für Supervisor & Ordner-Watch) — hast du durch RED bereits.

## 1. Installieren (einmalig, erkennt die GPU automatisch)

```bash
# Linux / macOS
bash tools/comfyui/install.sh                 # optional: Zielordner als 1. Argument

# Windows (PowerShell)
powershell -ExecutionPolicy Bypass -File tools\comfyui\install.ps1
```

Klont ComfyUI nach `~/RED-ComfyUI`, legt eine venv an und installiert PyTorch
passend zur GPU (CUDA cu124 / ROCm 6.2 / Apple MPS / CPU). **Nochmal ausführen =
Update.**

## 2. Starten (mit Watchdog)

```bash
node tools/comfyui/supervisor.mjs             # optional: Zielordner, --port, --origin
```

Startet ComfyUI mit dem nötigen `--enable-cors-header` (sonst blockt der
Browser den Zugriff!), prüft alle 10 s die Gesundheit, startet bei Absturz
automatisch neu und schreibt Logs nach `~/RED-ComfyUI/red-logs/`.
Beenden mit `Ctrl+C`.

Sicherer (CORS nur für deine RED-URL):
```bash
node tools/comfyui/supervisor.mjs --origin https://babat-red.vercel.app
```

## 3. In RED verbinden

1. **🔌 Sidecars** öffnen → **ComfyUI** → URL `http://127.0.0.1:8188` eintragen
   → **Health-Test** klicken (muss grün werden).
2. **AI Council → 🎬 Media Studio** öffnen. Fertig.

## 4. Modelle einlegen

Dateien in die passenden Ordner unter `~/RED-ComfyUI/models/` legen, dann im
Studio-Tab **Modelle & GPU → 🔄 Aktualisieren**:

| Typ | Ordner |
|-----|--------|
| Checkpoints (SD1.5/SDXL/Flux) | `checkpoints/` |
| LoRA | `loras/` |
| VAE | `vae/` |
| Upscaler | `upscale_models/` |
| ControlNet | `controlnet/` |
| Embeddings | `embeddings/` |

Quellen: Hugging Face, Civitai (Lizenz je Modell beachten). RED lädt **keine**
Modelle herunter (Browser darf nicht in Systemordner schreiben) — bewusst
ehrlich statt vorgetäuscht.

## 5. Automatik: Ordner überwachen (optional)

Jedes neue Bild in einem Ordner automatisch durch einen Workflow schicken
(z. B. Auto-Upscale eines Ablage-Ordners):

```bash
# Workflow vorher in ComfyUI als „Save (API Format)" exportieren (muss einen LoadImage-Node haben)
node tools/comfyui/watch-folder.mjs ~/Dropzone mein-upscale.json
node tools/comfyui/watch-folder.mjs --selftest    # nur die Kernlogik prüfen
```

Verarbeitete Dateien wandern nach `~/Dropzone/verarbeitet/`.

## Fehlerbehebung

| Symptom | Lösung |
|---------|--------|
| Health-Test bleibt rot | Läuft der Supervisor? Stimmt Port 8188? Firewall? |
| „Sidecar-Zugriff abgelehnt" | Falls du ein Token gesetzt hast: im Sidecars-Panel eintragen. |
| Bilder erscheinen nicht | ComfyUI-Log ansehen (`red-logs/`) — meist fehlt ein Modell im Graph. |
| Sehr langsam | Kein GPU-PyTorch installiert → `install.sh` prüft die GPU neu; sonst CPU-Fallback. |
| Browser blockt Anfragen (CORS) | Supervisor benutzen (setzt den Header) statt ComfyUI von Hand zu starten. |
