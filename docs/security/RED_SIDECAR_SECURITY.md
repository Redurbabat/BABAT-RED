# RED Sidecar Security

RED betreibt keine Dienste — es dockt an vom Nutzer selbst gehostete Sidecars an
(`apps/tools/sidecars`). Sicherheits-Anforderungen an einen Sidecar:

- **Sandbox:** Docker/Container, nur der freigegebene Workspace, KEINE privaten Ordner.
- **Netzwerk:** standardmäßig aus; nur nötige Egress-Ziele.
- **Rechte:** keine Adminrechte; CPU/RAM/Timeout-Limits.
- **Kein Shell-/Datei-Zugriff** aus dem Browser, bis eine echte Sandbox besteht.
- **Auth:** Token pro Dienst (`Authorization: Bearer`), Kill-Switch (`enabled:false`),
  Audit-Log (`redOs.sidecarLog`). Configs unter `redOs` → Datenpaket-tabu.
- **SSRF/Token-Rechte:** Odysseus nennt diese als bekannte Lücken → nur eng definierte
  Endpunkte erlauben (z. B. `/health`, `/research/jobs`), keine generische Proxy-Route.

Odysseus-Sidecar: nur `/health`, `/capabilities`, `/research/jobs*`, `/models/recommend`,
`/memory/search` — **keine** Shell/Datei-Endpunkte (`adapters/odysseus/`).
