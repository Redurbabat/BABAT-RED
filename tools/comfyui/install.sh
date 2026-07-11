#!/usr/bin/env bash
# ============================================================
# 🎬 RED Media Studio — ComfyUI-Installer (Team Comfy).
# Automatisiert: Git/Python prüfen → ComfyUI klonen (oder updaten) →
# venv → PyTorch passend zur GPU (CUDA / ROCm / CPU-Fallback) →
# Dependencies. Idempotent: nochmal ausführen = Update.
#
#   bash tools/comfyui/install.sh [zielordner]     (Standard: ~/RED-ComfyUI)
#
# Danach starten:  node tools/comfyui/supervisor.mjs [zielordner]
# Doku: docs/RED_STUDIO_COMFYUI.md
# ============================================================
set -euo pipefail

ZIEL="${1:-$HOME/RED-ComfyUI}"
REPO="https://github.com/comfyanonymous/ComfyUI.git"

sag()  { printf '\033[1;35m[RED]\033[0m %s\n' "$*"; }
fehl() { printf '\033[1;31m[RED]\033[0m %s\n' "$*" >&2; exit 1; }

# --- Voraussetzungen ---
command -v git >/dev/null 2>&1 || fehl "git fehlt — bitte installieren (z. B. apt install git / brew install git)."
PY=""
for k in python3.12 python3.11 python3.10 python3; do
  if command -v "$k" >/dev/null 2>&1; then PY="$k"; break; fi
done
[ -n "$PY" ] || fehl "Python 3.10+ fehlt — bitte installieren."
sag "Python: $($PY --version 2>&1)"

# --- ComfyUI holen / updaten ---
if [ -d "$ZIEL/.git" ]; then
  sag "ComfyUI existiert — Update (git pull)…"
  git -C "$ZIEL" pull --ff-only
else
  sag "Klone ComfyUI nach $ZIEL …"
  git clone --depth 1 "$REPO" "$ZIEL"
fi

# --- venv ---
if [ ! -d "$ZIEL/venv" ]; then
  sag "Erstelle virtuelle Umgebung…"
  "$PY" -m venv "$ZIEL/venv"
fi
# shellcheck disable=SC1091
. "$ZIEL/venv/bin/activate"
python -m pip install --upgrade pip -q

# --- GPU erkennen → passendes PyTorch ---
BACKEND="cpu"
if command -v nvidia-smi >/dev/null 2>&1 && nvidia-smi -L >/dev/null 2>&1; then
  BACKEND="cuda"
elif command -v rocminfo >/dev/null 2>&1 && rocminfo >/dev/null 2>&1; then
  BACKEND="rocm"
elif [ "$(uname)" = "Darwin" ]; then
  BACKEND="mps"
fi
sag "Erkanntes Backend: $BACKEND"

case "$BACKEND" in
  cuda) pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu124 ;;
  rocm) pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/rocm6.2 ;;
  mps)  pip install torch torchvision torchaudio ;;
  cpu)  sag "⚠️ Keine GPU gefunden — CPU-Fallback (langsam, aber funktioniert)."
        pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cpu ;;
esac

sag "Installiere ComfyUI-Dependencies…"
pip install -r "$ZIEL/requirements.txt" -q

mkdir -p "$ZIEL/red-logs"
sag "✅ Fertig. Starten mit Watchdog:"
sag "   node tools/comfyui/supervisor.mjs \"$ZIEL\""
sag "Dann in BABAT RED → 🔌 Sidecars → ComfyUI → URL http://127.0.0.1:8188 eintragen."
