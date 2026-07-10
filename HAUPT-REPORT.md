# 👑 HAUPT-REPORT — Team HAUPT (Universal-Arbeiter)

> Der Haupt-Arbeiter mit Zugriff auf das GANZE Projekt (Home · Learning · Brain ·
> Finance · Health · AI · Simulator · Spiele · shared · docs). Führt Betreiber-
> Aufgaben ohne Stopp durch, egal in welchem Modul.

## Arbeitsweise
1. Aufgabe → kurz in Schritte zerlegen, dann ALLE nacheinander durchziehen.
2. Unklarheit → naheliegendste Annahme, kurz notieren, weiter.
3. Fehler → bis zu 3 Lösungsversuche, sonst als ⛔ notieren und weiter.
4. Keine Revier-Grenzen — jeder Bereich erlaubt.
5. Nach jedem sinnvollen Schritt: Build grün halten, klar committen.
6. Getestet (mobil ~390 px), committet, hier zusammengefasst.

## Sicherheits-Leitplanken (gelten IMMER, auch „ohne Stopp")
- Nichts hart löschen → immer nach `/legacy/` verschieben.
- Supabase-Schema, RLS, Auth, API-Keys, Secrets NICHT anfassen.
- Nicht selbst in `main` mergen — auf `haupt/main` pushen, Betreiber reviewt.
- Datenverlust-Risiko → hier warnen, dann sicherste Variante wählen.

## Setup
- Worktree: `/home/user/babat-haupt`, Branch `haupt/main` (Basis: 9f84d2c,
  Nachtschicht-Stand mit W10–W36 + ts-fsrs/vitest).

## Chronik der Aufgaben
### Aufgabe 1 — RED Operating Manual (dauerhaftes Denk-/Arbeitshandbuch)
Betreiber-Auftrag: vollständiges internes Arbeitsmodell als Handbuch (25 Kapitel +
7 Spezial-Handbücher), fortsetzbar per „Weiter"; dient zugleich als RED Knowledge Base
(Grundlage der späteren Infrastruktur-Phasen Ruflo/CodeWiki/MCP/Actions).
Entscheidung (HAUPT, „entscheide selber"): Operating Manual zuerst (null Risiko,
fortsetzbar, ist die von der Infra-Phase geforderte Wissensgrundlage). Datei:
`docs/operating-manual/RED_OPERATING_MANUAL.md`.
- **Teil 1 fertig:** Vorwort + Kapitel 1–4 (Anfrage-Analyse · Zerlegung ·
  Softwareprojekt-Analyse · Beste-Lösung-Entscheidung).
- **Teil 2 fertig:** Kapitel 5–8 (Selbstprüfung/Verifikations-Trichter · Logikfehler ·
  Unsicherheit · Fakten/Vermutung/Annahme). Fortsetzung folgt per „Weiter".

_(Infrastruktur-Plattform Ruflo/CodeWiki/MCP/Actions = eigene Phasen NACH dem Manual;
ehrliche Machbarkeits-Bewertung dann; Sandbox kann externe Installs/Actions nur begrenzt.)_
