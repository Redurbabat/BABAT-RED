# 💰 RED Finance — Architektur & Stand

> Ausbau-Session 2026-07-09 („RED Finance Lead Engineer", RED REDUR).
> React-App (`app/src/apps/finance/`) ist die führende Implementierung;
> die Vanilla-App (`js/finanzen*`) bleibt unangetastet als Backup.

## Module (Domäne `finance`)

| Modul | Pfad | Inhalt |
|---|---|---|
| Finanzen | `apps/finance/finanzen/` | Buchungen, Konten, Kredite, Sparziele, Schulden, Import/Export, Statistik, KI-Analyse |
| Budget | `apps/finance/budget/` | Umschlag-Budgets (Monat + Woche), Abo-Erkennung, Bilanz-Verlauf |
| Invest AI | `apps/finance/investai/` | Investment-Assistent (eigenständig, hier nicht angefasst) |
| Trading-Journal | `apps/finance/journal/` | Trades (eigenständig) |

## Services — eine Aufgabe pro Datei (REGEL 10)

| Service | Aufgabe | Wichtige Invarianten |
|---|---|---|
| `FinanzenService` | Buchungen CRUD, Totals, Kategorien-Analyse, Monatsbericht/-trend, CSV-Basis-Parser, Import mit Dedup, Fix/Variabel-Split | **EINE Quelle** für „Ausgaben pro Kategorie im Monat" (`kategorienAnalyse`) — BudgetService konsumiert sie, nie selbst summieren |
| `KategorieEngine` | Kategorie-Vorschlag: gelernte Kategorien → eigene Regeln → Schweizer Händler-Erkennung (`FIN_HAENDLER`, portiert aus Vanilla) | EINE Engine für manuelle Erfassung UND CSV-Import; `lerneKategorie` bei jeder Nutzer-Wahl |
| `BankFormate` | PostFinance/Raiffeisen/UBS/ZKB-CSV (Kopfzeilen-Auto-Erkennung) | Fallback auf generischen Parser; Betrag stets unsigned + `typ` |
| `KontenService` | Mehrkonten (giro/spar/tagesgeld/kreditkarte/bar/wallet), Salden, Liquidität | Konto löschen macht Buchungen konto-los, NIE weg |
| `KreditService` | Annuitäten-Darlehen: Rate, Tilgungsplan, Restschuld | Restschuld REIN abgeleitet (Startdatum+Laufzeit), keine manuelle Zählung; `addMonthsClamped` klemmt Monatstage |
| `SchuldenService` | Private Schulden (Person↔Person) | „bezahlt" = Historie (bleibt sichtbar), getrennt von Löschen |
| `SparzielService` | Sparziele + Sparpläne (`monatlich`/`letzteEinzahlungYm`) | Kein Automatismus — nur Fällig-Hinweis |
| `WiederkehrendService` | Geplante Fixposten (Miete/Lohn/Abo), 1-Klick-Verbuchung | Monats-Sperre `letzteBuchungYm` gegen Doppel-Buchung; NIE automatisch buchen |
| `VermoegenService` | Nettovermögen (Liquidität+Invest+Sparziele−Restschuld±Schulden), Verlauf, Sparquote | Verlauf ist Cashflow-basiert (ehrlich: keine Kurs-Historie) |
| `FinanzStatistikService` | Ausgaben-Heatmap (12 Wochen), Jahresvergleich | rein abgeleitet |
| `FinanzAiService` | Deterministischer Finanz-Kontext + MINT-Analyse über `kiChat` | Kein neues KI-Plumbing; Tresor/Tagebuch/Intima fließen nie ein |
| `BudgetService` (budget/) | Monats-/Wochen-Budgets (`redOs.budgets`/`wochenBudgets`), `erkenneAbos` | nutzt `kategorienAnalyse` + `computeTotals` aus FinanzenService |

## Datenmodell (alles additiv, alte DBs laufen unverändert)

- `FinanzEintrag` + `kontoId?` — unsigned `betrag` + `typ: "ein"|"aus"` (Vorzeichen NUR im CSV-Export).
- `FinanzenState.konten?: FinKonto[]`, `kategorienFix?: Record<string, boolean>`.
- `FinanzenExtra.kredite?: Kredit[]`, `wiederkehrend: FinWiederkehrend[]` (Vanilla hatte das Feld leer initialisiert, Typ jetzt definiert), `SparZiel.monatlich?/letzteEinzahlungYm?`, `Schuld.bezahlt?/bezahltAm?`, `regeln`/`gelerntKats` (von der KategorieEngine belebt).
- Budgets liegen in `redOs.budgets`/`redOs.wochenBudgets` → automatisch Datenpaket-/KI-Export-tabu.

## Kalender-Brücke

`apps/projects/kalender/services/FinanzenBridgeService.ts` — rein lesend (Muster Geburtstags-/Ziele-Brücke): Kreditraten (`kreditrate_`), erkannte Abos (`abo_`), geplante wiederkehrende Buchungen (`wdk_`) als „verbundene Termine".

## Harte Regeln (Finance-spezifisch)

1. **Geld-Daten nie automatisch verändern** — jede Buchung braucht eine Nutzer-Aktion (Sparplan/Wiederkehrend zeigen nur Fälligkeit).
2. **Import darf nie verdoppeln** — `istDuplikat` (Datum+Betrag+Notiz-Präfix), Duplikate default übersprungen, Opt-in zum Erzwingen.
3. **Nichts löschen, was Geld war** — Konto-Löschung entkoppelt Buchungen nur; Schulden „bezahlt" bleibt Historie.
4. **Aggregation nicht doppeln** — Monats-/Kategorie-Summen NUR über `kategorienAnalyse`/`computeTotals`.
5. **Store mutiert in place** — prospektive Berechnungen (z. B. Budget-Warnung) VOR `update()` durchführen.

## Tests

`tools/e2e/smoke.mjs`: Tabs `finance/finanzen` + `finance/budget` + Kern-Flow 5
(Buchung über UI → gespeichert + Kategorie gelernt). Voll-Lauf 2026-07-09:
27 Tabs, 5 Flows, 0 JS-Exceptions.

## Offen / bewusst nicht gemacht

- Live-Kurse für Investitionen (externe API, hier nicht testbar).
- PDF-Import (Vanilla hat PostFinance-PDF via CDN-PDF.js — bewusst nicht portiert: CDN-Abhängigkeit).
- Vanilla-Plaintext-Cloud-Sync (`sbSaveData` lädt die ganze DB unverschlüsselt hoch, sobald eingeloggt) — bekanntes Privacy-Risiko der Vanilla-App, Entscheidung beim Nutzer.
