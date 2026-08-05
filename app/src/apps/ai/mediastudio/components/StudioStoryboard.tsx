import { useEffect, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { dbStore } from "../../../../database/store";
import { aktiveEngine, type EngineModelle } from "../services/MediaEngine";
import { leseStudio, starteGenerierung, zufallsSeed } from "../services/StudioService";
import { STIL_PRESETS, stilPreset, presetPrompt } from "../data/stilPresets";

/* 🎬 Storyboard / Batch — Movie-Studio-Kern: eine Szene pro Zeile → je ein Job
 * mit gemeinsamen Einstellungen. Für Storyboards, Film-Frames, Serien
 * (Produktvarianten, Social-Posts). Nutzt txt2img; optionales Preset legt den
 * Stil über ALLE Zeilen, ein Stil-Zusatz wird an jede angehängt. */

const FELD: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 4, fontSize: 12 };

export function StudioStoryboard({ showToast, zurQueue }: { showToast: (m: string) => void; zurQueue: () => void }) {
  const [db] = useDB();
  const defaults = leseStudio(db).defaults;
  const [modelle, setModelle] = useState<EngineModelle | null>(null);
  const [text, setText] = useState("");
  const [preset, setPreset] = useState("storyboard");
  const [zusatz, setZusatz] = useState("");
  const [modell, setModell] = useState(defaults?.modell ?? "");
  const [steps, setSteps] = useState(defaults?.steps ?? 24);
  const [cfg, setCfg] = useState(defaults?.cfg ?? 6);
  const [busy, setBusy] = useState(false);
  const [hinweis, setHinweis] = useState("");

  useEffect(() => {
    aktiveEngine().modelle(dbStore.getSnapshot()).then((m) => {
      setModelle(m);
      if (!modell && m.checkpoints[0]) setModell(m.checkpoints[0]);
    }).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const zeilen = text.split("\n").map((z) => z.trim()).filter(Boolean);
  const p = stilPreset(preset);

  const bauePrompt = (zeile: string): string => {
    const basis = p ? presetPrompt(p, zeile) : zeile;
    return zusatz.trim() ? `${basis}, ${zusatz.trim()}` : basis;
  };

  const alleEinreihen = async () => {
    if (!zeilen.length) { setHinweis("⚠️ Mindestens eine Szene (eine Zeile) eingeben."); return; }
    setBusy(true); setHinweis("");
    let ok = 0;
    try {
      for (const zeile of zeilen) {
        await starteGenerierung({
          workflow: "txt2img", prompt: bauePrompt(zeile), negativ: p?.negativ ?? defaults?.negativ,
          seed: zufallsSeed(), steps, cfg,
          breite: p?.breite ?? defaults?.breite ?? 1216, hoehe: p?.hoehe ?? defaults?.hoehe ?? 832,
          modell, sampler: defaults?.sampler ?? "euler",
        }, { preset: preset || undefined });
        ok++;
      }
      showToast(`🎬 ${ok} Szenen eingereiht`);
      zurQueue();
    } catch (e) {
      setHinweis(`⚠️ Nach ${ok} Szenen gestoppt: ${e instanceof Error ? e.message : "Fehler"}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }} data-storyboard="1">
      <div className="wow-card" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 8 }}>
        <b style={{ fontSize: 13 }}>🎬 Storyboard / Serien-Batch</b>
        <div style={{ fontSize: 12, opacity: 0.7 }}>Eine Szene/ein Motiv pro Zeile — RED reiht für jede Zeile einen Job ein (gemeinsamer Stil).</div>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={7} data-scenes="1"
          placeholder={"ein Held blickt über eine zerstörte Stadt\nNahaufnahme seiner entschlossenen Augen\nweite Landschaft bei Sonnenaufgang\n…"} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 8 }}>
          <label style={FELD}>Stil-Preset
            <select value={preset} onChange={(e) => setPreset(e.target.value)}>
              <option value="">— frei (nur Zeilentext) —</option>
              {STIL_PRESETS.map((s) => <option key={s.id} value={s.id}>{s.emoji} {s.name}</option>)}
            </select>
          </label>
          <label style={FELD}>Modell
            <select value={modell} onChange={(e) => setModell(e.target.value)}>
              {!modelle?.checkpoints.length && <option value="">(keins gefunden)</option>}
              {modelle?.checkpoints.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label style={FELD}>Steps <input type="number" min={1} max={80} value={steps} onChange={(e) => setSteps(Number(e.target.value) || 24)} /></label>
          <label style={FELD}>CFG <input type="number" min={1} max={15} step={0.5} value={cfg} onChange={(e) => setCfg(Number(e.target.value) || 6)} /></label>
        </div>
        <label style={FELD}>Stil-Zusatz (an jede Zeile angehängt, optional)
          <input value={zusatz} onChange={(e) => setZusatz(e.target.value)} placeholder="z. B. cinematic, film grain, muted colors" />
        </label>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <button className="wow-btn" onClick={alleEinreihen} disabled={busy || !zeilen.length} data-batchstart="1">{busy ? "reiht ein…" : `▶ ${zeilen.length || ""} Szenen generieren`}</button>
          <span style={{ fontSize: 11.5, opacity: 0.6 }}>{zeilen.length} Zeile(n) erkannt</span>
        </div>
        {hinweis && <div style={{ fontSize: 12.5 }}>{hinweis}</div>}
      </div>
    </div>
  );
}
