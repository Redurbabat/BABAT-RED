import { useEffect, useRef, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { dbStore } from "../../../../database/store";
import type { StudioJob } from "../../../../database/schema";
import { aktiveEngine, type EngineModelle } from "../services/MediaEngine";
import { starteGenerierung, starteVariationen, zufallsSeed, leseStudio, setzeStudioDefaults, addStudioPrompt } from "../services/StudioService";
import { direktorVorschlag, verbesserePrompt } from "../services/StudioDirector";
import { WORKFLOWS, workflowInfo } from "../data/comfyWorkflows";
import { STIL_PRESETS, stilPreset, presetPrompt } from "../data/stilPresets";
import { StudioMaskeneditor } from "./StudioMaskeneditor";

/* 🎨 Generator — Herzstück des Media Studios: Workflow + Preset + Prompt +
 * Parameter → Job in die Engine-Queue. Der AI Director füllt das Formular
 * auf Wunsch automatisch (rein beratend, Start bleibt beim Nutzer). */

const FELD: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 4, fontSize: 12 };

export function StudioGenerator({ showToast, vorlage, vorlageVerbraucht, zurQueue }: {
  showToast: (m: string) => void;
  vorlage: StudioJob | null;
  vorlageVerbraucht: () => void;
  zurQueue: () => void;
}) {
  const [db, update] = useDB();
  const defaults = leseStudio(db).defaults;
  const [modelle, setModelle] = useState<EngineModelle | null>(null);

  const [workflow, setWorkflow] = useState("txt2img");
  const [preset, setPreset] = useState("");
  const [motiv, setMotiv] = useState("");
  const [prompt, setPrompt] = useState("");
  const [negativ, setNegativ] = useState(defaults?.negativ ?? "");
  const [modell, setModell] = useState(defaults?.modell ?? "");
  const [lora, setLora] = useState("");
  const [controlnet, setControlnet] = useState("");
  const [samplerName, setSamplerName] = useState(defaults?.sampler ?? "euler");
  const [steps, setSteps] = useState(defaults?.steps ?? 28);
  const [cfg, setCfg] = useState(defaults?.cfg ?? 6);
  const [breite, setBreite] = useState(defaults?.breite ?? 1024);
  const [hoehe, setHoehe] = useState(defaults?.hoehe ?? 1024);
  const [seed, setSeed] = useState<number>(zufallsSeed());
  const [seedFest, setSeedFest] = useState(false);
  const [denoise, setDenoise] = useState(0.6);
  const [batch, setBatch] = useState(1);
  const [variationen, setVariationen] = useState(1);
  const [quellDateien, setQuellDateien] = useState<File[]>([]);
  const [maskeDatei, setMaskeDatei] = useState<File | null>(null);
  const dateiRef = useRef<HTMLInputElement>(null);

  const [ziel, setZiel] = useState("");
  const [busy, setBusy] = useState(false);
  const [direktorBusy, setDirektorBusy] = useState(false);
  const [enhanceBusy, setEnhanceBusy] = useState(false);
  const [hinweis, setHinweis] = useState("");

  useEffect(() => {
    let weg = false;
    aktiveEngine().modelle(dbStore.getSnapshot()).then((m) => {
      if (weg) return;
      setModelle(m);
      if (!modell && m.checkpoints[0]) setModell(m.checkpoints[0]);
    }).catch(() => setHinweis("Modelle konnten nicht geladen werden — läuft die Engine?"));
    return () => { weg = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // „Erneut"-Vorlage aus dem Verlauf übernehmen.
  useEffect(() => {
    if (!vorlage) return;
    setWorkflow(vorlage.workflow.startsWith("eigene:") ? "txt2img" : vorlage.workflow);
    setPreset(vorlage.preset ?? "");
    setPrompt(vorlage.prompt);
    setNegativ(vorlage.negativ ?? "");
    if (vorlage.modell) setModell(vorlage.modell);
    setLora(vorlage.lora ?? "");
    if (vorlage.sampler) setSamplerName(vorlage.sampler);
    setSteps(vorlage.steps); setCfg(vorlage.cfg);
    setBreite(vorlage.breite); setHoehe(vorlage.hoehe);
    setSeed(vorlage.seed); setSeedFest(true);
    vorlageVerbraucht();
  }, [vorlage, vorlageVerbraucht]);

  const presetWaehlen = (id: string) => {
    const p = stilPreset(id);
    setPreset(id);
    if (!p) return;
    setPrompt(presetPrompt(p, motiv));
    setNegativ(p.negativ);
    setBreite(p.breite); setHoehe(p.hoehe);
    setSteps(p.steps); setCfg(p.cfg);
  };

  const direktor = async () => {
    if (!ziel.trim()) return;
    setDirektorBusy(true); setHinweis("");
    try {
      const v = await direktorVorschlag(dbStore.getSnapshot(), ziel.trim(), modelle?.checkpoints ?? []);
      setWorkflow(v.workflow);
      if (v.preset) setPreset(v.preset);
      setPrompt(v.prompt); setNegativ(v.negativ);
      setBreite(v.breite); setHoehe(v.hoehe);
      setSteps(v.steps); setCfg(v.cfg);
      if (v.modell) setModell(v.modell);
      setHinweis(v.begruendung ? `🧠 Director: ${v.begruendung}` : "🧠 Director hat das Formular gefüllt — prüfen & starten.");
    } catch (e) {
      setHinweis(`⚠️ ${e instanceof Error ? e.message : "Director-Fehler"}`);
    } finally {
      setDirektorBusy(false);
    }
  };

  const verbessern = async () => {
    if (!prompt.trim()) return;
    setEnhanceBusy(true); setHinweis("");
    try {
      setPrompt(await verbesserePrompt(dbStore.getSnapshot(), prompt.trim()));
      setHinweis("✨ Prompt verbessert — prüfen & starten.");
    } catch (e) {
      setHinweis(`⚠️ ${e instanceof Error ? e.message : "Fehler"}`);
    } finally {
      setEnhanceBusy(false);
    }
  };

  const brauchtBild = !!workflowInfo(workflow)?.brauchtBild;
  const istUpscale = workflow === "upscale";
  const istControlnet = workflow === "controlnet";
  const istInpaint = workflow === "inpaint";

  // ControlNet-Modell vorbelegen, sobald die Liste da ist.
  useEffect(() => {
    if (istControlnet && !controlnet && modelle?.controlnets[0]) setControlnet(modelle.controlnets[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [istControlnet, modelle]);

  const starten = async () => {
    if (!prompt.trim() && !istUpscale) { setHinweis("⚠️ Prompt fehlt."); return; }
    setBusy(true); setHinweis("");
    try {
      if (brauchtBild && !quellDateien.length) throw new Error("Dieser Workflow braucht (mindestens) ein Quellbild.");
      if (istControlnet && !controlnet) throw new Error("ControlNet braucht ein ControlNet-Modell (in ComfyUI models/controlnet ablegen).");
      const meta = { preset: preset || undefined };
      const basis = {
        workflow, prompt: prompt.trim(), negativ: negativ.trim() || undefined,
        steps, cfg, breite, hoehe,
        modell: istUpscale ? (modelle?.upscaler[0] ?? modell) : modell,
        lora: lora || undefined, loraStaerke: lora ? 0.8 : undefined,
        controlnet: istControlnet ? controlnet : undefined, controlnetStaerke: istControlnet ? 0.8 : undefined,
        sampler: samplerName, denoise: brauchtBild && !istControlnet ? denoise : undefined,
        batch,
      };

      if (brauchtBild && quellDateien.length > 1) {
        // 📦 Batch: jedes Quellbild = eigener Job (hochladen → einreihen).
        let ok = 0;
        for (const datei of quellDateien) {
          const quellBild = await aktiveEngine().ladeBildHoch(dbStore.getSnapshot(), datei);
          await starteGenerierung({ ...basis, seed: zufallsSeed(), quellBild }, meta);
          ok++;
        }
        showToast(`📦 ${ok} Bilder eingereiht`);
      } else {
        // Bei Inpaint: die im Editor gemalte Maske (transparente Region) hochladen, sonst das Rohbild.
        const hochDatei = istInpaint && maskeDatei ? maskeDatei : quellDateien[0];
        const quellBild = brauchtBild ? await aktiveEngine().ladeBildHoch(dbStore.getSnapshot(), hochDatei) : undefined;
        const benutzterSeed = seedFest ? seed : zufallsSeed();
        setSeed(benutzterSeed);
        const auftrag = { ...basis, seed: benutzterSeed, quellBild };
        if (variationen > 1) {
          await starteVariationen(auftrag, variationen, meta);
          showToast(`🎬 ${variationen} Variationen eingereiht`);
        } else {
          await starteGenerierung(auftrag, meta);
          showToast("🎬 Job eingereiht");
        }
      }
      update(setzeStudioDefaults({ modell, steps, cfg, breite, hoehe, sampler: samplerName, negativ }));
      zurQueue();
    } catch (e) {
      setHinweis(`⚠️ ${e instanceof Error ? e.message : "Start fehlgeschlagen"}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div className="wow-card" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 8 }}>
        <b style={{ fontSize: 13 }}>🧠 AI Director (optional)</b>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input value={ziel} onChange={(e) => setZiel(e.target.value)} placeholder="Ziel beschreiben — z. B. „episches Poster für mein Konzert, dunkel, kinoreif“" style={{ flex: "1 1 260px" }} onKeyDown={(e) => e.key === "Enter" && direktor()} />
          <button className="wow-btn" onClick={direktor} disabled={direktorBusy || !ziel.trim()}>{direktorBusy ? "denkt…" : "Vorschlag"}</button>
        </div>
      </div>

      <div className="wow-card" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {WORKFLOWS.map((w) => (
            <button key={w.id} className="wow-chip" onClick={() => setWorkflow(w.id)} title={w.hinweis}
              style={workflow === w.id ? { outline: "1px solid #e879f9" } : undefined}>{w.emoji} {w.name}</button>
          ))}
        </div>
        {!istUpscale && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {STIL_PRESETS.map((p) => (
              <button key={p.id} className="wow-chip" style={{ fontSize: 11.5, ...(preset === p.id ? { outline: "1px solid #e879f9" } : {}) }}
                onClick={() => presetWaehlen(p.id)}>{p.emoji} {p.name}</button>
            ))}
          </div>
        )}
        {!istUpscale && (
          <>
            <label style={FELD}>Motiv (füllt das Preset)
              <input value={motiv} onChange={(e) => { setMotiv(e.target.value); const p = stilPreset(preset); if (p) setPrompt(presetPrompt(p, e.target.value)); }} placeholder="z. B. ein roter Oldtimer im Regen" />
            </label>
            <label style={FELD}>
              <span style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                Prompt <span style={{ opacity: 0.5, fontWeight: 400 }}>· Wildcards: {"{rot|grün|blau}"} = je Bild eine zufällige Option</span>
                <button type="button" className="wow-chip" style={{ fontSize: 10.5, marginLeft: "auto" }} onClick={verbessern} disabled={enhanceBusy || !prompt.trim()} data-enhance="1">{enhanceBusy ? "✨ …" : "✨ KI verbessern"}</button>
              </span>
              <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={3} placeholder="Englischer Prompt — oder Preset + Motiv nutzen" />
            </label>
            <label style={FELD}>Negativ-Prompt
              <input value={negativ} onChange={(e) => setNegativ(e.target.value)} />
            </label>
          </>
        )}
        {brauchtBild && (
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", fontSize: 12 }}>
            <input ref={dateiRef} type="file" accept="image/*" multiple data-quellbild="1" onChange={(e) => { setQuellDateien(Array.from(e.target.files ?? [])); setMaskeDatei(null); }} />
            {quellDateien.length > 1 && <span style={{ fontSize: 11.5, opacity: 0.75 }}>📦 Batch: {quellDateien.length} Bilder → {quellDateien.length} Jobs</span>}
            {istInpaint && quellDateien.length === 1 && (
              <StudioMaskeneditor datei={quellDateien[0]} onMaske={setMaskeDatei} />
            )}
            {!istUpscale && !istControlnet && (
              <label>Denoise {denoise.toFixed(2)} <input type="range" min={0.1} max={1} step={0.05} value={denoise} onChange={(e) => setDenoise(Number(e.target.value))} /></label>
            )}
            {istControlnet && <span style={{ fontSize: 11.5, opacity: 0.6 }}>Quellbild liefert die Canny-Kanten für die Komposition.</span>}
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 8 }}>
          {!istUpscale && (
            <label style={FELD}>Modell
              <select value={modell} onChange={(e) => setModell(e.target.value)} data-modell="1">
                {!modelle?.checkpoints.length && <option value="">(keine gefunden)</option>}
                {modelle?.checkpoints.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
          )}
          {istUpscale && (
            <label style={FELD}>Upscale-Modell
              <select value={modell} onChange={(e) => setModell(e.target.value)}>
                {!modelle?.upscaler.length && <option value="">(keine gefunden)</option>}
                {modelle?.upscaler.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
          )}
          {!istUpscale && (
            <>
              <label style={FELD}>LoRA
                <select value={lora} onChange={(e) => setLora(e.target.value)}>
                  <option value="">— keine —</option>
                  {modelle?.loras.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </label>
              {istControlnet && (
                <label style={FELD}>ControlNet-Modell
                  <select value={controlnet} onChange={(e) => setControlnet(e.target.value)} data-controlnet="1">
                    {!modelle?.controlnets.length && <option value="">(keins gefunden)</option>}
                    {modelle?.controlnets.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </label>
              )}
              <label style={FELD}>Sampler
                <select value={samplerName} onChange={(e) => setSamplerName(e.target.value)}>
                  {(modelle?.sampler.length ? modelle.sampler : ["euler"]).map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
              <label style={FELD}>Steps <input type="number" min={1} max={80} value={steps} onChange={(e) => setSteps(Number(e.target.value) || 28)} /></label>
              <label style={FELD}>CFG <input type="number" min={1} max={15} step={0.5} value={cfg} onChange={(e) => setCfg(Number(e.target.value) || 6)} /></label>
              <label style={FELD}>Breite <input type="number" min={256} max={2048} step={64} value={breite} onChange={(e) => setBreite(Number(e.target.value) || 1024)} /></label>
              <label style={FELD}>Höhe <input type="number" min={256} max={2048} step={64} value={hoehe} onChange={(e) => setHoehe(Number(e.target.value) || 1024)} /></label>
              <label style={FELD}>Batch (1 Job) <input type="number" min={1} max={8} value={batch} onChange={(e) => setBatch(Math.min(8, Math.max(1, Number(e.target.value) || 1)))} /></label>
              <label style={FELD}>Variationen (Seeds) <input type="number" min={1} max={8} value={variationen} data-variationen="1" onChange={(e) => setVariationen(Math.min(8, Math.max(1, Number(e.target.value) || 1)))} /></label>
              <label style={FELD}>Seed
                <span style={{ display: "flex", gap: 4 }}>
                  <input type="number" value={seed} onChange={(e) => { setSeed(Number(e.target.value) || 0); setSeedFest(true); }} style={{ width: "100%" }} />
                  <button className="wow-chip" title={seedFest ? "Seed ist fixiert" : "Seed würfelt bei jedem Start"} onClick={() => setSeedFest(!seedFest)}>{seedFest ? "📌" : "🎲"}</button>
                </span>
              </label>
            </>
          )}
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <button className="wow-btn" onClick={starten} disabled={busy} data-start="1">{busy ? "startet…" : "▶ Generieren"}</button>
          {!istUpscale && prompt.trim() && (
            <button className="wow-chip" onClick={() => { update(addStudioPrompt({ name: prompt.slice(0, 40), prompt, negativ: negativ || undefined })); showToast("📚 Prompt gespeichert"); }}>📚 Prompt merken</button>
          )}
        </div>
        {hinweis && <div style={{ fontSize: 12.5, opacity: 0.85 }}>{hinweis}</div>}
      </div>
    </div>
  );
}
