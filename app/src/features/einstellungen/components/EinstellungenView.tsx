import { useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { CloudSync } from "../../cloud/components/CloudSync";
import { DatenpaketExport } from "./DatenpaketExport";
import {
  LANGS,
  THEMES,
  THEME_LABELS,
  applyFontSize,
  saveProfil,
  setFontSize,
  toggleDark,
  setColor,
  applyPresetTheme,
  resetTheme,
  saveSettings,
  setLang,
  addKat,
  updateKat,
  delKat,
} from "../services/EinstellungenService";

export function EinstellungenView({ showToast }: { showToast: (msg: string) => void }) {
  const [db, update] = useDB();
  const s = db.settings;
  const t = db.theme;

  // Profil-Formular
  const [name, setName] = useState(db.profil.name || "");
  const [emoji, setEmoji] = useState(db.profil.emoji || "🙂");
  const [email, setEmail] = useState(db.profil.email || "");

  // neue Kategorie
  const [katName, setKatName] = useState("");
  const [katColor, setKatColor] = useState("#4f5bd5");

  const fontSize = s.fontSize || "mittel";

  const neueKat = () => {
    if (!katName) { window.alert("Bitte Namen eingeben."); return; }
    update(addKat(katName, katColor));
    setKatName("");
    setKatColor("#4f5bd5");
  };

  const kategorieLoeschen = (id: string) => {
    if (db.kategorien.length <= 1) { window.alert("Mindestens eine Kategorie nötig."); return; }
    if (!window.confirm("Kategorie löschen?")) return;
    update(delKat(id));
  };

  return (
    <div>
      <h2>⚙️ Einstellungen</h2>

      {/* Cloud-Backup (Phase 3) */}
      <CloudSync showToast={showToast} />

      {/* RED-Datenpaket (MCP-Plan Stufe M1) */}
      <DatenpaketExport showToast={showToast} />

      {/* Schriftgröße */}
      <section style={{ marginBottom: 16 }}>
        <h3>🔤 Schrift-Größe</h3>
        <div style={{ display: "flex", gap: 8 }}>
          {[["klein", "A klein"], ["mittel", "A mittel"], ["gross", "A groß"]].map(([k, l]) => (
            <button
              key={k}
              onClick={() => { update(setFontSize(k)); applyFontSize(k); }}
              style={{ fontWeight: fontSize === k ? 800 : 400 }}
            >
              {l}
            </button>
          ))}
        </div>
      </section>

      {/* Profil */}
      <section style={{ marginBottom: 16 }}>
        <h3>👤 Profil</h3>
        <div style={{ marginBottom: 6 }}>
          <label style={{ fontSize: 12, color: "var(--muted-c)", marginRight: 6 }}>Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div style={{ marginBottom: 6 }}>
          <label style={{ fontSize: 12, color: "var(--muted-c)", marginRight: 6 }}>Emoji (Fallback)</label>
          <input value={emoji} maxLength={4} onChange={(e) => setEmoji(e.target.value)} style={{ width: 60 }} />
        </div>
        <div style={{ marginBottom: 6 }}>
          <label style={{ fontSize: 12, color: "var(--muted-c)", marginRight: 6 }}>E-Mail</label>
          <input type="email" value={email} placeholder="deine@email.de" onChange={(e) => setEmail(e.target.value)} />
        </div>
        <button onClick={() => { update(saveProfil(name, emoji, email)); showToast("✅ Profil gespeichert!"); }}>
          💾 Profil speichern
        </button>
      </section>

      {/* Modus */}
      <section style={{ marginBottom: 16 }}>
        <h3>🌗 Modus</h3>
        <button onClick={() => update(toggleDark())}>
          Aktuell: {t.mode} — wechseln (hell → dunkel → auto)
        </button>
      </section>

      {/* Themes */}
      <section style={{ marginBottom: 16 }}>
        <h3>🎨 Farben & Themes</h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          {Object.keys(THEMES).map((k) => (
            <button key={k} onClick={() => update(applyPresetTheme(k))} style={{ border: `2px solid ${THEMES[k].accent}` }}>
              {THEME_LABELS[k]}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 8 }}>
          {([["accent", "Akzent"], ["grad1", "Verlauf 1"], ["grad2", "Verlauf 2"], ["grad3", "Verlauf 3"], ["grad4", "Verlauf 4"], ["bg", "Hintergrund"]] as const).map(([k, lbl]) => (
            <div key={k}>
              <label style={{ fontSize: 12, color: "var(--muted-c)", marginRight: 4 }}>{lbl}</label>
              <input
                type="color"
                value={(t as unknown as Record<string, string>)[k] || "#000000"}
                onChange={(e) => update(setColor(k, e.target.value))}
              />
            </div>
          ))}
        </div>
        <button onClick={() => update(resetTheme())}>↺ Standard zurücksetzen</button>
      </section>

      {/* Arbeit */}
      <section style={{ marginBottom: 16 }}>
        <h3>🏗️ Arbeit</h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <NumField label="Stundenlohn (€)" def={s.lohn} step={0.5} onCommit={(v) => update(saveSettings({ lohn: v }))} />
          <NumField label="Soll pro Tag (h)" def={s.sollProTag} step={0.5} onCommit={(v) => update(saveSettings({ sollProTag: v }))} />
          <NumField label="Soll pro Woche (h)" def={s.sollProWoche} step={0.5} onCommit={(v) => update(saveSettings({ sollProWoche: v }))} />
          <NumField label="Kilometergeld (€/km)" def={s.kmRate} step={0.01} onCommit={(v) => update(saveSettings({ kmRate: v }))} />
        </div>
      </section>

      {/* Kalender */}
      <section style={{ marginBottom: 16 }}>
        <h3>📅 Kalender</h3>
        <label style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
          <input type="checkbox" checked={!!s.feiertage} onChange={(e) => update(saveSettings({ feiertage: e.target.checked }))} />
          Deutsche Feiertage automatisch anzeigen
        </label>
        <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <input type="checkbox" checked={!!s.baselFerien} onChange={(e) => update(saveSettings({ baselFerien: e.target.checked }))} />
          🇨🇭 Basel-Stadt Schulferien anzeigen
        </label>
      </section>

      {/* Kategorien */}
      <section style={{ marginBottom: 16 }}>
        <h3>🏷️ Kalender-Kategorien</h3>
        {db.kategorien.map((k) => (
          <div key={k.id} style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
            <input type="color" value={k.color} onChange={(e) => update(updateKat(k.id, "color", e.target.value))} />
            <input value={k.name} onChange={(e) => update(updateKat(k.id, "name", e.target.value))} />
            <button onClick={() => kategorieLoeschen(k.id)}>✕</button>
          </div>
        ))}
        <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 8 }}>
          <input placeholder="Neue Kategorie (z.B. Geburtstage)" value={katName} onChange={(e) => setKatName(e.target.value)} />
          <input type="color" value={katColor} onChange={(e) => setKatColor(e.target.value)} />
          <button onClick={neueKat}>＋</button>
        </div>
      </section>

      {/* Sprache */}
      <section style={{ marginBottom: 16 }}>
        <h3>🌍 Sprache / Language</h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {Object.entries(LANGS).map(([code, label]) => (
            <button key={code} onClick={() => update(setLang(code))} style={{ fontWeight: (s.lang || "de") === code ? 800 : 400 }}>
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* Auto-Sperre */}
      <section style={{ marginBottom: 16 }}>
        <h3>🔒 Auto-Sperre</h3>
        <NumField
          label="Minuten bis zur Sperre (0 = aus)"
          def={s.autoLockMin}
          step={1}
          onCommit={(v) => update(saveSettings({ autoLockMin: Math.round(v) }))}
        />
      </section>
    </div>
  );
}

function NumField({ label, def, step, onCommit }: { label: string; def: number; step: number; onCommit: (v: number) => void }) {
  return (
    <div>
      <label style={{ fontSize: 12, color: "var(--muted-c)", marginRight: 6 }}>{label}</label>
      <input
        type="number"
        step={step}
        min={0}
        defaultValue={def || ""}
        onBlur={(e) => onCommit(parseFloat(e.target.value) || 0)}
      />
    </div>
  );
}
