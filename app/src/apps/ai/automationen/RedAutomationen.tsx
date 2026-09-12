import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { Toggle } from "../../../components/wow/WowBits";
import { leseRedOs } from "../../brain/wissen/services/WissenService";
import { AUTO_REGELN } from "./data/regeln";
import { istAktiv, toggleRegel, fuehreRegelAus, pruefeAusloeser } from "./services/AutomationenService";

/* ============================================================
 * ⚙️ RED Automations — nutzergesteuerte „wenn X → dann Y"-Regeln.
 * Transparent, abschaltbar, lokal, ohne KI. Jede Regel zeigt ihren
 * aktuellen Auslöser-Status und lässt sich sofort ausführen.
 * ============================================================ */

const AKZENT = "#22c55e";

export function RedAutomationen({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const log = useMemo(() => leseRedOs(db).automatikLog || [], [db]);
  const aktiveAnzahl = AUTO_REGELN.filter((r) => istAktiv(db, r.id)).length;

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>⚙️ RED Automations</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Einfache „wenn → dann"-Regeln, die für dich mitdenken · {aktiveAnzahl}/{AUTO_REGELN.length} aktiv ·
            transparent & lokal
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {AUTO_REGELN.map((r) => {
            const an = istAktiv(db, r.id);
            const status = pruefeAusloeser(db, r);
            return (
              <div key={r.id} className="wow-card" style={{ padding: 16, borderLeft: `3px solid ${an ? AKZENT : "var(--panel-2)"}` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ fontSize: 22 }}>{r.icon}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{r.name}</div>
                    <div style={{ fontSize: 12, opacity: 0.65, marginTop: 2 }}>
                      <b>Wenn</b> {r.wenn} → <b>dann</b> {r.dann}
                    </div>
                  </div>
                  <Toggle on={an} onChange={() => update(toggleRegel(r.id))} label={`Regel ${r.name}`} />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10 }}>
                  <span style={{ fontSize: 12, opacity: 0.7, padding: "3px 8px", borderRadius: 999,
                    background: status.feuert ? AKZENT + "22" : "var(--panel-2)", color: status.feuert ? AKZENT : "var(--muted-c)" }}>
                    {status.feuert ? "● trifft zu" : "○ trifft nicht zu"} · {status.info}
                  </span>
                  <button className="wow-chip" style={{ marginLeft: "auto" }}
                    onClick={() => { update(fuehreRegelAus(r.id)); showToast(`${r.icon} ${r.name} ausgeführt`); }}>
                    ▶ Jetzt ausführen
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="wow-card" style={{ padding: 16, marginTop: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <div style={{ fontWeight: 700 }}>📜 Automatik-Protokoll</div>
            <button className="wow-chip" style={{ marginLeft: "auto", fontSize: 12 }} onClick={() => onNavigate("dashboard")}>Zum Dashboard</button>
          </div>
          {log.length === 0 ? (
            <div style={{ opacity: 0.6, fontSize: 13 }}>Noch nichts protokolliert — aktiviere eine Regel oder führe sie aus.</div>
          ) : (
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, opacity: 0.85, display: "flex", flexDirection: "column", gap: 4 }}>
              {log.slice(0, 12).map((e) => (
                <li key={e.id}>
                  <span style={{ opacity: 0.5 }}>{new Date(e.zeit).toLocaleString("de-CH", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</span> — {e.text}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>
          Regeln laufen lokal und deterministisch — ohne KI, ohne Server. Nichts wird gelöscht.
        </div>
      </div>
    </div>
  );
}
