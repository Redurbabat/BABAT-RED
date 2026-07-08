# RED Tool Permissions

Werkzeuge sind in `kernel/tools/ToolRegistry.ts` je Domäne definiert; jeder Agent bekommt
über `kernel/agents/CapabilityManifest.ts` nur SEINE Tools (nicht „100 Tools").

## Zwei-Ebenen-Freigabe (`kernel/tools/ToolPolicy.ts`)
1. **Manifest** (statisch): Tool im Agenten-Manifest? Kein privater Scope? Sonst `verboten`.
2. **Trust-Ledger** (dynamisch, `apps/ai/trust`): schreibende Tools brauchen Tier `auto`
   (≥10 Läufe & ≥90 % ok) — sonst `freigabe_noetig`. Lesende Tools sind erlaubt.

## Regeln
- Lesen < Schreiben < Extern-Wirken (PR/Deploy) — steigendes Vertrauen nötig.
- Keine Shell-/Datei-Tools ohne echte Sandbox (nur der freigegebene RED-Code-Ordner).
- Jeder KI-Aufruf läuft durch den Ops-Trace (`apps/ai/ops`) — „kein Agent ohne Trace".
