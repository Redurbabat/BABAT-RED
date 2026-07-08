# RED Max Architecture (v2) — der Research-Report, local-first realisiert

> Grundlage: der Nutzer-Report „RED Max Research Report" (2026-07-07, Kopie in
> `docs/reports/`). Der Report entwirft ein **mehrschichtiges Autonomous AI OS**.
> Dieses Dokument übersetzt seine Ideen in die **local-first-Verfassung** von
> BABAT RED. Es ersetzt NICHT `docs/RED_ARCHITEKTUR_REGELN.md` und
> `docs/RED_LEARNING_SPACE_NEXT.md` (die den Server-Rewrite schon abgelehnt haben),
> sondern konkretisiert, **welche Report-Ebenen wir additiv umsetzen und wie**.

## 0. Sicherheits-Boden (steht über allem, auch über `RED REDUR`)

Private Daten — Notiz-**Inhalt**, Tagebuch, Tresor, Intima, API-Keys — verlassen das
Gerät **nie im Klartext**. Der EINZIGE erlaubte Server-Touch ist der bestehende
**E2E-verschlüsselte Cloud-Backup** (`apps/settings/cloud/CloudService.ts` → Tabelle
`user_backup_e2e`, **nur Chiffrat**; Schlüssel nur im Speicher). Referenzen:
`RED_CONSTITUTION.md` (Boden + REGEL 33), `docs/RED_ARCHITEKTUR_REGELN.md`
(`ARCH-source-of-truth`, `ARCH-private-never-leaves`, `ARCH-consent-before-model`).

## 1. Report-Ebenen → BABAT-RED-Realisierung (adopt / reject)

| Report-Ebene | Empfehlung | Entscheidung | Realisierung in BABAT RED |
|---|---|---|---|
| **engines/ai** | Claude Code + Anthropic SDKs | **adopt (Konzept)** | Provider-agnostischer LLM-Layer `apps/ai/agenten/services/OllamaService.ts` (`kiChat` = ein Choke-Point; Groq/OpenRouter/DeepSeek/Ollama). Keys nur lokal. |
| **engines/mcp** | MCP-Server + TS-SDK | **adopt (gestuft)** | `docs/RED_MCP_PLAN.md` M0/M1 aktiv (Vault-Export + RED-Datenpaket); M2 = lokaler **stdio, read-only** MCP-Server, kein Netz-Port. |
| **engines/orchestration** | LangGraph (Python) | **reject (Server/Python)** | **loop/conductor lokal**: `apps/ai/conductor` bündelt deterministische Workflows (unten). |
| **engines/rag + memory** | LlamaIndex + Supabase/pgvector | **reject als Backplane** | Lokales Memory: `redOs.notizen` + `MemoryService` (kurz/mittel/lang) + MemoryRank/Connections. Kein Server-Vektorspeicher für Private. |
| **storage (Backplane)** | Supabase/Postgres/pgvector | **reject für Private** | Quelle der Wahrheit = localStorage `meinOrganizer_v4`. Server nur E2E-Backup-Chiffrat. |
| **engines/web** | Playwright + browser-use | **später/separat** | Kein Autonom-Browser im Kern; ggf. eigenes Repo/Staging (FADP/Risiko). |
| **loop/verify** | Promptfoo + DeepEval | **adopt (lokal)** | **RED Trust**: deterministische Verifier + **Trust-Ledger** (`watch→queue→auto`). „kein Commit ohne Verifier." |
| **loop/conductor** | autonomer Tick | **adopt (lokal)** | **RED Conductor**: `tick()` fährt Morning Brief / Vault-Cleanup / Discover / fällige Recall durch das Verify-Gate; App-Start-Hook + Button, kein Wall-Clock-Server. |
| **ops/costs + evals + telemetry** | LiteLLM + Langfuse | **adopt (lokal)** | **RED Ops**: Trace + Kosten je `kiChat`-Aufruf in `redOs.opsLog`, Budget-Tiers (Hobby/Startup/Production) aus dem Report-Kostenmodell. |
| **apps/brain (Vault)** | Claudesidian/Obsidian | **schon gebaut** | `apps/brain/reasoning` + VaultExport/Import (Rückkopplungsschleife). |
| **UI** | Next.js + shadcn + Motion + XYFlow | **reject (Rewrite)** | Bestehender **Wow-Baukasten** (`components/wow`, Canvas-2D). |
| **Monetarisierung** | Stripe/Paddle/Lemon | **später** | Erst wenn digitale Produkte real starten. |

