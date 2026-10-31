import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { LazyMotion, domAnimation } from 'motion/react'
import './index.css'
import './wow.css'
import './settings/redLook.css'
import './touch/touch.css'
import './components/standard/RedTouch.css'
import { applyLook } from './settings/redLook'
import { installiereFehlerFang } from './apps/settings/fehlerlog/services/FehlerLogService'
import { starteAdaptiveUi } from './settings/adaptiveUi'
import { immersionStufe, setzeImmersionStufe } from './settings/immersion'
import { ueberwacheSwUpdate } from './settings/swUpdate'
import { starteWebVitals } from './settings/webVitals'
import App from './app/App.tsx'

applyLook() // gespeicherten RED-Look sofort am <html> setzen (vor erstem Paint)

installiereFehlerFang()
starteAdaptiveUi()
if (immersionStufe() >= 3) setzeImmersionStufe(immersionStufe())
// 🚚 Migrierte Bereiche aus IndexedDB in den Arbeitsspeicher spiegeln
// (Master-Audit Nr. 31–33). Nachgelagert geladen, damit die Speicher nicht im
// Start-Chunk landen.
//
// ⚠️ Reihenfolge ist wichtig: Das Auto-Backup läuft ERST danach. Sonst sicherte
// es den eingefrorenen Stand aus localStorage und damit eine Sicherung ohne
// alles, was seit der Migration dazugekommen ist (Nr. 39).
void Promise.allSettled([
  import('./apps/health/gym/services/gymLogStart').then((m) => m.starteGymLogSpeicher()),
  import('./apps/projects/kalender/services/kalenderStart').then((m) => m.starteKalenderSpeicher()),
  import('./apps/finance/finanzen/services/finanzStart').then((m) => m.starteFinanzSpeicher()),
  import('./apps/brain/wissen/services/notizStart').then((m) => m.starteNotizSpeicher()),
  import('./apps/projects/baustelle/services/arbeitszeitStart').then((m) => m.starteArbeitszeitSpeicher()),
]).then(async () => {
  // RED Kernel V2 startet erst, nachdem die bestehenden bereichsweisen
  // IndexedDB-Brücken ihren vollständigen Stand in den Legacy-Snapshot gespiegelt
  // haben. Die Migration ist additiv: meinOrganizer_v4 bleibt als Recovery erhalten.
  await import('./kernel/startup/startRedKernel').then((m) => m.startRedKernel())
  /* 💾 Die Tagessicherung lädt ihre Prüfschicht (Zod, 78 KB) jetzt ERST HIER
   * nach. Statisch importiert lag sie im Boot-Chunk, obwohl sie erst nach dem
   * Start gebraucht wird — die Sicherung selbst läuft unverändert. */
  await import('./settings/autoBackup').then((m) => m.sichereHeuteAutomatisch())
})
/* ☁️ E2E-Auto-Sync app-weit (Betreiber-Freigabe 2026-07-10) — jetzt nachgeladen.
 * Der statische Import zog über CloudService -> backupEnvelope -> validate die
 * komplette Zod-Laufzeit (78 KB) in den Boot-Chunk, obwohl der Sync erst nach
 * dem Start arbeitet. `starteCloudAutoSync` abonniert nur den Store und
 * synchronisiert nichts sofort — eine Umdrehung später ist wirkungsgleich.
 * Gemessene Wirkung: Shell JS roh 725,6 -> 628,6 KB, gzip 228,0 -> 199,7 KB.
 * Der Sync selbst startet unverändert, nur eine Umdrehung später. */
void import('./apps/settings/cloud/services/autoSync').then((m) => m.starteCloudAutoSync())
starteWebVitals() // Scout S-009: LCP/INP/CLS lokal messen (keine Telemetrie)
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* The shell uses animation/hover only. Routes with layout or drag keep
        their full motion components; those features need not load at boot. */}
    <LazyMotion features={domAnimation}><App /></LazyMotion>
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
