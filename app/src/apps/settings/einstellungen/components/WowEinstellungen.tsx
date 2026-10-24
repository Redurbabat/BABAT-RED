import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { CloudSync } from "../../cloud/components/CloudSync";
import { AutoSicherungPanel } from "../../cloud/components/AutoSicherungPanel";
import { DatenpaketExport } from "./DatenpaketExport";
import { Toggle, WowSection, WowRow } from "../../../../components/wow/WowBits";
import { ATMOSPHAEREN, leseAtmosphaere, setzeAtmosphaere } from "../../../../settings/atmosphaere";
import { INTENSITAETEN, setzeIntensitaet, useVisualIntensity } from "../../../../settings/visualIntensity";
import { weltVorschau } from "../../../../settings/domainAtmos";
import { DOMAINS } from "../../../../registry/navigationRegistry";
import { WowOverview } from "../../../../components/wow/WowOverview";
import { KiPersoenlichkeitSektion } from "./KiPersoenlichkeitSektion";
import { RedLookPanel } from "../../ecosystem/components/RedLookPanel";
import { RedionAppearanceControls } from "./RedionAppearanceControls";
import { MedienHintergruende } from "./MedienHintergruende";
import { DeveloperPanel } from "./DeveloperPanel";
import { RED_VERSION } from "../../../../app/version";
import {
  LANGS, THEMES, THEME_LABELS, applyFontSize, saveProfil, setFontSize,
  toggleDark, applyPresetTheme, resetTheme, saveSettings, setLang,
} from "../services/EinstellungenService";
import { FREIGABEN, hatFreigabe, setzeFreigabe } from "../../../../core/kernel";
import { setzeToastPosition, toastPosition } from "../../../../settings/toastPosition";
import type { TabId } from "../../../../app/redOsSpaces";
import {
  DatabaseBackup,
  Gauge,
  LockKeyhole,
  Palette,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";

/* ⚙️ Einstellungen im Instagram-Stil (Pilot): großer Profil-Hero mit
 * Gradient-Ring, dann gruppierte Sektionen mit Icon-Zeilen, iOS-Toggles
 * und Chips. Gleiche Logik wie zuvor (EinstellungenService). */
/* Ordnungs-Header (Nutzer-Auftrag „bessere Ordnung"): gliedert die Sektionen
 * in vier klare Gruppen — Aussehen · Alltag · KI & Schutz · Daten & System. */
function Gruppe({ label }: { label: string }) {
  return (
    <div style={{ margin: "26px 4px 4px", fontSize: 11.5, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", opacity: 0.55 }} role="heading" aria-level={2}>
      {label}
    </div>
  );
}

export function WowEinstellungen({ showToast, onNavigate }: { showToast: (msg: string) => void; onNavigate?: (tab: TabId) => void }) {
  const [db, update] = useDB();
  const s = db.settings;
  const t = db.theme;

  const [name, setName] = useState(db.profil.name || "");
  const [emoji, setEmoji] = useState(db.profil.emoji || "🙂");
  const [email, setEmail] = useState(db.profil.email || "");
  const [editProfil, setEditProfil] = useState(false);
  const [atmoAktiv, setAtmoAktiv] = useState(() => leseAtmosphaere());
  const intensitaet = useVisualIntensity();

  const fontSize = s.fontSize || "mittel";
  const [toastPos, setToastPos] = useState(toastPosition()); // 500er #489
  const notizen = db.redOs?.notizen?.length ?? 0;
  const ziele = (db.ziele || []).length;
  const streak = db.elektriker?.streak ?? 0;
  const freigabenAktiv = FREIGABEN.filter((freigabe) => hatFreigabe(db, freigabe.id)).length;
  const backupLabel = s.lastBackup ? "Aktuell" : "Offen";

  return (
    <WowOverview
      eyebrow="RED SETTINGS"
      title="System Control"
      subtitle="Profil, Darstellung, Datenschutz und Leistung an einem nachvollziehbaren Ort steuern."
      accent={t.accent || "#e0404d"}
      domainId="settings"
      statusText={`${freigabenAktiv} von ${FREIGABEN.length} Freigaben aktiv`}
      onNavigate={(tab) => onNavigate?.(tab as TabId)}
      actions={[
        { label: "Look anpassen", tab: "look", primary: true, icon: Palette },
        { label: "Systemstatus", tab: "system", icon: Gauge },
        { label: "Daten & Schutz", tab: "schutz", icon: ShieldCheck },
      ]}
      stats={[
        { label: "Darstellung", value: t.mode, detail: `Schrift ${fontSize}`, accent: t.accent || "#e0404d", icon: Palette, tab: "look" },
        { label: "Freigaben", value: `${freigabenAktiv}/${FREIGABEN.length}`, detail: "KI und Automationen", accent: "#34d399", icon: LockKeyhole, tab: "kontrolle" },
        { label: "Backup", value: backupLabel, detail: s.lastBackup ? "lokales Backup vorhanden" : "Backup jetzt einrichten", accent: s.lastBackup ? "#8fa5ae" : "#fbbf24", icon: DatabaseBackup, tab: "schutz" },
      ]}
      modules={[
        { label: "Look", detail: "Theme, 3D und Animation", tab: "look", accent: t.accent || "#e0404d", icon: Palette },
        { label: "System", detail: "Diagnose, Module und Leistung", tab: "system", accent: "#8fa5ae", icon: Gauge },
        { label: "Kontrolle", detail: "Profil und Geräteeinstellungen", tab: "kontrolle", accent: "#fbbf24", icon: SlidersHorizontal },
        { label: "Daten & Schutz", detail: "Freigaben und lokale Sicherheit", tab: "schutz", accent: "#34d399", icon: ShieldCheck },
        { label: "Tresor", detail: "Sensible Informationen schützen", tab: "passwort", accent: "#8f2d38", icon: LockKeyhole },
        { label: "Ecosystem", detail: "Verbundene RED-Dienste", tab: "ecosystem", accent: "#f2a7ab", icon: Settings2 },
      ]}
    >

      <div className="wow-profile-hero settings-profile-console">
        <div className="wow-avatar-ring"><span>{db.profil.emoji || "🙂"}</span></div>
        <div className="wow-profile-meta">
          <h2>{db.profil.name || "Dein Profil"}</h2>
          <p>{db.profil.rolle || db.profil.email || "BABAT RED · Personal OS"}</p>
          <div className="wow-profile-stats">
            <div><strong>{notizen}</strong><small>Notizen</small></div>
            <div><strong>{ziele}</strong><small>Ziele</small></div>
            <div><strong>{streak}🔥</strong><small>Streak</small></div>
          </div>
        </div>
        <button className="wow-btn primary" onClick={() => setEditProfil((v) => !v)}>
          {editProfil ? "Schließen" : "Profil bearbeiten"}
        </button>
      </div>

      {editProfil && (
        <WowSection title="Profil bearbeiten" icon="👤">
          <div style={{ padding: 18, display: "grid", gap: 12 }}>
            <label className="wow-field"><span>Name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} /></label>
            <label className="wow-field"><span>Emoji / Avatar</span>
              <input value={emoji} maxLength={4} onChange={(e) => setEmoji(e.target.value)} style={{ width: 90 }} /></label>
            <label className="wow-field"><span>E-Mail</span>
              <input type="email" value={email} placeholder="deine@email.ch" autoComplete="email" onChange={(e) => setEmail(e.target.value)} /></label>
            <button className="wow-btn primary" style={{ justifySelf: "start" }}
              onClick={() => { update(saveProfil(name, emoji, email)); setEditProfil(false); showToast("✅ Profil gespeichert!"); }}>
              💾 Speichern
            </button>
          </div>
        </WowSection>
      )}

      <Gruppe label="🎨 Aussehen" />

      <WowSection title="Dock & Farben — BABAT RED personalisieren" icon="🎨">
        <RedionAppearanceControls onNavigate={onNavigate} />
      </WowSection>

      {/* 🎚️ Eine Intensität für alle Effekt-Ebenen. Sie stellt Animation, 3D und
        * Atmosphäre gemeinsam — vorher konkurrierten diese Systeme unabhängig. */}
      <WowSection title="Visuelle Intensität — wie ruhig RED auftritt" icon="🎚️">
        <div style={{ padding: "12px 16px 16px" }}>
          <p className="red-muted" style={{ margin: "0 0 10px", fontSize: 13 }}>
            Ein Regler für alle Ebenen: Hintergrund, Bewegung, Signaturen und Tiefe.
            Die Feineinstellungen darunter bleiben erhalten und lassen sich weiter einzeln ändern.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))", gap: 8 }} data-e2e="intensitaet-picker">
            {INTENSITAETEN.map((stufe) => (
              <button key={stufe.id} type="button"
                onClick={() => {
                  setzeIntensitaet(stufe.id);
                  setAtmoAktiv(leseAtmosphaere()); // die Stufe kann die Atmosphäre mitstellen
                  showToast(`Intensität: ${stufe.label}`);
                }}
                aria-pressed={intensitaet === stufe.id}
                style={{
                  display: "grid", gap: 3, padding: 12, borderRadius: 12, textAlign: "left", cursor: "pointer",
                  border: intensitaet === stufe.id ? "1px solid var(--accent-c)" : "1px solid rgba(255,255,255,0.1)",
                  background: "rgba(255,255,255,0.03)",
                }}>
                <strong style={{ fontSize: 13 }}>{stufe.label}</strong>
                <small style={{ opacity: 0.65, fontSize: 11.5 }}>{stufe.desc}</small>
              </button>
            ))}
          </div>
        </div>
      </WowSection>

      {/* 🌌 Atmosphäre (Nutzer-Auftrag 2026-07-18): Farbwelt hinter den Glas-Karten */}
      <WowSection title="Atmosphäre — der Hintergrund deiner Welt" icon="🌌">
        <div style={{ padding: "12px 16px 16px" }}>
          <p className="red-muted" style={{ margin: "0 0 10px", fontSize: 13 }}>
            Standard ist „Je Bereich": jeder Bereich hat seine eigene Farbwelt, Atmosphäre und Szene.
            Alternativ eine feste Welt für alles wählen — Graphit, Blüten, Trauben, Kosmos &amp; Co.
            Eigene Fotos/Videos gehen zusätzlich unter „Eigene Hintergründe".
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 8 }} data-e2e="atmo-picker">
            {ATMOSPHAEREN.map((a) => (
              <button key={a.id} type="button"
                onClick={() => { setzeAtmosphaere(a.id); setAtmoAktiv(a.id); showToast(`${a.emoji} Atmosphäre: ${a.name}`); }}
                aria-pressed={atmoAktiv === a.id}
                style={{
                  display: "flex", alignItems: "center", gap: 10, padding: 10, borderRadius: 12, textAlign: "left", cursor: "pointer",
                  border: atmoAktiv === a.id ? "1px solid var(--accent-c)" : "1px solid rgba(255,255,255,0.1)",
                  background: "rgba(255,255,255,0.03)",
                }}>
                <span aria-hidden="true" style={{ width: 34, height: 34, borderRadius: 10, flex: "0 0 auto", background: a.vorschau }} />
                <span style={{ display: "grid" }}>
                  <strong style={{ fontSize: 13 }}>{a.emoji} {a.name}</strong>
                  <small style={{ opacity: 0.6, fontSize: 11 }}>{a.sub}</small>
                </span>
              </button>
            ))}
          </div>
          {/* 🎭 Welt-Legende: sichtbar, wenn „Je Bereich" aktiv ist */}
          {atmoAktiv === "bereiche" && (
            <div style={{ marginTop: 12 }} data-e2e="welt-legende">
              <p className="red-muted" style={{ margin: "0 0 8px", fontSize: 12 }}>
                Deine 12 Bereichs-Welten — Farbe und Stimmung je Bereich:
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 6 }}>
                {DOMAINS.map((d) => (
                  <span key={d.id} style={{
                    display: "flex", alignItems: "center", gap: 8, padding: "6px 8px", borderRadius: 10,
                    border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.02)",
                  }}>
                    <span aria-hidden="true" style={{ width: 22, height: 22, borderRadius: 7, flex: "0 0 auto", background: weltVorschau(d.id), border: `1px solid ${d.accent}55` }} />
                    <span style={{ display: "grid" }}>
                      <strong style={{ fontSize: 12 }}>{d.shortLabel}</strong>
                      <small style={{ fontSize: 10.5, color: d.accent, opacity: 0.85 }}>{d.tone}</small>
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </WowSection>

      {/* Darstellung */}
      <WowSection title="Darstellung" icon="🎨">
        <WowRow icon="🌙" title="Dunkelmodus" sub={`Aktuell: ${t.mode}`}
          right={<Toggle on={t.mode !== "hell"} label="Dunkelmodus" onChange={() => update(toggleDark())} />} />
        <div className="wow-row">
          <span className="wow-row-ico">🔤</span>
          <span className="wow-row-text"><strong>Schriftgröße</strong></span>
          <span className="wow-row-right">
            {[["klein", "A"], ["mittel", "A"], ["gross", "A"]].map(([k, l], i) => (
              <button key={k} className={`wow-chip${fontSize === k ? " active" : ""}`}
                style={{ fontSize: 12 + i * 3 }}
                onClick={() => { update(setFontSize(k)); applyFontSize(k); }}>{l}</button>
            ))}
          </span>
        </div>
        <div className="wow-row" style={{ flexWrap: "wrap" }}>
          <span className="wow-row-ico">🎭</span>
          <span className="wow-row-text"><strong>Farb-Themes</strong></span>
          <span className="wow-row-right" style={{ flexWrap: "wrap", justifyContent: "flex-end" }}>
            {Object.keys(THEMES).map((k) => (
              <button key={k} className="wow-chip" style={{ borderColor: THEMES[k].accent }}
                onClick={() => update(applyPresetTheme(k))}>{THEME_LABELS[k]}</button>
            ))}
            <button className="wow-chip" aria-label="Zurücksetzen" title="Zurücksetzen" onClick={() => update(resetTheme())}>↺</button>
          </span>
        </div>
        {/* 500er #489: Toast-Position wählbar */}
        <div className="wow-row">
          <span className="wow-row-ico">💬</span>
          <span className="wow-row-text"><strong>Hinweis-Position</strong><small>Wo kurze Bestätigungen erscheinen</small></span>
          <span className="wow-row-right">
            {(["unten", "oben"] as const).map((p) => (
              <button key={p} className={`wow-chip${toastPos === p ? " active" : ""}`}
                data-e2e={`toast-pos-${p}`}
                onClick={() => { setzeToastPosition(p); setToastPos(p); showToast(p === "oben" ? "Hinweise erscheinen jetzt oben" : "Hinweise erscheinen jetzt unten"); }}>
                {p === "oben" ? "⬆ oben" : "⬇ unten"}
              </button>
            ))}
          </span>
        </div>
      </WowSection>

      <WowSection title="Design & Look — wie die Webseite aussieht" icon="🌌">
        <p className="red-muted" style={{ margin: "0 0 4px", fontSize: 13 }}>
          Wähle Display-Modus, Animations- und 3D-Level — wirkt sofort überall.
          Für das Interstellar-Schwarze-Loch: Modus <strong>Interstellar</strong>,
          <strong> Cinematic</strong> oder <strong>Full 3D</strong> (3D nicht „Aus").
        </p>
        <RedLookPanel />
      </WowSection>

      <WowSection title="Eigene Hintergründe pro Space (Bild / Video)" icon="🖼️">
        <div style={{ padding: "12px 16px 16px" }}>
          <MedienHintergruende showToast={showToast} />
        </div>
      </WowSection>

      <Gruppe label="📅 Alltag" />

      {/* Arbeit */}
      <WowSection title="Arbeit & Zeit" icon="🏗️">
        <NumRow icon="💶" label="Stundenlohn (CHF)" def={s.lohn} step={0.5} onCommit={(v) => update(saveSettings({ lohn: v }))} />
        <NumRow icon="⏱️" label="Soll pro Tag (h)" def={s.sollProTag} step={0.5} onCommit={(v) => update(saveSettings({ sollProTag: v }))} />
        <NumRow icon="📆" label="Soll pro Woche (h)" def={s.sollProWoche} step={0.5} onCommit={(v) => update(saveSettings({ sollProWoche: v }))} />
        <NumRow icon="🚗" label="Kilometergeld (CHF/km)" def={s.kmRate} step={0.01} onCommit={(v) => update(saveSettings({ kmRate: v }))} />
      </WowSection>

      {/* Kalender */}
      <WowSection title="Kalender" icon="📅">
        <WowRow icon="🇩🇪" title="Deutsche Feiertage" sub="Automatisch anzeigen"
          right={<Toggle on={!!s.feiertage} label="Feiertage" onChange={(v) => update(saveSettings({ feiertage: v }))} />} />
        <WowRow icon="🇨🇭" title="Basel-Stadt Schulferien" sub="Im Kalender einblenden"
          right={<Toggle on={!!s.baselFerien} label="Basel-Ferien" onChange={(v) => update(saveSettings({ baselFerien: v }))} />} />
      </WowSection>

      {/* Sprache */}
      <WowSection title="Sprache" icon="🌍">
        <div className="wow-row" style={{ flexWrap: "wrap" }}>
          <span className="wow-row-ico">💬</span>
          <span className="wow-row-text"><strong>App-Sprache</strong></span>
          <span className="wow-row-right" style={{ flexWrap: "wrap", justifyContent: "flex-end" }}>
            {Object.entries(LANGS).map(([code, label]) => (
              <button key={code} className={`wow-chip${(s.lang || "de") === code ? " active" : ""}`}
                onClick={() => update(setLang(code))}>{label}</button>
            ))}
          </span>
        </div>
      </WowSection>

      <Gruppe label="🛡 KI & Schutz" />

      {/* KI-Persönlichkeit */}
      <KiPersoenlichkeitSektion showToast={showToast} />

      {/* ⚙️ Kernel-Freigaben: was KI & Automation sehen/tun dürfen. */}
      <WowSection title="Freigaben — was KI & Automation dürfen" icon="🛡️">
        {FREIGABEN.map((f) => (
          <WowRow key={f.id} icon="🔐" title={f.label} sub={f.hinweis}
            right={<Toggle on={hatFreigabe(db, f.id)} label={f.label} onChange={(v) => update(setzeFreigabe(f.id, v))} />} />
        ))}
      </WowSection>

      {/* Sicherheit */}
      <WowSection title="Sicherheit" icon="🔒">
        <NumRow icon="⏳" label="Auto-Sperre nach Minuten (0 = aus)" def={s.autoLockMin} step={1}
          onCommit={(v) => update(saveSettings({ autoLockMin: Math.round(v) }))} />
      </WowSection>

      <Gruppe label="💾 Daten & System" />

      {/* Cloud + Datenpaket (bestehende Komponenten) */}
      <WowSection title="Cloud & Daten" icon="☁️">
        <div style={{ padding: 16 }}>
          <CloudSync showToast={showToast} />
          <AutoSicherungPanel showToast={showToast} />
          <DatenpaketExport showToast={showToast} />
        </div>
      </WowSection>

      {/* 🛠️ Developer (RED OS S10) — read-only, aufklappbar */}
      <WowSection title="Developer" icon="🛠️">
        <div style={{ padding: "12px 16px 16px" }}>
          <DevAufklappbar />
        </div>
      </WowSection>

      {/* 🔴 Versions-Fuß — entspricht dem GitHub-Release-Tag (+ Schema, 500er #432) */}
      <div style={{ textAlign: "center", padding: "18px 0 8px", opacity: 0.5, fontSize: 12 }}>
        BABAT RED · <strong>{RED_VERSION}</strong> · Personal OS · Daten-Schema v4
      </div>
    </WowOverview>
  );
}

/* Developer-Inhalte erst rendern, wenn aufgeklappt (FPS-Zähler & Co.
 * laufen sonst unnötig mit). */
function DevAufklappbar() {
  const [offen, setOffen] = useState(false);
  return (
    <div>
      <button className="wow-chip" onClick={() => setOffen((v) => !v)} aria-expanded={offen}>
        {offen ? "▲ Developer-Panel schließen" : "▼ Developer-Panel öffnen (FPS, Speicher, DB-Inspektor)"}
      </button>
      {offen && <div style={{ marginTop: 12 }}><DeveloperPanel /></div>}
    </div>
  );
}

function NumRow({ icon, label, def, step, onCommit }: {
  icon: string; label: string; def: number; step: number; onCommit: (v: number) => void;
}) {
  return (
    <div className="wow-row">
      <span className="wow-row-ico">{icon}</span>
      <span className="wow-row-text"><strong>{label}</strong></span>
      <span className="wow-row-right">
        <input type="number" step={step} min={0} defaultValue={def || ""}
          onBlur={(e) => onCommit(parseFloat(e.target.value) || 0)}
          style={{ width: 96, background: "rgba(255,255,255,0.05)", border: "1px solid var(--wow-stroke)", borderRadius: 10, padding: "8px 10px", color: "var(--wow-ink)" }} />
      </span>
    </div>
  );
}
