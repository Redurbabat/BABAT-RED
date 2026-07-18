import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { DOMAINS } from "../../../registry/navigationRegistry";
import { modulSichtbar, setzeModulSichtbar, istGeschuetzt, alleFlagsZuruecksetzen, anzahlAusgeblendet } from "./services/ModulFlagService";
import { istFavorit, toggleFavorit } from "../../../settings/favoriten";
import { tabNutzungDieseWoche } from "../../../app/zuletztTabs";

const AKZENT = "#94a3b8";

export function RedModulManager({ showToast }: { showToast: (m: string) => void }) {
  const [stand, setStand] = useState(0); // Re-Read nach Toggle
  void stand;
  const ausgeblendet = anzahlAusgeblendet();
  const nutzung = tabNutzungDieseWoche(); // 📊 500er #40: Ausblende-Hilfe

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 900, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>🎚 Module</h1>
            <div style={{ fontSize: 12.5, opacity: 0.65 }}>
              Blende Module aus der Navigation aus — nichts wird gelöscht, alles bleibt über die Suche erreichbar.
              {ausgeblendet > 0 ? ` Aktuell ausgeblendet: ${ausgeblendet}.` : ""}
            </div>
          </div>
          {ausgeblendet > 0 && (
            <button className="wow-btn" onClick={() => { alleFlagsZuruecksetzen(); setStand((s) => s + 1); showToast("Alle Module wieder sichtbar"); }}>↩️ Alle einblenden</button>
          )}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 10 }}>
          {DOMAINS.map((d) => (
            <div key={d.id} className="wow-card" style={{ padding: 12 }}>
              <b style={{ fontSize: 13 }}>{d.icon} {d.label}</b>
              <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 4 }}>
                {d.module.map((m) => {
                  const fix = istGeschuetzt(m.tab);
                  const an = modulSichtbar(m.tab);
                  return (
                    <label key={m.tab} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, opacity: fix ? 0.45 : 1, cursor: fix ? "default" : "pointer" }}>
                      <input type="checkbox" checked={an} disabled={fix}
                        onChange={() => { setzeModulSichtbar(m.tab, !an); setStand((s) => s + 1); }} />
                      <span style={{ flex: 1 }}>{m.icon} {m.label}</span>
                      {/* 📊 500er #40: Öffnungen diese Woche als Ausblende-Hilfe */}
                      <span data-e2e="tab-nutzung" style={{ fontSize: 10, opacity: (nutzung[m.tab] ?? 0) > 0 ? 0.7 : 0.35, whiteSpace: "nowrap" }}>
                        {nutzung[m.tab] ?? 0}×/Wo
                      </span>
                      {fix && <span style={{ fontSize: 10, opacity: 0.7 }}>(Kern)</span>}
                      <button aria-label={`Favorit ${m.label}`} title={`Favorit ${m.label}`} onClick={(e) => { e.preventDefault(); if (!toggleFavorit(m.tab)) showToast("Maximal 8 Favoriten"); setStand((s) => s + 1); }}
                        style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, opacity: istFavorit(m.tab) ? 1 : 0.3 }}>⭐</button>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 12 }}>
          Geräte-Einstellung (localStorage) — nicht Teil des Backups.
        </div>
      </div>
    </div>
  );
}
