from typing import Any

from fastapi import FastAPI
from pydantic import BaseModel

try:
    import browser_use  # noqa: F401
    BROWSER_USE_INSTALLED = True
except Exception:
    BROWSER_USE_INSTALLED = False

app = FastAPI(title="RED Browser Use Worker", version="0.1.0")


class RunRequest(BaseModel):
    task: str
    allowInternet: bool | None = True
    maxSteps: int | None = 20
    domains: list[str] | None = None


@app.get("/health")
def health() -> dict[str, Any]:
    return {
        "ok": True,
        "service": "browseruse",
        "browser_use_installed": BROWSER_USE_INSTALLED,
    }


@app.post("/run")
def run_task(payload: RunRequest) -> dict[str, Any]:
    # This endpoint is intentionally safe by default until an LLM provider is configured.
    return {
        "ok": True,
        "status": "accepted",
        "note": "Worker is online. Configure an LLM provider/API key to execute real browser tasks.",
        "echo": payload.model_dump(),
    }