## 2. Der lokale „Autonomous-OS"-Kern (was wir bauen)

Report-Kernsatz — **„kein Agent ohne Trace, kein Commit ohne Verifier, keine Autonomie
ohne Ledger"** — 1:1 lokal umgesetzt:

```
                 ┌─────────────── RED Conductor (loop/conductor) ───────────────┐
   App-Start ──▶ │ tick(): Morning Brief · Vault-Cleanup · Discover · Recall     │
   / Button      └──────────────┬───────────────────────────────────────────────┘
                                │  jede Aktion
                                ▼
        RED Trust (loop/verify): verifiziere() ──ok?──▶ anwenden  ──▶ Trust-Ledger
                                │ nein                                 (watch→queue→auto)
                                ▼ blockiert
        RED Ops (ops): jeder kiChat-Aufruf → Trace + Kosten → opsLog + Budget-Tier
```

- **Trace** = `redOs.opsLog` (Choke-Point um `kiChat`).
- **Verifier** = deterministische Checks (Notiz nicht leer, kein Privat-Leak, gültiges Ziel).
- **Ledger** = `redOs.trustLedger`, Tier steigt mit ≥10 Läufen & ≥90 % ok, fällt bei Drift.

Alles unter `redOs` → automatisch **Datenpaket-tabu** (kein Export der Keys/Traces).

## 3. Ordner-Mapping (Report `engines/apps/loop/ops` → real)

Wir führen **keine** neuen Top-Level-Ordner ein (REGEL 33). Die Report-Zonen sind
**Rollen**, keine Verzeichnisse, und liegen in der `ai`-Domäne:

| Report-Zone | Real (BABAT RED) |
|---|---|
| `loop/conductor` | `app/src/apps/ai/conductor/` |
| `loop/verify` | `app/src/apps/ai/trust/` |
| `ops/costs·evals·telemetry` | `app/src/apps/ai/ops/` |
| `engines/ai·router` | `app/src/apps/ai/agenten/` (OllamaService) |
| `apps/brain·finance·…` | die bestehenden 11 Domänen unter `apps/` |

## 4. Kostenmodell (aus dem Report, lokal nutzbar)

`daily_total = quiet_ticks·cheap_triage + actionable·(conductor + verifier + worker) +
optional_reviews`. Fable-Annahme `$10/M in`, `$50/M out`. Budget-Tiers:
**Hobby ≈ $91/M**, **Startup ≈ $281/M**, **Production ≈ $960/M**. RED Ops zeigt den
lokal geschätzten Spend gegen den gewählten Tier — damit „RED kalkulierbar bleibt"
(Report: teuerste Fehler entstehen durch Scheduling/Rollen, nicht im UI).

## 5. Reihenfolge (OS-first, UX-second — wie im Report)
1. Diese Doku (scope freeze). 2. **RED Ops** (Traces/Kosten). 3. **RED Trust**
(Verify/Ledger). 4. **RED Conductor** (Tick). 5. Doku-Sync. Premium-UI danach mit dem
bestehenden Wow-Baukasten — kein Rewrite.

## 6. RED MAX Autonomous Mode (der sichtbare Orchestrator, PRs #279–#283)

Die Ebenen aus §2 sind jetzt zu einer **sichtbaren, gate-getriebenen Pipeline** verbunden:
Bereich 🟥 **RED MAX** (`app/src/apps/ai/redmax/`, Tab `redmax`). Ziel eingeben → ▶ Start →
**Verstehen (Planner) · Research (Sidecar, optional) · Plan (Gate) · Bauen (RED Code) ·
Verify (RED Trust) · Bericht (Vault)** — mit Freigaben und Rollback. RED MAX **doppelt nichts**:
es nutzt `kiChat`/ATLAS (Planner), Sidecars (Research), `baueKnowledgeDna` (Memory-Priorisierung),
RED Code (`entwicklerAktion`/`sichereSchreibe`, Builder), RED Trust (`verifiziere`/Ledger, Verify),
RED Ops (automatischer Trace), Reasoning (`setzeAbschnitt`, Reporter). Details + „12-Systeme→Status":
`docs/RED_MAX_AUTONOMOUS.md`. Boden unverändert: kein Server, kein Dauer-Daemon, nur der
freigegebene Ordner beschreibbar, Privates nie ans Modell, `redOs.redmax` export-tabu. Echte
Tests/Builds/`git` bleiben browser-unmöglich → Sidecar/Nutzer (nicht vorgetäuscht).
