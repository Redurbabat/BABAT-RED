import {
  ANIM_LEVELS, DESIGN_MODES, ECKEN_STILE, EFFEKT_META, NAV_STILE, THREE_LEVELS, setLook, useRedLook,
} from "../../../../settings/redLook";
import type { AnimLevel, DesignMode, EckenStil, NavStil, ThreeLevel } from "../../../../settings/redLook";
import { RED_PRESETS, presetAktiv } from "../../../../settings/redPresets";
import { PERF_PROFILE, profilAktiv } from "../../../../settings/redPerformance";
import { SOUND_STILE, setSoundStil, spieleErfolg, useSoundStil } from "../../../../settings/redSound";
import type { SoundStil } from "../../../../settings/redSound";
import { applyPresetTheme } from "../../einstellungen/services/EinstellungenService";
import { useDB } from "../../../../hooks/useDB";

/* 🎨 RED-Look-Panel — schaltet Display-Modus, Animations- & 3D-Level.
 * Wirkt sofort global (settings/redLook → data-Attribute am <html>).
 * Umsetzung des RED UI Settings System aus der Ökosystem-Doku. */
export function RedLookPanel() {
  const look = useRedLook();
  const [, update] = useDB();
  const soundStil = useSoundStil();

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {/* 🎛️ 1-Klick-Presets: stellen Modus+Ecken+Anim+3D+Farb-Theme zusammen um.
          Die Navigation (Sidebar/Dock) bleibt bewusst unangetastet. */}
      <section className="wow-section">
        <h3 className="wow-section-title">Design-Presets — 1 Klick, komplettes Systemgefühl</h3>
        <div className="wow-section-body">
          <div className="wow-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }}>
            {RED_PRESETS.map((p) => {
              const aktiv = presetAktiv(look, p);
              return (
                <button
                  key={p.id}
                  className="wow-card"
                  onClick={() => {
                    setLook(p.look);
                    if (p.theme) update(applyPresetTheme(p.theme));
                  }}
                  style={{
                    textAlign: "left", padding: 12, cursor: "pointer",
                    outline: aktiv ? "2px solid var(--wow-accent)" : "none",
                  }}
                >
                  <strong style={{ display: "block", fontSize: 14 }}>{p.ico} {p.label}</strong>
                  <span style={{ fontSize: 12, opacity: 0.7 }}>{p.desc}</span>
                </button>
              );
            })}
          </div>
          <p style={{ fontSize: 12, opacity: 0.55, margin: "10px 0 0" }}>
            Presets setzen Modus, Ecken, Animation, 3D und Farb-Theme zusammen.
            Deine Navigation (Sidebar/Dock) bleibt, wie du sie eingestellt hast —
            und unten kannst du danach alles einzeln feinjustieren.
          </p>
        </div>
      </section>

      <section className="wow-section">
        <h3 className="wow-section-title">Display-Modus</h3>
        <div className="wow-section-body">
          <div className="wow-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }}>
            {DESIGN_MODES.map((m) => {
              const aktiv = look.mode === m.id;
              return (
                <button
                  key={m.id}
                  className="wow-card"
                  onClick={() => setLook({ mode: m.id as DesignMode })}
                  style={{
                    textAlign: "left", padding: 12, cursor: "pointer",
                    outline: aktiv ? "2px solid var(--wow-accent)" : "none",
                  }}
                >
                  <strong style={{ display: "block", fontSize: 14 }}>{m.label}</strong>
                  <span style={{ fontSize: 12, opacity: 0.7 }}>{m.desc}</span>
                  <span style={{ display: "block", fontSize: 11, opacity: 0.45, marginTop: 4 }}>⚡ {m.perf}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ⚡ Performance-Profile: Makro über Anim/3D/Effekte — Design-Modus,
          Theme, Ecken und Navigation bleiben unangetastet. */}
      <section className="wow-section">
        <h3 className="wow-section-title">Performance-Profil</h3>
        <div className="wow-section-body">
          <div className="wow-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }}>
            {PERF_PROFILE.map((p) => {
              const aktiv = profilAktiv(look, p);
              return (
                <button
                  key={p.id}
                  className="wow-card"
                  onClick={() => setLook({ anim: p.look.anim, three: p.look.three, effekte: { ...p.look.effekte } })}
                  style={{
                    textAlign: "left", padding: 12, cursor: "pointer",
                    outline: aktiv ? "2px solid var(--wow-accent)" : "none",
                  }}
                >
                  <strong style={{ display: "block", fontSize: 14 }}>{p.ico} {p.label}</strong>
                  <span style={{ fontSize: 12, opacity: 0.7 }}>{p.desc}</span>
                </button>
              );
            })}
          </div>
          <p style={{ fontSize: 12, opacity: 0.55, margin: "10px 0 0" }}>
            Profile stellen nur Animations-Level, 3D-Level und Effekt-Schalter um —
            dein Design (Modus, Farben, Ecken, Navigation) bleibt.
          </p>
        </div>
      </section>

      <Segment
        title="Animations-Level"
        options={ANIM_LEVELS}
        value={look.anim}
        onChange={(v) => setLook({ anim: v as AnimLevel })}
      />

      <Segment
        title="3D-Level"
        options={THREE_LEVELS}
        value={look.three}
        onChange={(v) => setLook({ three: v as ThreeLevel })}
      />

      {/* 🎛️ Animation Engine: jeder Effekt einzeln — läuft nur, wenn auch
          das Animations-Level ihn erlaubt (UND-Verknüpfung). */}
      <section className="wow-section">
        <h3 className="wow-section-title">Animation Engine — einzelne Effekte</h3>
        <div className="wow-section-body">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {EFFEKT_META.map((e) => {
              const an = look.effekte[e.id];
              return (
                <button
                  key={e.id}
                  className="wow-chip"
                  aria-pressed={an}
                  onClick={() => setLook({ effekte: { ...look.effekte, [e.id]: !an } })}
                  style={an ? { outline: "2px solid var(--wow-accent)" } : { opacity: 0.55 }}
                >
                  {e.ico} {e.label} {an ? "· an" : "· aus"}
                </button>
              );
            })}
          </div>
          <p style={{ fontSize: 12, opacity: 0.55, margin: "10px 0 0" }}>
            Ein Effekt läuft nur, wenn sein Schalter an ist UND das Animations-Level ihn zulässt.
          </p>
        </div>
      </section>

      <Segment
        title="Ecken"
        options={ECKEN_STILE}
        value={look.ecken}
        onChange={(v) => setLook({ ecken: v as EckenStil })}
      />

      <Segment
        title="Navigation"
        options={NAV_STILE}
        value={look.nav}
        onChange={(v) => setLook({ nav: v as NavStil })}
      />

      {/* 🎨 Feinschliff (500er #477/#480/#482): Akzentfarbe · Größe · Glas */}
      <section className="wow-section">
        <h3 className="wow-section-title">Feinschliff</h3>
        <div className="wow-section-body" style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center" }}>
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
            🎨 Akzentfarbe
            <input type="color" value={look.akzent || "#5e6ad2"} data-e2e="akzent-farbe"
              onChange={(e) => setLook({ akzent: e.target.value })} aria-label="Eigene Akzentfarbe" />
          </label>
          {look.akzent && (
            <button className="wow-chip" style={{ cursor: "pointer", fontSize: 12 }} data-e2e="akzent-reset"
              onClick={() => setLook({ akzent: undefined })}>↺ Standard</button>
          )}
          <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
            🔠 Größe
            {([90, 100, 110] as const).map((s) => (
              <button key={s} className="wow-chip" aria-pressed={(look.schrift ?? 100) === s} data-e2e={`schrift-${s}`}
                onClick={() => setLook({ schrift: s === 100 ? undefined : s })}
                style={{ cursor: "pointer", fontSize: 12, ...((look.schrift ?? 100) === s ? { outline: "2px solid var(--wow-accent)", fontWeight: 700 } : { opacity: 0.55 }) }}>
                {s} %
              </button>
            ))}
          </span>
          <button className="wow-chip" aria-pressed={!!look.glasReduziert} data-e2e="glas-toggle"
            onClick={() => setLook({ glasReduziert: !look.glasReduziert })}
            style={{ cursor: "pointer", fontSize: 12, ...(look.glasReduziert ? { outline: "2px solid var(--wow-accent)" } : { opacity: 0.55 }) }}>
            🧊 Glas reduziert {look.glasReduziert ? "· an" : "· aus"}
          </button>
        </div>
        <p style={{ fontSize: 12, opacity: 0.55, margin: "8px 0 0" }}>
          Akzentfarbe überschreibt die Theme-Farbe systemweit · Größe skaliert die ganze Oberfläche ·
          „Glas reduziert" schaltet den Weichzeichner ab (schneller, besser lesbar).
        </p>
      </section>

      {/* 🚀 Start im Universum: App öffnet nach dem Boot in der Wissenswelt */}
      <section className="wow-section">
        <h3 className="wow-section-title">Start</h3>
        <div className="wow-section-body">
          <button
            className="wow-chip"
            aria-pressed={!!look.startInWelt}
            onClick={() => setLook({ startInWelt: !look.startInWelt })}
            style={look.startInWelt ? { outline: "2px solid var(--wow-accent)" } : { opacity: 0.55 }}
          >
            🚀 Start im Universum {look.startInWelt ? "· an" : "· aus"}
          </button>
          <p style={{ fontSize: 12, opacity: 0.55, margin: "10px 0 0" }}>
            RED öffnet dann bei jedem Start direkt in der 3D-Wissenswelt —
            dein zweites Gehirn als Startbildschirm.
          </p>
        </div>
      </section>

      {/* 🔊 Sound-Design (S7): Standard AUS — reines Opt-in, WebAudio ohne Dateien. */}
      <section className="wow-section">
        <h3 className="wow-section-title">Sound</h3>
        <div className="wow-section-body">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
            {SOUND_STILE.map((s) => (
              <button key={s.id} className="wow-chip"
                onClick={() => { setSoundStil(s.id as SoundStil); if (s.id !== "aus") spieleErfolg(); }}
                style={soundStil === s.id ? { outline: "2px solid var(--wow-accent)" } : undefined}>
                {s.id === "aus" ? "🔇" : "🔊"} {s.label}
              </button>
            ))}
            {soundStil !== "aus" && (
              <button className="wow-chip" onClick={() => spieleErfolg()}>▶ Probe hören</button>
            )}
          </div>
          <p style={{ fontSize: 12, opacity: 0.55, margin: "10px 0 0" }}>
            Dezente UI-Klänge beim Space-Wechsel (WebAudio, keine Dateien).
            Standard ist AUS — dein RED OS bleibt still, bis du es willst.
          </p>
        </div>
      </section>

      <p style={{ fontSize: 12, opacity: 0.55, margin: 0 }}>
        Der Look gilt sofort und app-weit (lokal gespeichert). „Reduzierte Bewegung"
        im System überschreibt Animationen immer.
      </p>
    </div>
  );
}

function Segment({
  title, options, value, onChange,
}: {
  title: string;
  options: { id: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <section className="wow-section">
      <h3 className="wow-section-title">{title}</h3>
      <div className="wow-section-body">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {options.map((o) => (
            <button
              key={o.id}
              className="wow-chip"
              onClick={() => onChange(o.id)}
              style={value === o.id ? { outline: "2px solid var(--wow-accent)" } : undefined}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
