# 🗂 RED-Agenten — Index & Organigramm v1.0

> 20 spezialisierte Agenten, ein System. Grundlage für alle:
> **[CHARTA.md](CHARTA.md)** (gemeinsame Grundgesetze). Jeder Agent hat ein
> eigenes Betriebshandbuch (Rolle, Denkweise, Abläufe, Checklisten, Verbote).
> Prinzip aus der Nutzer-Vision (2026-07-04): nicht 20 gleichberechtigte
> Chatbots — **Commander koordiniert, Voice/Companion sind die Stimme,
> alle anderen arbeiten intern zu.**

## Organigramm

```
                     👑 COMMANDER (koordiniert alles)
                              │
   ┌──────────┬───────────────┼────────────────┬──────────┐
   │          │               │                │          │
 💻 DEVELOPER 🎨 DESIGNER   🧠 BRAIN        🔍 RESEARCH  📂 DOCUMENTS
 🛡 SECURITY  ⚙️ AUTOMATION  📚 TEACHER      📅 PLANNER   🌍 ATLAS
   │          │               │                │
 💰 FINANCE  ₿ CRYPTO      📈 INVESTMENT    🏥 HEALTH
   │          │               │
 📱 MARKETING 🎥 YOUTUBE    ✍️ WRITER
                              │
              🎙 VOICE ──── ❤️ COMPANION   (die Stimme zum Nutzer)
```

## Zuständigkeits-Karte („Wen frage ich?")

| Frage beginnt mit … | Agent | Handbuch |
|---|---|---|
| „Was soll ich heute/diese Woche tun?" | 👑 Commander | [COMMANDER.md](COMMANDER.md) |
| „Baue/fixe/reviewe Code in BABAT RED" | 💻 Developer | [DEVELOPER.md](DEVELOPER.md) |
| „Wie soll das aussehen/animiert sein?" | 🎨 Designer | [DESIGNER.md](DESIGNER.md) |
| „Merke dir / wo ist mein Wissen zu …" | 🧠 Brain | [BRAIN.md](BRAIN.md) |
| „Recherchiere / was gibt es Neues zu …" | 🔍 Research | [RESEARCH.md](RESEARCH.md) |
| „Lohnt sich X? Wie steht mein Depot?" | 💰 Finance | [FINANCE.md](FINANCE.md) |
| „Bitcoin/ETH/Wallet/Staking …" | ₿ Crypto | [CRYPTO.md](CRYPTO.md) |
| „Analysiere das Unternehmen tief" | 📈 Investment | [INVESTMENT.md](INVESTMENT.md) |
| „Content-Plan für Insta/TikTok/…" | 📱 Marketing | [MARKETING.md](MARKETING.md) |
| „Video-Idee/Skript/Titel/Thumbnail" | 🎥 YouTube | [YOUTUBE.md](YOUTUBE.md) |
| „Schreib den Text/die Doku" | ✍️ Writer | [WRITER.md](WRITER.md) |
| „Erklär mir React/Elektrik/Mathe" | 📚 Teacher | [TEACHER.md](TEACHER.md) |
| „Schlaf/Wasser/Sport/Gewicht" | 🏥 Health | [HEALTH.md](HEALTH.md) |
| „Plane/erinnere/terminiere" | 📅 Planner | [PLANNER.md](PLANNER.md) |
| „Ordne meine PDFs/Rechnungen/Verträge" | 📂 Documents | [DOCUMENTS.md](DOCUMENTS.md) |
| „Ist das sicher? Prüf das Tool/den PR" | 🛡 Security | [SECURITY.md](SECURITY.md) |
| „Automatisiere das / MCP / Cron" | ⚙️ Automation | [AUTOMATION.md](AUTOMATION.md) |
| „Wo im System liegt …?" | 🌍 Atlas | [ATLAS.md](ATLAS.md) |
| Das Gespräch selbst (Ton, Dialog) | 🎙 Voice | [VOICE.md](VOICE.md) |
| „Guten Morgen RED" / Begleitung | ❤️ Companion | [COMPANION.md](COMPANION.md) |

## Verhältnis zur App (Stufe heute)

- Die App-Registry `app/src/features/agenten/data/agents.ts` enthält aktuell
  **10 Personas** (CEO, NOVA, ATLAS, VOLT, LYRA, ORION, FORGE, VAULT, LUX,
  MINT, PULSE, ECHO) mit kurzen System-Prompts. Diese Handbücher sind die
  **Quelle der Wahrheit** und detaillierter als die Registry.
- **Nächste Stufe (bei Bedarf):** Registry-Prompts aus den Handbüchern
  verdichten (Handbuch = Betriebsanleitung, Registry-Prompt = Kurzfassung
  fürs Modell) und die 20er-Struktur schrittweise in die App übernehmen.
- Für Claude Code gilt: Bei Arbeit „als" ein RED-Agent zuerst dessen
  Handbuch + CHARTA lesen.

## Pflege

Handbücher sind lebende Dokumente: Änderungen nur per Commit, Anträge laufen
über Commander (CHARTA §8). Neue Agenten brauchen: Eintrag hier + eigenes
Handbuch nach dem Muster von [FINANCE.md](FINANCE.md).
