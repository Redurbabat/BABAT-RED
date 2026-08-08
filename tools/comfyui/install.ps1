# ============================================================
# 🎬 RED Media Studio — ComfyUI-Installer für Windows (Team Comfy).
# Automatisiert: Git/Python prüfen → ComfyUI klonen/updaten → venv →
# PyTorch passend zur GPU (NVIDIA-CUDA oder CPU-Fallback) → Dependencies.
# Idempotent — nochmal ausführen = Update.
#
#   powershell -ExecutionPolicy Bypass -File tools\comfyui\install.ps1 [Zielordner]
#
# Danach starten:  node tools\comfyui\supervisor.mjs [Zielordner]
# Hinweis: AMD/ROCm wird unter Windows von PyTorch nicht unterstützt →
# dort DirectML/Zluda-Setups laut ComfyUI-Doku manuell wählen.
# ============================================================
param([string]$Ziel = "$env:USERPROFILE\RED-ComfyUI")
$ErrorActionPreference = "Stop"

function Sag($t) { Write-Host "[RED] $t" -ForegroundColor Magenta }

if (-not (Get-Command git -ErrorAction SilentlyContinue)) { throw "git fehlt — https://git-scm.com/download/win" }
$py = Get-Command python -ErrorAction SilentlyContinue
if (-not $py) { throw "Python 3.10+ fehlt — https://www.python.org/downloads/" }
Sag "Python: $(python --version)"

if (Test-Path "$Ziel\.git") {
  Sag "ComfyUI existiert — Update (git pull)…"
  git -C $Ziel pull --ff-only
} else {
  Sag "Klone ComfyUI nach $Ziel …"
  git clone --depth 1 https://github.com/comfyanonymous/ComfyUI.git $Ziel
}

if (-not (Test-Path "$Ziel\venv")) {
  Sag "Erstelle virtuelle Umgebung…"
  python -m venv "$Ziel\venv"
}
& "$Ziel\venv\Scripts\Activate.ps1"
python -m pip install --upgrade pip --quiet

$backend = "cpu"
if (Get-Command nvidia-smi -ErrorAction SilentlyContinue) {
  try { nvidia-smi -L | Out-Null; $backend = "cuda" } catch { $backend = "cpu" }
}
Sag "Erkanntes Backend: $backend"
if ($backend -eq "cuda") {
  pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu124
} else {
  Sag "⚠️ Keine NVIDIA-GPU gefunden — CPU-Fallback (langsam, aber funktioniert)."
  pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cpu
}

Sag "Installiere ComfyUI-Dependencies…"
pip install -r "$Ziel\requirements.txt" --quiet

New-Item -ItemType Directory -Force -Path "$Ziel\red-logs" | Out-Null
Sag "✅ Fertig. Starten mit Watchdog:  node tools\comfyui\supervisor.mjs `"$Ziel`""
Sag "Dann in BABAT RED → 🔌 Sidecars → ComfyUI → URL http://127.0.0.1:8188 eintragen."
