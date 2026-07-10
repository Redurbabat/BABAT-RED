import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './wow.css'
import './settings/redLook.css'
import { applyLook } from './settings/redLook'
import { installiereFehlerFang } from './apps/settings/fehlerlog/services/FehlerLogService'
import { starteAdaptiveUi } from './settings/adaptiveUi'
import { immersionStufe, setzeImmersionStufe } from './settings/immersion'
import { sichereHeuteAutomatisch } from './settings/autoBackup'
import { starteCloudAutoSync } from './apps/settings/cloud/services/autoSync'
import { starteWebVitals } from './settings/webVitals'
import App from './app/App.tsx'

applyLook() // gespeicherten RED-Look sofort am <html> setzen (vor erstem Paint)

installiereFehlerFang()
starteAdaptiveUi()
if (immersionStufe() >= 3) setzeImmersionStufe(immersionStufe())
void sichereHeuteAutomatisch()
starteCloudAutoSync() // ☁️ E2E-Auto-Sync app-weit (Betreiber-Freigabe 2026-07-10)
// Scout S-032: bittet den Browser, unsere Daten (localStorage+IndexedDB) von der
// automatischen Speicher-Räumung auszunehmen — für eine Local-First-App essenziell.
try { void navigator.storage?.persist?.().catch(() => {}) } catch { /* alte Browser */ }
starteWebVitals() // Scout S-009: LCP/INP/CLS lokal messen (keine Telemetrie)
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// PWA: RED-OS-Service-Worker (Scope /react/) registrieren — offline-fähig,
// getrennt vom Vanilla-SW unter /. Fehler bewusst schlucken (App läuft auch ohne).
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/react/sw.js', { scope: '/react/' }).catch(() => {})
  })
}
