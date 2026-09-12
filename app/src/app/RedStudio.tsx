import { useState } from "react";
import { AuroraBackground } from "../components/wow/AuroraBackground";
import { useDB } from "../hooks/useDB";
import type { useToast } from "../hooks/useToast";
import { SPACES } from "./redOsSpaces";
import {
  leseStudio, setzeSpaceLabel, setzeSpaceSichtbar, setzeTabLabel,
  setzeTabSichtbar, sichtbareSpaces, studioReset, STUDIO_GESCHUETZT,
  verschiebeSpace,
} from "./redOsStudio";

/* 🎛 RED Studio (Verbesserungsplan Teil 2b): DU gestaltest die Navigation —
 * Bereiche ein-/ausblenden, umbenennen und sortieren; dasselbe für die Tabs
 * jedes Bereichs. Alles lokal in redOs.studio, jederzeit zurücksetzbar.
 * Dashboard + Einstellungen sind geschützt (kein Aussperren möglich). */

export function RedStudio({ showToast }: { showToast: ReturnType<typeof useToast>["showToast"] }) {
  const [db, update] = useDB();
  const [offen, setOffen] = useState<string | null>(null);
  const conf = leseStudio(db);
  const effektiv = sichtbareSpaces(db);
  const reihenfolge = effektiv.map((s) => s.id);

  return (
    <div className="wow-view" style={{ display: "grid", gap: 14 }}>
      <AuroraBackground accent="#e0404d" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: "#e0404d" }}>🎛 RED STUDIO</p>
          <h1 style={{ margin: 0 }}>Deine Navigation, deine Regeln</h1>
          <p style={{ margin: "6px 0 0" }}>
            Bereiche ein-/ausblenden, umbenennen und sortieren — wirkt sofort in
            Sidebar, Dock, App-Grid und Mobile-Navigation. Alles lokal, jederzeit zurücksetzbar.
          </p>
        </div>
      </section>

      <div style={{ display: "grid", gap: 8 }}>
        {SPACES.map((s) => {
          const st = conf.spaces?.[s.id];
          const sichtbar = STUDIO_GESCHUETZT.includes(s.id) || st?.sichtbar !== false;
          const pos = reihenfolge.indexOf(s.id);
          const geschuetzt = STUDIO_GESCHUETZT.includes(s.id);
          return (
            <div key={s.id} className="wow-card" style={{ padding: 12, display: "grid", gap: 8, opacity: sichtbar ? 1 : 0.55 }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <span style={{ fontSize: 18, width: 26, textAlign: "center" }}>{s.icon}</span>
                <input value={st?.label ?? s.label}
                  aria-label={`Name für ${s.label}`}
                  onChange={(e) => update(setzeSpaceLabel(s.id, e.target.value))}
                  style={{ flex: 1, minWidth: 140, fontSize: 14, fontWeight: 600 }} />
                <button disabled={pos <= 0} aria-label={`${s.label} nach oben`} style={{ fontSize: 12.5 }}
                  onClick={() => update(verschiebeSpace(s.id, -1))}>↑</button>
                <button disabled={pos === -1 || pos >= reihenfolge.length - 1} aria-label={`${s.label} nach unten`} style={{ fontSize: 12.5 }}
                  onClick={() => update(verschiebeSpace(s.id, 1))}>↓</button>
                <button
                  disabled={geschuetzt}
                  aria-pressed={sichtbar}
                  title={geschuetzt ? "Dieser Bereich ist geschützt" : sichtbar ? "Ausblenden" : "Einblenden"}
                  style={{ fontSize: 12.5, ...(sichtbar ? {} : { borderColor: "#f87171", color: "var(--red-ink-schlecht)" }) }}
                  onClick={() => {
                    update(setzeSpaceSichtbar(s.id, !sichtbar));
                    showToast(sichtbar ? `„${st?.label ?? s.label}" ausgeblendet.` : `„${st?.label ?? s.label}" wieder sichtbar.`);
                  }}>
                  {geschuetzt ? "🔒 fix" : sichtbar ? "👁 sichtbar" : "🚫 versteckt"}
                </button>
                <button style={{ fontSize: 12.5 }} aria-expanded={offen === s.id}
                  onClick={() => setOffen(offen === s.id ? null : s.id)}>
                  {offen === s.id ? "▲ Tabs" : `▼ Tabs (${s.nav.length})`}
                </button>
              </div>
              {offen === s.id && (
                <div style={{ display: "grid", gap: 6, paddingLeft: 34 }}>
                  {s.nav.map((n) => {
                    const key = `${s.id}:${n.id}`;
                    const tc = conf.tabs?.[key];
                    const tabSichtbar = tc?.sichtbar !== false;
                    return (
                      <div key={n.id} style={{ display: "flex", gap: 8, alignItems: "center", opacity: tabSichtbar ? 1 : 0.55 }}>
                        <span style={{ width: 22, textAlign: "center" }}>{n.icon}</span>
                        <input value={tc?.label ?? n.label}
                          aria-label={`Name für ${n.label}`}
                          onChange={(e) => update(setzeTabLabel(s.id, n.id, e.target.value))}
                          style={{ flex: 1, minWidth: 120, fontSize: 13 }} />
                        <button aria-pressed={tabSichtbar} style={{ fontSize: 12, ...(tabSichtbar ? {} : { borderColor: "#f87171", color: "var(--red-ink-schlecht)" }) }}
                          onClick={() => update(setzeTabSichtbar(s.id, n.id, !tabSichtbar))}>
                          {tabSichtbar ? "👁" : "🚫"}
                        </button>
                      </div>
                    );
                  })}
                  <p style={{ fontSize: 11, opacity: 0.5, margin: 0 }}>
                    Wären alle Tabs versteckt, zeigt RED automatisch wieder den Standard (Wächter).
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <button style={{ fontSize: 13 }}
          onClick={() => { update(studioReset()); showToast("🎛 Navigation auf Standard zurückgesetzt."); }}>
          ♻️ Alles zurücksetzen
        </button>
        <span style={{ fontSize: 11.5, opacity: 0.55 }}>
          Versteckte Bereiche bleiben per Suche (Strg/⌘ K) und direkten Links erreichbar — es geht nichts verloren.
        </span>
      </div>
    </div>
  );
}
