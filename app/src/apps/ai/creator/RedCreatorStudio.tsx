import type React from "react";
import { useState } from "react";
import type { CustomTheme } from "../../../database/schema";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { TiltCard } from "../../../components/wow/TiltCard";
import { WowSection } from "../../../components/wow/WowBits";
import {
  addTheme, addWidget, entferneTheme, entferneWidget, leseCreator, QUELLEN,
  setzeAktivesTheme, themeAnwenden, widgetWert,
} from "./CreatorService";

/* 🏗 RED Creator Studio: eigene Themes (Farb-Baukasten, global anwendbar)
 * und eigene Widgets (aus festen Datenquellen zusammengesteckt). */
export function RedCreatorStudio({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const creator = leseCreator(db);

  // Theme-Baukasten
  const [tName, setTName] = useState("Mein Theme");
  const [a1, setA1] = useState("#8fa5ae");
  const [a2, setA2] = useState("#e0404d");
  const [a3, setA3] = useState("#f2a7ab");

  // Widget-Baukasten
  const [wLabel, setWLabel] = useState("");
  const [wIco, setWIco] = useState("⭐");
  const [wQuelle, setWQuelle] = useState(QUELLEN[0].id);
  const [wAccent, setWAccent] = useState(QUELLEN[0].accent);

  const themeSpeichern = () => {
    if (!tName.trim()) { showToast("Bitte einen Namen für das Theme."); return; }
    update(addTheme(tName, a1, a2, a3));
    showToast(`🎨 Theme „${tName}" gespeichert.`);
  };
  const anwenden = (t: CustomTheme) => {
    update(setzeAktivesTheme(t.id));
    themeAnwenden(t);
    showToast(`🎨 Theme „${t.name}" angewendet.`);
  };
  const zuruecksetzen = () => {
    update(setzeAktivesTheme(undefined));
    themeAnwenden(null);
    showToast("↺ Standard-Farben wiederhergestellt.");
  };

  const widgetBauen = () => {
    if (!wLabel.trim()) { showToast("Bitte einen Namen für das Widget."); return; }
    update(addWidget({ label: wLabel, ico: wIco || "⭐", accent: wAccent, quelle: wQuelle }));
    setWLabel("");
    showToast("🧩 Widget gebaut.");
  };

  return (
    <div className="wow-view">
      <AuroraBackground accent={a1} />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: "var(--red-ink-marke)" }}>🏗 CREATOR STUDIO</p>
          <h1>Bau dir dein RED</h1>
          <p>Gestalte eigene Farb-Themes für die ganze App und stecke dir eigene Widgets aus deinen Daten zusammen — ohne Code.</p>
        </div>
      </section>

      {/* Theme-Baukasten */}
      <WowSection title="Theme-Baukasten" icon="🎨">
        <div style={{ padding: 18 }}>
          <div className="wow-grid cols-2" style={{ gap: 16 }}>
            <div style={{ display: "grid", gap: 12 }}>
              <label className="wow-field"><span>Name</span>
                <input value={tName} onChange={(e) => setTName(e.target.value)} placeholder="z. B. Mitternacht" />
              </label>
              <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                {[["Primär", a1, setA1], ["Sekundär", a2, setA2], ["Tertiär", a3, setA3]].map(([lbl, val, set]) => (
                  <label key={lbl as string} className="wow-field">
                    <span>{lbl as string}</span>
                    <input type="color" value={val as string} onChange={(e) => (set as (v: string) => void)(e.target.value)} style={{ width: 56, height: 38, padding: 2 }} />
                  </label>
                ))}
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button className="wow-btn primary" onClick={themeSpeichern}>🎨 Theme speichern</button>
                <button className="wow-btn" onClick={zuruecksetzen}>↺ Standard</button>
              </div>
            </div>
            {/* Live-Vorschau */}
            <div style={{ borderRadius: 16, overflow: "hidden", border: "1px solid var(--wow-stroke)", minHeight: 150,
              background: `linear-gradient(135deg, ${a1}, ${a2} 55%, ${a3})` }}>
              <div style={{ height: "100%", display: "grid", placeItems: "center", background: "rgba(6,8,14,0.55)", padding: 16 }}>
                <span style={{ fontWeight: 800, fontSize: 18, background: `linear-gradient(120deg,#fff,${a1})`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>Vorschau · {tName || "Theme"}</span>
              </div>
            </div>
          </div>

          {creator.themes.length > 0 && (
            <div className="wow-grid cols-3" style={{ marginTop: 16 }}>
              {creator.themes.map((t) => (
                <div key={t.id} style={{ border: `1px solid ${creator.aktivesTheme === t.id ? t.accent : "var(--wow-stroke)"}`, borderRadius: 14, overflow: "hidden" }}>
                  <div style={{ height: 40, background: `linear-gradient(120deg, ${t.accent}, ${t.accent2} 55%, ${t.accent3})` }} />
                  <div style={{ padding: "10px 12px", display: "flex", alignItems: "center", gap: 8 }}>
                    <strong style={{ flex: 1 }}>{t.name}{creator.aktivesTheme === t.id && " ✓"}</strong>
                    <button className="wow-chip" onClick={() => anwenden(t)}>anwenden</button>
                    <button className="wow-chip" aria-label="Entfernen" title="Entfernen" onClick={() => { update(entferneTheme(t.id)); if (creator.aktivesTheme === t.id) themeAnwenden(null); }}>✕</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </WowSection>

      {/* Widget-Baukasten */}
      <WowSection title="Widget-Baukasten" icon="🧩">
        <div style={{ padding: 18 }}>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
            <label className="wow-field" style={{ flex: "1 1 160px" }}><span>Name</span>
              <input value={wLabel} onChange={(e) => setWLabel(e.target.value)} placeholder="z. B. Mein Fokus" />
            </label>
            <label className="wow-field" style={{ width: 70 }}><span>Icon</span>
              <input value={wIco} maxLength={2} onChange={(e) => setWIco(e.target.value)} />
            </label>
            <label className="wow-field" style={{ flex: "1 1 180px" }}><span>Datenquelle</span>
              <select value={wQuelle} onChange={(e) => { setWQuelle(e.target.value); setWAccent(QUELLEN.find((q) => q.id === e.target.value)?.accent || wAccent); }}>
                {QUELLEN.map((q) => <option key={q.id} value={q.id}>{q.ico} {q.label}</option>)}
              </select>
            </label>
            <label className="wow-field" style={{ width: 66 }}><span>Farbe</span>
              <input type="color" value={wAccent} onChange={(e) => setWAccent(e.target.value)} style={{ width: 56, height: 38, padding: 2 }} />
            </label>
            <button className="wow-btn primary" onClick={widgetBauen}>🧩 Widget bauen</button>
          </div>
        </div>
      </WowSection>

      {/* Mein Board */}
      <h3 className="wow-section-title" style={{ marginTop: 8 }}>🧱 Mein Board · {creator.widgets.length}</h3>
      {!creator.widgets.length && <p style={{ color: "var(--wow-muted)" }}>Noch keine eigenen Widgets — bau dir oben eins.</p>}
      <div className="wow-grid cols-3 wow-scene">
        {creator.widgets.map((w) => {
          const { value, detail } = widgetWert(db, w.quelle);
          return (
            <TiltCard key={w.id} className="wow-stat" style={{ ["--wow-card-accent" as string]: w.accent } as React.CSSProperties}>
              <span className="wow-stat-spark" aria-hidden="true">{w.ico}</span>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span className="wow-stat-label" style={{ color: w.accent, flex: 1 }}>{w.label}</span>
                <button className="wow-chip" aria-label="Entfernen" title="Entfernen" style={{ padding: "2px 8px", fontSize: 11 }} onClick={() => update(entferneWidget(w.id))}>✕</button>
              </div>
              <span className="wow-stat-value" style={{ ["--wow-card-accent" as string]: w.accent } as React.CSSProperties}>{value}</span>
              <span className="wow-stat-detail">{detail}</span>
            </TiltCard>
          );
        })}
      </div>
    </div>
  );
}
