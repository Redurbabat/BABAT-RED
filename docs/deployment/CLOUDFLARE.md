# BABAT RED auf Cloudflare Pages

Cloudflare Pages ist das einzige Hosting-Ziel für BABAT RED. GitHub `main` bleibt
die Quelle der Wahrheit; `dist/` ist ein generiertes und nicht eingechecktes
Deployment-Artefakt.

## Pages-Konfiguration

| Einstellung | Wert |
|---|---|
| Production branch | `main` |
| Root directory | `/` |
| Build command | `npm run build:cloudflare` |
| Build output directory | `dist` |
| Node.js | `22` |

Der Build installiert die Abhängigkeiten aus `app/package-lock.json`, kompiliert
die React-App nach `react/` und stellt anschließend `dist/` zusammen:

- `dist/react/`: RED OS
- `dist/classic.html`: eingefrorener Classic-Fallback
- `dist/CHANGELOG.md`: Quelle für „Was ist neu?"
- `dist/_redirects`: kanonische Routen
- `dist/_headers`: CSP, Security- und Cache-Header

## Lokal prüfen

```bash
npm run build:cloudflare
npm run preview:cloudflare
```

## Umgebungsvariablen

Öffentliche Vite-Konfigurationen werden in Cloudflare Pages unter
**Settings → Variables and Secrets** mit dem vorhandenen `VITE_`-Namen angelegt.
Geheimnisse gehören nie in Git. Die Local AI Bridge erhält die exakte
Cloudflare-Origin separat über `ALLOWED_ORIGIN`.

## Direkter CLI-Deploy

Nur bei bewusstem manuellen Deployment und vorhandener Wrangler-Anmeldung:

```bash
npm run deploy:cloudflare
```

Im Normalbetrieb übernimmt die GitHub-Integration jeden erfolgreichen Push auf
`main`.
