# RED MAX — Autonomous AI Development OS

> Nutzer-Vision (`RED REDUR`, „mache es alles"): RED MAX ist **kein Chat**, sondern ein
> **autonomes AI-Development-Betriebssystem**. Ziel eingeben → ▶ Start → RED **versteht ·
> recherchiert · plant · baut · verifiziert · berichtet** — mit **Freigabe-Gates**, damit
> der Nutzer die Kontrolle behält und alles nachvollziehbar ist. Bereich 🟥 **RED MAX**
> (ai-Domäne, Tab `redmax`). Umgesetzt in PRs #279–#283.

## Der Ablauf (gate-getrieben)

```
Ziel eingeben ─▶ ▶ Start
   │
   ▼
🧠 Verstehen  Planner (kiChat + Agent ATLAS/cto) → JSON-Plan
   │            {ziel, module, vorhanden, fehlt, risiken, schritte[]}
   ▼
🌍 Research   optional, über vom Nutzer gehostetes Sidecar (Browser-Use);
   │            ohne Sidecar ehrlich übersprungen
   ▼
🗺 Plan       ⟵ Gate: „✅ Plan genehmigen" / „❌ Verwerfen"
   │
   ▼
🔨 Bauen      pro Schritt: RED Code (create→generieren / edit→entwicklerAktion)
   │            → RED-Trust verifiziere (Privat-Leak-Wächter) → sichereSchreibe (Snapshot)
   │            → jeder Schritt ins Trust-Ledger (watch→queue→auto)
   ▼
🛡 Verify     Projekt-Scan (TODO/fehlende Importe/ohne Test) als Signale
   │            ⟵ Gate: „✅ Übernehmen" / „↩️ Verwerfen (Rollback)"
   ▼
📋 Bericht    Tagesbericht in die Daily-Notiz (Abschnitt „🤖 RED MAX Bericht")
```

**Auto-Weiter** (optional, Schalter): kettet nach der Plan-Genehmigung das Bauen an,
**hält aber immer an den Freigaben** und übernimmt am Ende **nur bei Trust-Tier „auto"**.
Kein blindes Durchlaufen, kein Wall-Clock-Daemon.

## Die „12 Systeme" der Vision → Status

RED MAX ist der **Orchestrator**, der die bereits gebauten Systeme verbindet — es doppelt nichts.

| # | System (Vision) | Status | Realisierung in BABAT RED |
|---|-----------------|--------|---------------------------|
| 1 | **Planner** | ✅ gebaut | `RedMaxService.versteheZiel` — `ollamaEinzelAnfrage` + Agent `cto`/ATLAS → JSON-Plan (`ziehPlan`, Muster `parseKarten`) |
| 2 | **Research Agent** | ✅/🔌 | `RedMaxResearch.fuehreResearch` → `webAufgabe` (Browser-Use-Sidecar); ohne Sidecar ehrlich übersprungen |
| 3 | **Memory** | ✅ wiederverwendet | `plannerKontext` = `baueKnowledgeDna` (Schwerpunkte) im Planner-Prompt; `MemoryService.baueKontext` fließt in Agenten-Prompts |
| 4 | **Knowledge Graph** | ✅ vorhanden | `brain`-Domäne (UniversumGraph, MemoryRank, Connections) — als Priorisierungs-Signal nutzbar |
| 5 | **Architect** | ✅ gebaut | Teil des Planners (Module/Vorhanden/Fehlt/Risiken/Schritte im Plan-JSON) |
| 6 | **Builder** | ✅ gebaut | `RedMaxBuild.fuehreSchritt` → RED Code (`entwicklerAktion`/generieren → `sichereSchreibe`, Snapshot) |
| 7 | **Tester/Analyzer** | ✅/🔌 | `verifySignale` = `baueScan` (TODO/fehlende Importe/ohne Test). **Echte Tests/Builds** = browser-unmöglich → Sidecar/Nutzer |
| 8 | **Verifier** | ✅ gebaut | RED Trust `verifiziere` (Privat-Leak-Wächter, leer/ungültig) — jede KI-Ausgabe läuft durch das Gate |
| 9 | **Trust** | ✅ gebaut | Trust-Ledger (`verbucheAktion`/`berechneTier`, watch→queue→auto) — steuert Auto-Übernahme |
| 10 | **Git** | 🔌 Sidecar/Nutzer | Browser kann nicht committen/pushen. RED bereitet den Bericht/Changelog vor; Commit/PR = OpenHands-Sidecar oder Nutzer |
| 11 | **Ops/Telemetrie** | ✅ automatisch | `protokolliereKiAufruf` am `kiChat`-Choke-Point → `redOs.ops` (Trace + Kosten je Aufruf) |
| 12 | **Reporter + Dashboard** | ✅ gebaut | `baueBericht`/`schreibeBericht` → Daily-Notiz; `RedMax.tsx` Live-Stepper + GlowRing + Verlauf |

Legende: ✅ gebaut/wiederverwendet · 🔌 dockt an ein vom Nutzer gehostetes Sidecar an · 🔭 Zukunft.

## Produkt-Schichten (PRs #284–#288) — vom Orchestrator zum echten Dev-OS

| Schicht | PR | Status | Realisierung |
|---------|----|--------|--------------|
| **RED Skills** | #284 | ✅ | Wiederverwendbare Run-Vorlagen (`redmax.vorlagen`, 5 Builtin + eigene) + echte Rollen-Personas (`baueSystemPrompt` ATLAS/FORGE) |
| **RED Queue** | #285 | ✅ | Aufgaben-Warteschlange (`redmax.queue`: Heute/Morgen/Blockiert/Review/Fertig), ▶ startet Run |
| **RED Memory** | #286 | ✅ | Langzeit-Fakten je Run (`MemoryService.addFakt`), fließen via `baueKontext` in den Planner |
| **RED Git** | #287 | ✅ **echt** | Branch→Commit→PR über die GitHub-REST-API (Browser + Token, kein Server), Git-Data-API, nur nach Bestätigung |
| **RED Worker** | #288 | 🔌 Sidecar | `RedWorkerService` dockt an OpenHands an (`POST /jobs` + Poll) für **echte Tests/Builds**; ohne Worker ehrlich „nicht verbunden" |
| **Produkt-Reife** | #288 | ✅ | Run-Log-Ansicht, Run-Export (JSON, ohne Keys), Recovery (hängenden Run abbrechen), Trust-Tier-Gate |

**Autonomie-Level** watch→queue→auto (RED Trust) steuert, ob Auto-Weiter am Ende automatisch übernimmt.
**Echte Git-Autonomie ist browser-nativ** (GitHub-API); **echte Test-/Build-Ausführung** lebt im vom
Nutzer gehosteten Worker — RED kommandiert ihn, täuscht ihn nie vor.

## 🧠 RED CEO — Multi-Agent-Supervisor (PR #289) — die oberste Autonomie-Ebene

Bisher plant EIN Agent (ATLAS). **RED CEO** beruft am Plan-Gate einen **Rat mehrerer Rollen
GLEICHZEITIG** ein, der den fertigen Plan aus verschiedenen Blickwinkeln prüft, BEVOR gebaut wird:

| Rolle | Agent | Fokus |
|-------|-------|-------|
| 🏗️ **ATLAS** | `cto` | Architektur & Machbarkeit — sinnvolle Reihenfolge, additiv, kein Doppeln |
| 🛡️ **VAULT** | `vault` | Sicherheit & Privatsphäre — Tresor/Tagebuch/Intima/Keys, Leak-/Export-Risiko |
| 🔭 **ORION** | `research` | Risiken & Alternativen — unsichere Annahmen, einfacherer/sicherer Weg |

- `RedCeoService.holeRat(db, plan)` = `Promise.all` über die Rollen; jede nutzt ihre **echte
  Persona** (`baueSystemPrompt`) + einen Fokus-Auftrag über den Choke-Point `ollamaEinzelAnfrage`.
  Die kurze Antwort wird per **Ampel-Heuristik** (Leit-Bewertung OK/VORSICHT/STOP hat Vorrang,
  robust gegen Verneinungen) zu 🟢/🟡/🔴. Robust: eine nicht erreichbare Rolle → ein 🟡-Urteil, der
  Rat bricht nie ab.
- **Rein beratend:** die Genehmigung bleibt beim Nutzer. Bei einem 🔴-Blocker übernimmt **Auto-Weiter
  nicht automatisch** — das Plan-Gate hält an.
- ⚠️ **Ehrlich benannt:** „gleichzeitig" = kooperativ nebenläufiges `async` (`Promise.all`) im
  Browser — **kein OS-Prozess-Parallelismus**. Nichts gedoppelt: die Rollen-Personas und der
  Einzelanfrage-Pfad existierten bereits; RED CEO gibt der bestehenden Kette (Plan→Build→Verify→
  Worker→Git→Report) nur den **Kopf**.

## Sicherheits-Boden (bindend — auch mit `RED REDUR`)

Das ist die Vertrauens-/Sicherheits-Verfassung; sie gilt immer und macht die Autonomie erst sicher.

- **Kein Server, kein Wall-Clock-Daemon.** RED MAX ist **schritt-/gate-getrieben** (Tab-gebunden).
  „5–8 h autonom" wird NICHT als Dauer-Daemon vorgetäuscht.
- **Nur der freigegebene Projektordner** ist beschreibbar (RED Code File System Access API).
  Kein Zugriff darüber hinaus.
- **Jede KI-Ausgabe** läuft durch den **RED-Trust-Verifier** (Secrets/Keys/Leaks werden geblockt),
  bevor geschrieben wird. **Destruktiv = Snapshot davor → Rollback** (Übernehmen/Verwerfen).
- **An das Modell** geht nur der jeweilige Datei-Inhalt/Plan-Kontext + `baueKontext` (consent-
  gefiltert). **Tresor/Tagebuch/Intima/Krypto/`redOs`-Keys nie.**
- `redOs.redmax` ist automatisch **Datenpaket-tabu** (kein Export).
- Bezug: `docs/architecture/RED_MAX_ARCHITECTURE.md` — *„kein Agent ohne Trace, kein Commit ohne
  Verifier, keine Autonomie ohne Ledger."* RED MAX ist genau das, sichtbar gemacht.

## Bewusst browser-unmöglich → Sidecar / Zukunft (ehrlich)

Tests/Builds/Lint wirklich ausführen, `git` commit/push/PR, Paketinstallation, Deploy, echter
Dauer-Hintergrund-Daemon (5–8 h), Mehrbenutzer, Server-Vektor-Memory. → OpenHands/Coolify-Sidecars
(schon andockbar, siehe `docs/research/RED_LAB_tiefenrecherche.md` + Tab **RED Sidecars**) oder
Nutzer/Zukunft. Nicht vorgetäuscht.

## Dateien

- `app/src/apps/ai/redmax/RedMax.tsx` — Dashboard (Ziel, Stepper, Plan/Research/Bauen/Verify/Bericht).
- `app/src/apps/ai/redmax/services/RedMaxService.ts` — State (`redOs.redmax`), Planner, Reporter, Tier.
- `app/src/apps/ai/redmax/services/RedMaxResearch.ts` — Research über Sidecar.
- `app/src/apps/ai/redmax/services/RedMaxBuild.ts` — Builder + Verifier + Rollback (nutzt RED Code + RED Trust).
