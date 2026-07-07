# RED OS — PWA & Performance (Roadmap 10)

## Zwei getrennte Service-Worker (WICHTIG)

| SW | Scope | Datei | Zweck |
|----|-------|-------|-------|
| Vanilla-SW | `/` | `sw.js` (Repo-Root) | Alte Vanilla-App, `/`→`/react/`-Redirect. **Unverändert.** |
| RED-OS-SW | `/react/` | `app/public/sw.js` → `react/sw.js` | Offline + Install für die React-App. |

Die beiden überschneiden sich nicht: der spezifischere Scope `/react/` gewinnt
für die App, `/` bleibt beim Vanilla-SW. Der Vanilla-SW reicht `/react`-Requests
ohnehin durch (`if(url.pathname.startsWith("/react"))return;`).

### RED-OS-SW-Strategie (offline OHNE Stale-Gefahr online)
- **Navigationen** (`index.html`): **network-first** → online immer frisch
  (neue gehashte Chunks), offline → zuletzt gecachte Shell.
- **`/react/assets/*`** (content-gehasht, unveränderlich): **cache-first**.
- **Alles andere** (Lexikon-Dumps, externe APIs): unberührt durchgereicht.

Registrierung: `app/src/main.tsx` (`navigator.serviceWorker.register('/react/sw.js',
{ scope: '/react/' })`, Fehler geschluckt). Manifest: `app/public/manifest.json`
→ `react/manifest.json` (`start_url`/`scope` `/react/`, lokale SVG-Icons, kein
externer Host, `display: standalone`).

## Bundle-Audit (Stand Roadmap 10)

Schwere Abhängigkeiten sind **lazy** (nur bei Bedarf geladen):
- `maplibre-gl` ~1 MB (gzip 273 kB) → nur im Atlas.
- `kantone`/`schweiz` GeoJSON → nur im Atlas.
- `vendor` ~317 kB (gzip 101 kB), Einstieg `index` ~82 kB (gzip 27 kB).

Alle Bereiche sind per `lazy()` code-gesplittet; das Start-Bundle bleibt klein.
Bei neuen schweren Libs: immer dynamisch importieren, nie ins Start-Bundle ziehen.
