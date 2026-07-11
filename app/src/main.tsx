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
import App from './app/App.tsx'

applyLook() // gespeicherten RED-Look sofort am <html> setzen (vor erstem Paint)

installiereFehlerFang() // muss früh laufen — fängt Boot-Fehler ab
starteAdaptiveUi() // setzt data-tageszeit vor Paint (kein Farb-Flash)
if (immersionStufe() >= 3) setzeImmersionStufe(immersionStufe())

// neu #57: nicht-kritische Boot-Arbeit auf den Leerlauf verschieben, damit sie
// nicht mit dem ersten Paint / der Interaktivität konkurriert. Das tägliche
// Backup und der Cloud-Sync sind nicht sichtbar und dürfen ein paar hundert ms
// später starten. Fallback auf setTimeout, wo requestIdleCallback fehlt (Safari).
const imLeerlauf = (fn: () => void) => {
  const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => void }).requestIdleCallback
  if (ric) ric(fn, { timeout: 3000 })
  else setTimeout(fn, 600)
}
imLeerlauf(() => {
  void sichereHeuteAutomatisch()
  starteCloudAutoSync() // ☁️ E2E-Auto-Sync app-weit (Betreiber-Freigabe 2026-07-10)
})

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
    navigator.serviceWorker.register('/react/sw.js', { scope: '/react/' }).catch(() => {})
  })
}
