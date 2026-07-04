# 📈 RED Invest AI — persönlicher Investment-Assistent (Stand: Stufe 1)

> Nutzer-Vision (2026-07-04): kein Bot, der blind „Kauf jetzt!" sagt, sondern ein
> Assistent, der **jede Idee im Kontext der eigenen Ziele und Regeln** bewertet.
> **Keine Anlageberatung** — RED erklärt und ordnet ein, entscheiden tut der Nutzer.

## Wo es lebt

Finance-Space → **Invest AI** (`#/finance/investai`).
Code: `app/src/features/investai/` (Service + Komponenten), Zustand in
`DB.redOs.invest` (additiv/optional, Teil des E2E-Backups).

## Stufe 1 (umgesetzt)

**👤 Investment-Profil (Erststart-Onboarding, jederzeit änderbar)**
- Betrag, monatlich/einmalig, Währung (CHF/EUR/USD)
- Risiko-Regler: 🟢 Sehr sicher · 🟡 Ausgewogen · 🟠 Wachstum · 🔴 Aggressiv · 🔴🔴 Sehr spekulativ
- Anlageklassen-Slider (Aktien/ETFs/Krypto/Gold/Cash, frei anpassbar, Soll-Summe 100 %)
- Märkte (USA, DE, EU, CH, JP, CN, weltweit), Branchen (KI, Robotik, Energie, Medizin, …)
- Krypto-Auswahl (BTC, ETH, SOL, XRP, ADA, Memecoins)
- **Eigene Regeln** (Vorlagen + Freitext) — fliessen in JEDE Analyse
- Persönlicher Kontext: Alter, Anlagehorizont, max. % pro Einzelposition

**👁 Watchlist + 🤖 KI-Analyse**
- Beliebige Titel beobachten (Aktie/ETF/Krypto)
- KI-Analyse über den RED-AI-Anbieter des Nutzers (Groq/OpenRouter/… — eigener Key,
  bleibt lokal): Score 0–100 + ⭐, Risiko, Bewertung, lang-/kurzfristig, Empfehlung,
  Gründe, Risiken und **Konflikte mit den eigenen Regeln** (strukturiertes JSON,
  robust geparst). Ohne KI-Key: deterministischer Regel-Basis-Check.
- Prompt enthält IMMER Profil + Regeln + Portfolio → Antworten sind personalisiert
  („dein Portfolio ist schon 40 % Tech …" statt „kauf NVIDIA").

**📡 Live-Kurse (Stufe 1: Krypto)**
- CoinGecko `simple/price` — kostenlos, ohne Key, CORS-freundlich; 24-h-Änderung.
- Aktien-Kurse bewusst NICHT angebunden (kostenlose Aktien-APIs brauchen Keys/Proxy —
  siehe AI_STACK.md-Prinzip „nichts auf Vorrat installieren").

**🔔 Preisalarme** — „BTC unter 80 000" → beim Kurse-Laden geprüft, Toast + als
ausgelöst markiert. Aktien-Alarme werden gespeichert und mit dem Kurs-Ausbau aktiv.

**💼 Portfolio + 🧭 Kompass** — Positionen manuell erfassen (Symbol, Typ, Branche,
Wert); deterministische Hinweise: Klumpenrisiko vs. Max-Positions-Regel,
Krypto-Anteil vs. Zielallokation, Branchen-Klumpen > 40 %.

## Datenschutz & Sicherheit

- Alles lokal (`localStorage`, E2E-Backup); kein Server von uns.
- Externe Calls: NUR CoinGecko (Kurse, keine persönlichen Daten) und der vom Nutzer
  gewählte KI-Anbieter (erhält Profil-/Portfolio-Text, KEINE Tresor-/Tagebuch-Daten).
- Jede Analyse trägt den Hinweis „KI kann sich irren — keine Anlageberatung".

## Roadmap

| Stufe | Inhalt | Auslöser |
|---|---|---|
| 2 | Aktien-/ETF-Kurse (API-Auswahl nach AI_STACK-Regeln), Alarm-Automatik | Nutzer will Aktienkurse live |
| 3 | Tages-Automatik: Watchlist-Check im Daily-Brain-Update, CEO-Briefing-Zeile | Stufe 2 stabil |
| 4 | News-Kontext (RSS/Api) in den Analyse-Prompt | Stufe 3 |
| 5 | **Finance Commander**: Multi-Agenten (Aktien/ETF/Krypto/News/Makro/Risiko/Portfolio/Steuer-Agent), Commander fasst zusammen — Muster wie RED Council/TeamAnalyse | grosses KI-Budget/Ollama lokal |

## Bekannte Grenzen (Stufe 1)

- Aktien ohne Live-Kurs → Alarme dafür feuern noch nicht automatisch.
- KI-Wissen hat einen Datenstand; Quartalszahlen von gestern kennt sie evtl. nicht.
- CoinGecko-Free hat Rate-Limits — Kurse laden ist bewusst ein Knopf, kein Auto-Poll.
