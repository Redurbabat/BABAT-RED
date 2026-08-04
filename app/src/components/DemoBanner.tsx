import { demoBeenden, istDemoModus } from "../database/demoModus";

/* ============================================================
 * 🧪 Demo-Banner — sichtbarer Hinweis, dass gerade Beispieldaten laufen.
 * Muster: OfflineBanner (fixiert, role="status", safe-area-bewusst),
 * hier aber bedienbar: ein Knopf beendet die Demo und räumt sie weg.
 * ============================================================ */
export function DemoBanner() {
  if (!istDemoModus()) return null;
  return (
    <div role="status" data-e2e="demo-banner" style={{
      position: "fixed", top: "calc(8px + env(safe-area-inset-top, 0px))", left: "50%", transform: "translateX(-50%)",
      zIndex: 1100, display: "flex", alignItems: "center", gap: 10, maxWidth: "min(94vw, 640px)",
      background: "#1f3a2e", color: "#d6f5e3", fontSize: 12.5, fontWeight: 600,
      padding: "6px 8px 6px 14px", borderRadius: 999, border: "1px solid rgba(109,196,154,0.45)",
      boxShadow: "0 6px 20px rgba(0,0,0,0.4)",
    }}>
      <span>🧪 Demo mit erfundenen Beispieldaten — nichts davon ist echt.</span>
      <button
        onClick={demoBeenden}
        style={{
          flex: "none", fontSize: 12, fontWeight: 700, padding: "4px 11px", borderRadius: 999,
          border: "1px solid rgba(214,245,227,0.35)", background: "rgba(0,0,0,0.25)", color: "#d6f5e3", cursor: "pointer",
        }}
      >
        Demo beenden
      </button>
    </div>
  );
}
