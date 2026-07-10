# RED LAB — Erkenntnisse aus gpt-researcher & pydantic-ai (für ORION)

> DEPENDENCIES-AUFTRAG Schritt 3, 2026-07-10. **Nur gelesen/analysiert — keine
> Python-Abhängigkeiten in die Web-Repos übernommen.** ORION = der Research-Agent
> im AI Council (`brain/agents`, Persona `research`).

## Was die beiden Projekte richtig machen

**assafelovic/gpt-researcher** (Multi-Agent-Web-Recherche, Python):
1. **Planner/Executor-Trennung:** Ein Planner zerlegt die Frage in ~5 Teilfragen,
   parallele Executor holen je Teilfrage Quellen, ein Publisher verdichtet.
2. **Quellen-Pflicht:** Jede Aussage im Report trägt ihre Quelle; ohne Quelle
   fliegt sie raus — das diszipliniert Halluzination weg.
3. **Breite vor Tiefe:** bewusst ~20 Quellen quer statt 3 tief → weniger Bias
   einer Einzelquelle.

**pydantic/pydantic-ai** (typisierte Agent-Outputs, Python):
1. **Schema-erzwungene Antworten:** Der Agent MUSS in ein validiertes Schema
   antworten; Validierungsfehler gehen als Reparatur-Prompt zurück ans Modell.
2. **Tools als typisierte Funktionen** mit klaren Signaturen statt Freitext.
3. **Retry mit Fehler-Echo:** dem Modell wird sein eigener Validierungsfehler
   gezeigt (exakt unser Muster in `RedMaxService.ziehPlan`, PR #331 — bestätigt).

## Was wir für ORION übernehmen (browser-tauglich, ohne neue Deps)

| Idee | Umsetzung bei uns |
|---|---|
| Teilfragen-Planner | ORION-Prompt erweitert: erst 3–5 Teilfragen nennen, dann je Teilfrage antworten (reine Prompt-Änderung am `research`-Agenten) |
| Quellen-Pflicht | Wenn Browser-Use-/Crawl4AI-Sidecar liefert: jede Behauptung mit URL; ohne Sidecar ehrlich „aus Modellwissen, ungeprüft" labeln |
| Schema-Zwang | existiert am Plan-Pfad (ziehPlan-Reparatur-Loop); auf ORION-Reports ausweiten, wenn Reports maschinell weiterverarbeitet werden |
| Parallel-Executor | `holeRat`-Muster (Promise.all über Personas) existiert — für Teilfragen wiederverwendbar |

**Nicht übernommen:** Python-Stack, Server-Scraping im Client, LangChain-artige
Abstraktionen (Local-First-Boden aus `RED_MAX_ARCHITECTURE.md` §1 bleibt).
