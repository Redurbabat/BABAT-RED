# 🔴 BABAT RED — Personal OS

**BABAT RED** ist ein deutschsprachiges, **local-first persönliches Betriebssystem**:
Kalender, Schule & Elektro-Lehre, Sprachen, Finanzen, Gesundheit, Wissens-Netz und
ein lokales KI-Agenten-Team — alles in einer PWA, alle Daten auf DEINEM Gerät.

> Deployment: Cloudflare Pages aus `main` · Build-Artefakt: `dist/`.

![Screenshot-Platzhalter: RED OS Dashboard](docs/assets/screenshot-dashboard.png)

## Kern-Features

- 🎓 **Learning** — Schule (Noten/Prüfungen), ⚡ Elektro-Lernzentrum (14 Themen,
  140 Prüfungsfragen, Rechner & Simulator), SM-2- und FSRS-Wiederholung, RED Path (Tagesplan).
- 🗣 **RED Lexis** — Sprachlernplattform (Kurdisch zuerst): 17'000+ Wörterbuch-Einträge,
  Training, Reader (EPUB/TXT), Lern-Graph, Word-Galaxy, Prüfungen, Audio.
- 🧠 **Brain** — Markdown-Notizen mit [[Wikilinks]], Backlinks, Universum-Graph,
  MemoryRank, Knowledge-DNA, Digital Twin.
- 🤖 **AI Council** — lokales Agenten-Team (Ollama oder eigener Cloud-Key, Groq/OpenRouter/
  Anthropic), RED MAX (autonomes Dev-OS mit Freigabe-Gates), Decision Simulator.
- 💰 **Finance** — Buchungen mit lernender Kategorisierung, CSV-Bank-Import (CH-Formate),
  Budgets, Kredite, Nettovermögen, Sparziele.
- ❤️ **Health** — Wasser/Schlaf/Gewicht, Wochenanalyse, Anatomie, Notfall-Infos.
- 🏆 **RED OS** — Life Score, Missionen, Widget-Dashboard, Wochenfilm, Themes.

## Sicherheit & Daten

- **Local-first:** alles in `localStorage`/IndexedDB, kein Konto nötig.
- **Tresor & Tagebuch:** PBKDF2 (250k Iterationen) + AES-GCM; der Master-Key existiert
  nur im Speicher. Private Bereiche gehen NIE an KI-Modelle oder Exporte.
- Optionales E2E-verschlüsseltes Cloud-Backup (Supabase, nur Chiffrat).

## Tech-Stack

| Schicht | Technik |
|---|---|
| App | React 19 + TypeScript + Vite (unter `app/`, Build nach `react/`) |
| Styling/Motion | CSS (Design-Tokens) + `motion/react` |
| Visuals | Canvas 2D (Universum, Galaxy, Realm), MapLibre (Atlas) |
| Klassik | Vanilla-App unter `/classic` (`index.html` + `js/`) als Backup |
| Hosting | Cloudflare Pages (`npm run build:cloudflare`) |
| Qualität | `tsc` + `oxlint` + eigene Playwright-E2E-Suite (`tools/e2e/smoke.mjs`) |

## Setup (Entwicklung)

```bash
cd app
npm install
npx vite          # Dev-Server
npx vite build    # Build nach ../react/
node ../tools/e2e/smoke.mjs   # E2E (braucht Chromium)
```

Cloudflare-Build und lokale Vorschau:

```bash
npm run build:cloudflare
npm run preview:cloudflare
```

Die verbindlichen Pages-Einstellungen stehen in
[`docs/deployment/CLOUDFLARE.md`](docs/deployment/CLOUDFLARE.md).

## Arbeitsweise & Regeln

Verbindliche Regeln für jede (KI-)Session: **`docs/archiv/RED-ARBEITSAUFTRAG.md`** (archivierter Master-Regeln +
aktueller Einsatz), `WOCHE.md` + `BACKLOG-500.md` (laufender Stand), `RED_CONSTITUTION.md`,
`AI_START_HERE.md`, `CLAUDE.md`. Doku-Bibliothek unter `docs/`.
