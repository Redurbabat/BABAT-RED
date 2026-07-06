# Verbesserungsplan (PDF 2026-07-06) — ehrliches Mapping auf den Ist-Stand

> Quelle: „BABAT RED Web App Verbesserungsplan" (271 S., ohne Repo-Zugriff
> verfasst — Pfade dort sind Vorschläge). Diese Tabelle mappt jeden PR-Vorschlag
> auf die ECHTE Codebasis. Volltext: Scratchpad `plan.txt` (Session), Regeln: RED_CONSTITUTION.md.

| PDF-Vorschlag | Ist-Stand im echten Repo | Status |
|---|---|---|
| PR-001 App Shell Split (HOME/SPACE/Studio) | `app/RedOsShell` + Spaces existieren; Ebenen-Entflechtung mobil (Header/Kontext-Tabs/Dock gleichzeitig) offen | ✅ **Teil 2a erledigt**: Topbar mobil entfernt (redundant) — mobil jetzt exakt 1 globale Ebene (Dock/☰) + 1 lokale (Tabs); Desktop unverändert |
| PR-002 Dock & Navigation Contract | Dock/Grid-Nav vorhanden (`redLook.nav`); Kontrakt „1 globale + 1 lokale Ebene" offen | 🔜 mit 2a |
| PR-003 Studio MVP (Sichtbarkeit/Reihenfolge/Labels je Bereich) | Dashboard-Widget-Editor existiert; Nav-Editor fehlt | ✅ **Teil 2b erledigt**: RED Studio (Settings-Space, Tab `studio`) — Sichtbarkeit/Reihenfolge/Labels für Bereiche + Tabs, `redOs.studio` additiv, Shell nutzt `sichtbareSpaces()`/`studioNav()`; Dashboard+Settings geschützt |
| PR-004 Design Tokens | `wow.css` + RedLook-Attribute = Token-System v1 | 🧩 vorhanden, Ausbau optional |
| PR-005 Accessibility Sprint (WCAG 2.2) | aria-Labels verbreitet; Fokus/Kontrast/Targets nie systematisch geprüft | ✅ **Teil 2c erledigt**: Fokus-Ring universal, scroll-padding gegen verdeckten Fokus, 24px/44px-Ziele, Reflow 320px verifiziert (test-a11y 8 ✓) |
| PR-006 Performance Split | ✅ ERLEDIGT (Audit D1–D3: index 256→69 kB, Ecosystem 481→46 kB, alles lazy) | ✅ |
| PR-007/008 Lexis Data+UI | ✅ ERLEDIGT & weiter: 11'211+10'622 Einträge (FreeDict, Attribution LICENSE.md), Filter, SRS, Scanner, Karte, Kampagnen (PRs #136–#153). Kaikki ist aus der Sandbox NICHT erreichbar (403) — FreeDict war die rechtssichere Alternative; Tatoeba-Beispielsätze = sinnvoller nächster Daten-PR | ✅ komplett — Tatoeba-Pipeline (tools/lexikon/lade-beispiele-tatoeba.mjs, lokal ausführen: Sandbox blockiert downloads.tatoeba.org) + App-Layer (beispiele.json lazy, Anzeige mit CC-BY-Attribution, Übernahme nimmt Satz mit; graceful ohne Datei) |
| PR-009 CI/CD (Actions, CodeQL) | Dependabot ✅ aktiv; GitHub Actions/CodeQL fehlen | ✅ **Teil 2d erledigt**: GitHub-Actions-CI (.github/workflows/ci.yml) — tsc+oxlint+Build der React-App + node --check der Vanilla-Dateien auf jedem PR/main-Push |
| PR-010 Security Headers | ✅ vercel.json hat bereits CSP, frame-ancestors, HSTS, nosniff | ✅ |
| PR-011 Realm Feature Flag | ✅ Realm existiert als eigener Bereich (on-demand, lazy) | ✅ |

**Umsetzungs-Reihenfolge „Teil 2" (je eigener PR):** 2a Shell-Entflechtung
(mobil: im Space nur EINE lokale Tab-Ebene, Dock reduziert) → 2b RED Studio
(Nav-Editor: Bereiche ein-/ausblenden, umbenennen, sortieren — datengetrieben
über redOsSpaces) → 2c A11y-Sprint (Fokus sichtbar, 24px-Targets, Kontrast-
Check, Reflow 320px) → 2d CI-Workflow (tsc+oxlint+Build auf jedem PR) →
2e Tatoeba-Beispielsätze für LEXIS (CC-BY, Attribution).
