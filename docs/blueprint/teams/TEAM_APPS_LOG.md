# 📋 TEAM APPS — Zähl-Log

> Chat 3 „TEAM APPS", Branch `team/apps`. Revier: Finance, Health, Projects,
> Kalender, Gewohnheiten/Ziele. Auftrag: 500er-Liste K–O (251–375) + Block 5
> (Health-Muskeln) + kuratierte eigene Verbesserungen, Ziel ≥400.
> Je Welle: `tsc -b` + `oxlint` + E2E grün, Commit `TA-W<N>: …`.

## Zähler: 7 / 400

## Vorab-Befund (Kuratierung, 2026-07-10)

- **Block 5 (Health bekommt Muskeln): EXISTIERT bereits vollständig** als
  🏋️ RED Gym (`apps/health/gym/`): 31 Übungen (Schritte/Fehler/Tipp),
  Trainings-Log lokal (`redOs`-State), 1RM-Rechner (Epley), Pausen-Timer
  60/90/120/180 s, Verlaufs-Chart. Neubau wäre ein Duplikat (REGEL 6) —
  stattdessen wird RED Gym bei Bedarf in späteren Wellen ausgebaut.

## Wellen

### TA-W1 — Finanzen: Erfassung & Analyse (7 Posten) — 2026-07-10

| # | Posten | Umsetzung |
|---|---|---|
| 251 | Monats-Pfeil ←→ in der Analyse | `FinanzAnalyse.tsx`: ←/→ blättern durch `verfuegbareMonate` |
| 252 | Kategorie-Icons im Formular-Dropdown | `kategorieIcon()` in `KategorieEngine.ts` (EINE Quelle), Dropdown in `FinanzUebersicht` |
| 255 | CHF-Formatierung konsistent (de-CH) | `toFixed(2)`-Reste in SchnellAusgabe + SparzielTracker → `formatCHF` |
| 258 | Suche in Buchungen (Text/Betrag) | Suchfeld über der Einträge-Tabelle; trifft Notiz/Kategorie/Beleg/Betrag |
| 260 | Beleg-Notiz-Feld je Buchung | Schema additiv `FinanzEintrag.beleg?`, Formular-Feld + 📎-Anzeige |
| 269 | Duplikat-Warnung manueller Buchungen | `istManuellesDuplikat()` (Tag+Betrag+Notiz) → Bestätigungs-Dialog |
| 274 | Große-Ausgabe-Wächter | Schema additiv `finanzen.grossAusgabeLimit?`, Einstellung + Confirm vor Buchung |
