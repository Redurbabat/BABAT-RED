# 🏆 RED Life Score — RED Universe (Stand: Stufe 4)

> Die Lieblingsidee aus dem RED-Universe-Plan: **alle Spaces zahlen auf einen
> täglichen Punktestand ein.** Der Life Score ist der erste Baustein, in dem
> die Bereiche von RED wirklich zusammenarbeiten.

## Was es ist

Ein täglicher Score **0–100**, berechnet aus echten, lokalen App-Daten —
sichtbar oben im **Statistik**-Space (Ring + Bereichs-Balken + 14-Tage-Verlauf).
Beim Öffnen wird der heutige Wert still gespeichert (1 Eintrag pro Tag,
Verlauf max. 60 Tage in `DB.redOs.lifeScore`, Teil des E2E-Backups).

## Die 7 Bereiche

| Bereich | Gewicht | Quelle | Logik |
|---|---|---|---|
| 🏅 Gewohnheiten | 20 | `DB.gewohnheiten` | heute abgehakt / gesamt |
| 📅 Produktivität | 20 | `DB.todos`, `DB.hausaufgaben` | Erledigt-Quote, −15 je überfälliger Hausaufgabe |
| 📚 Lernen | 20 | Lernkarten (SM-2), Elektriker-/Sprachen-Streak | wenig fällige Karten = auf Kurs; Streaks geben Bonus |
| ❤️ Gesundheit | 15 | Schlaf (7–9 h ideal), Wasser (2 l Ziel) | Durchschnitt der erfassten Werte |
| 💰 Finanzen | 15 | Monatsbilanz, Budget-Tempo | Bilanz ≥ 0 und Ausgaben im Monats-Rhythmus |
| 🧠 Wissen | 10 | `DB.redOs.notizen` | heute am Second Brain gearbeitet? |
| 🎯 Ziele | 10 | `DB.ziele` | Ø Fortschritt der aktiven Ziele (Prozent + Meilensteine); alle erreicht = 100 |

**Fairness-Regel:** Bereiche ohne Daten liefern `null` und fallen aus der
Gewichtung — wer z. B. kein Wasser trackt, wird dafür **nicht** bestraft.

**Stufen:** 80+ 🏆 Ausgezeichnet · 65+ 💪 Stark · 50+ 🙂 Solide · darunter 🌱 Aufbau-Tag.

## Architektur

- `app/src/features/lifescore/services/LifeScoreService.ts` — reine, deterministische
  Funktionen (CoreSnapshot-Muster: eine spätere KI darf nur formulieren, nie rechnen).
- `app/src/features/lifescore/components/LifeScoreView.tsx` — Anzeige (Statistik-Space).
- Schema: `RedOs.lifeScore?: LifeScoreTag[]` — additiv/optional, alte Backups bleiben gültig.

## Datenschutz

Alles wird **lokal** berechnet und gespeichert; nichts verlässt das Gerät.
Der Verlauf ist Teil des E2E-verschlüsselten Backups wie alle `redOs`-Daten.

## Roadmap (spätere Stufen)

1. Dashboard-Kachel (RED-OS-Übersicht) mit Mini-Ring.
2. CEO-Briefing-Satz („Dein Life Score gestern: 72 — stärkster Hebel heute: 2 überfällige Hausaufgaben").
3. Wochen-/Monatsdurchschnitt + bester Tag im Statistik-Space.
4. Weitere Quellen: Termine wahrgenommen, Bewegung (Atlas Health Routes), Bücher-Fortschritt.

## Bekannte Grenzen

- „Lernen" misst Fälligkeit/Streaks, nicht echte Lernminuten des Tages.
- Schlaf zählt den letzten erfassten Eintrag (heute oder gestern Nacht).
- Score-Formeln sind Startwerte — nach ein paar Wochen echter Nutzung kalibrieren.
