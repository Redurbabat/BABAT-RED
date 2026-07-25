# Extern-Apps (Kimi-Uploads) — Quellen & Rebuild

Vier eigenständige, vom Nutzer hochgeladene Web-Apps (Kimi-Agent-Builds), integriert
als **isolierte iframe-Sub-Apps** der React-App. Die fertigen Builds liegen unter
`app/public/extern/<slug>/` (→ live unter `/react/extern/<slug>/`); die schlanken
Wrapper-Module (`ExternFrame`) unter `app/src/apps/<domäne>/<slug>/`.

| Slug | Bereich (Tab) | Inhalt | Extern-Abhängigkeit zur Laufzeit |
|------|----------------|--------|-----------------------------------|
| `radio` | 🏠 home → `radio` | Weltradio: Karte (Leaflet), Suche, Filter, Player, Favoriten | radio-browser.info (Senderliste + Streams) |
| `papers` | 📄 documents → `papers` | Zotero-artige Literaturverwaltung, **502 echte arXiv-Paper** (Metadaten lokal in `src/data.json`) | nur PDF-Links (arXiv) |
| `codestudio` | 🛠 tools → `codestudio` | VS-Code-Web-Nachbau (Monaco, Radix, Tailwind) | Monaco-Loader ggf. CDN |
| `opensea` | 🌌 universe → `opensea` | Realtime-Ozean, reine Canvas-Simulation (2 Dateien, kein Build) | nur Webfonts (CDN, mit System-Fallback) |

## Rebuild (bei Änderungen an den Quellen hier)

```bash
cd tools/extern-apps/<slug>
npm install
npx vite build --base=./          # WICHTIG: relative Base, sonst brechen die Pfade unter /react/extern/
cp -r dist/. ../../../app/public/extern/<slug>/
# opensea hat keinen Build: Dateien direkt nach app/public/extern/opensea/ kopieren.
```

Hinweis Papers: `package.json` der Vorlage vergaß `pdfjs-dist`/`citeproc` — sind hier
nachgetragen. Danach `cd app && npm run build` (kopiert `public/` nach `react/`),
`app/public/sw.js`-`CACHE_VERSION` bumpen.

## Grenzen (ehrlich)

- Die Sub-Apps sind **nicht** an die RED-DB angebunden (eigener localStorage-Namespace,
  gleiche Origin) und tauchen nicht in Suche/Datenpaket auf.
- Offline: `papers`/`opensea`/`codestudio`-Shell laufen nach dem ersten Laden meist,
  `radio` braucht das Internet; die Extern-Assets sind bewusst NICHT im SW-Precache.
- `node_modules/` und `dist/` sind hier gitignored — nur Quellen + Lockfiles liegen im Repo.
