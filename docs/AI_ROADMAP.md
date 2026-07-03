# AI_ROADMAP — Empfehlungen für den KI-Werkzeug-Stack

> Ergänzt die Produkt-`ROADMAP.md` im Root (die bleibt die Wahrheit fürs Produkt).
> Hier geht es nur um die **Entwickler-KI-Werkzeuge**.

## Jetzt aktiv
- Kuratierte ECC-Agenten/Rules/Skills (React/TS/Web), GStack-lite-Reviews, Graphify,
  lokale KI via Ollama (RED AI in der App).

## Sinnvolle nächste Schritte (in Reihenfolge)
1. **⭐⭐⭐⭐⭐ Ausprobieren statt erweitern:** die 12 Agenten + Skills eine Woche
   im Alltag nutzen, dann entscheiden, was wirklich hilft. Weniger ist mehr.
2. **⭐⭐⭐⭐ GitHub Actions (kostenlos):** ein schlanker CI-Workflow, der bei jedem
   PR `tsc -b` + `oxlint` in `app/` und `node --check js/*.js` laufen lässt.
   Fängt Fehler vor dem Merge automatisch ab.
3. **⭐⭐⭐⭐ `memory`-MCP lokal testen** (siehe `MCP_SERVERS.md`) — als Ergänzung
   zum RED-OS-Gedächtnis, falls sitzungsübergreifender Kontext gewünscht ist.
4. **⭐⭐⭐ Weitere ECC-Skills** nur bei konkretem Bedarf nachziehen (z. B. wenn ein
   Vitest-Setup kommt: `react-testing`/`e2e-testing` sind schon da).

## Bewusst NICHT geplant
- Kein Voll-ECC (80 MB), keine Auto-Hooks, keine kostenpflichtigen Dienste.
- Kein Next.js-/Fremdsprachen-Werkzeug — passt nicht zum Stack.
