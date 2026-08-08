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
import { ueberwacheSwUpdate } from './settings/swUpdate'
import { starteWebVitals } from './settings/webVitals'
import App from './app/App.tsx'

applyLook() // gespeicherten RED-Look sofort am <html> setzen (vor erstem Paint)

installiereFehlerFang()
starteAdaptiveUi()
if (immersionStufe() >= 3) setzeImmersionStufe(immersionStufe())
void sichereHeuteAutomatisch()
// 🏋️ Trainingssätze aus IndexedDB spiegeln (Master-Audit Nr. 31). Nachgelagert
// geladen, damit der Speicher nicht im Start-Chunk landet.
void import('./apps/health/gym/services/gymLogStart').then((m) => m.starteGymLogSpeicher())
// 📅 Termine aus IndexedDB spiegeln (Master-Audit Nr. 32) — ebenfalls nachgelagert.
void import('./apps/projects/kalender/services/kalenderStart').then((m) => m.starteKalenderSpeicher())
starteCloudAutoSync() // ☁️ E2E-Auto-Sync app-weit (Betreiber-Freigabe 2026-07-10)
starteWebVitals() // Scout S-009: LCP/INP/CLS lokal messen (keine Telemetrie)
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// 500er #467: Startzeit-Budget — Dauer bis zum ersten gemalten Frame messen
// (performance.mark + kleine Historie für das Leistungs-Panel, Cap 7).
requestAnimationFrame(() => {
  try {
    performance.mark('red-boot-fertig')
    const ms = Math.round(performance.now())
    const alte = JSON.parse(localStorage.getItem('redOs.bootZeiten') ?? '[]')
    const liste = Array.isArray(alte) ? alte : []
    liste.unshift({ ms, zeit: new Date().toISOString() })
    localStorage.setItem('redOs.bootZeiten', JSON.stringify(liste.slice(0, 7)))
  } catch { /* Messung ist verzichtbar */ }
})

// PWA: RED-OS-Service-Worker (Scope /react/) registrieren — offline-fähig,
// getrennt vom Vanilla-SW unter /. Fehler bewusst schlucken (App läuft auch ohne).
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/react/sw.js', { scope: '/react/' })
      .then((reg) => ueberwacheSwUpdate(reg))
      .catch(() => {})
  })
}
